# Alia — WhatsApp AI Assistant for Olim

Alia is a production WhatsApp bot built for expatriates (Olim) living in Israel. It provides AI-powered assistance in French, Russian, and English — helping users navigate Israeli bureaucracy, translate documents, transcribe voice notes, and find local professionals.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [API Endpoints](#api-endpoints)
- [Incoming Message Lifecycle](#incoming-message-lifecycle)
- [Message Type Handlers](#message-type-handlers)
- [Services](#services)
- [Data Models](#data-models)
- [Firestore Collections](#firestore-collections)
- [Admin Commands](#admin-commands)
- [Environment & Configuration](#environment--configuration)
- [Preferred Patterns](#preferred-patterns)

---

## Architecture Overview

```
WhatsApp User
     │
     ▼
Meta Cloud API ──► POST /webhook  (Firebase Cloud Function)
                        │
                        │  enqueue raw payload
                        ▼
               Google Cloud Tasks
                        │
                        │  POST /worker (authenticated)
                        ▼
              Full processing pipeline
                        │
              ┌─────────┴──────────┐
              ▼                    ▼
          OpenAI              Google Cloud
        (GPT, Whisper)    (Vision API, GCS, Tasks)
              │
              ▼
          Firestore
              │
              ▼
     WhatsApp response via
      Meta Cloud API
```

The `/webhook` endpoint returns `200` in under 200ms by immediately forwarding the raw payload to Cloud Tasks. All heavy lifting — AI calls, media downloads, Firestore reads/writes — happens in `/worker`, which Cloud Tasks retries automatically on failure.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js on Firebase Cloud Functions (512 MB, 200s timeout, min 1 instance) |
| Messaging | Meta WhatsApp Business Cloud API |
| AI / LLM | OpenAI GPT-5, GPT-4o-mini, Whisper |
| Vision / OCR | Google Cloud Vision API |
| Storage | Firebase Firestore, Google Cloud Storage |
| Job Queue | Google Cloud Tasks |
| Payments | Stripe |
| Languages | French, Russian, English |

---

## API Endpoints

All endpoints are served by a single Firebase Cloud Function (`exports.app`).

### Public / Meta-facing

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Health check — returns `"Server is Up!"` |
| `GET` | `/webhook` | Meta webhook verification. Validates `hub.verify_token` and echoes the challenge. |
| `POST` | `/webhook` | **Main ingestion point.** Receives Meta webhook events, enqueues to Cloud Tasks, returns `200` immediately. |

#### `GET /webhook` — Verification

Meta calls this once when you register the webhook URL. It requires two query parameters:

```
hub.verify_token   string   Must equal the server's configured verify token
hub.challenge      string   Echoed back verbatim on success
```

Returns `200 hub.challenge` on success, `403` otherwise.

#### `POST /webhook` — Message Ingestion

Receives the raw Meta `WebhookEvent` payload. Does not process it — enqueues it to Cloud Tasks and returns `200` immediately so Meta does not retry.

**Request body** (Meta format):
```json
{
  "object": "whatsapp_business_account",
  "entry": [{
    "id": "<WABA_ID>",
    "changes": [{
      "value": {
        "messaging_product": "whatsapp",
        "metadata": { "display_phone_number": "...", "phone_number_id": "..." },
        "contacts": [{ "profile": { "name": "..." }, "wa_id": "..." }],
        "messages": [{
          "from": "972XXXXXXXXX",
          "id": "wamid.xxx",
          "timestamp": "1700000000",
          "type": "text",
          "text": { "body": "Hello" }
        }]
      },
      "field": "messages"
    }]
  }]
}
```

Returns `200` in all cases (Meta requires this to avoid retries).

---

### Internal / Worker

| Method | Path | Description |
|---|---|---|
| `POST` | `/worker` | Called by Cloud Tasks. Requires `X-Worker-Token` header. Runs the full message processing pipeline. |
| `POST` | `/post-purchase` | Stripe webhook. Upgrades a user to paid after a successful payment. |

#### `POST /worker`

**Headers:**
```
X-Worker-Token: <WORKER_SECRET>
Content-Type: application/json
```

**Body:** Same structure as the raw Meta webhook payload forwarded from `/webhook`.

Returns `200` on success, `500` on error (Cloud Tasks will retry on 5xx).

---

### Admin Endpoints

These endpoints are not authenticated at the HTTP level — protect them via network rules or API gateway.

| Method | Path | Description |
|---|---|---|
| `GET` | `/user-list` | Returns all user records |
| `GET` | `/paid-users` | Returns users on `unlimited` or `yearly_unlimited` plans |
| `POST` | `/update-user` | Updates a user record by ID. Body: `{ id, ...fields }` |
| `POST` | `/get-user` | Retrieves a user by phone. Body: `{ phone }` |
| `GET` | `/stats` | Returns app-wide counters (users, paid, messages by type) |
| `GET` | `/relance-last-users` | Sends a re-engagement message to users who haven't messaged in ~24 hours |

---

### Console / CRM Endpoints

Used by an admin dashboard to manage the business directory and view conversation analytics.

| Method | Path | Description |
|---|---|---|
| `GET` | `/listings` | Returns all business directory listings |
| `GET` | `/listing-categories` | Returns category metadata for the directory |
| `POST` | `/upsert-listing` | Creates or updates a listing. Body: `Contact` object |
| `DELETE` | `/delete-listing` | Deletes a listing. Body: `{ id }` |
| `GET` | `/categorized-conversations` | Returns archived, AI-analyzed conversations |

---

### Dev / Diagnostic

| Method | Path | Description |
|---|---|---|
| `GET` | `/test-env` | Runs environment checks |
| `GET` | `/sandbox` | Triggers conversation archiving for a specific user (development only) |

---

## Incoming Message Lifecycle

This is the full journey of a user message from WhatsApp to response.

### Step 1 — Webhook ingestion (`POST /webhook`)

Meta delivers the event. The handler:
1. Extracts the raw body
2. Enqueues the payload to Google Cloud Tasks
3. Returns `200` immediately

The webhook handler does no processing. This keeps it under Meta's timeout threshold and delegates all work to the reliable Cloud Tasks queue.

---

### Step 2 — Worker processing (`POST /worker`)

Cloud Tasks calls `/worker` with the authenticated payload. The pipeline runs in this order:

#### 2a. Parse & extract

The `phone` is extracted from `message.from` and formatted to `whatsapp:+{phone}`.

#### 2b. Typing indicator

A typing indicator is sent to the user immediately. It is refreshed every **28.5 seconds** (WhatsApp's typing state expires at 30s) and cancelled in a `finally` block after the response is sent.

#### 2c. User lookup and branching

The user is fetched from Firestore by phone number. The outcome branches:

```
User not found?     → NEW USER FLOW
User is blocked?    → Send error message, exit
Trial expired?      → Send payment prompt, set NO_MORE_CREDIT flag, exit
Needs onboarding?   → Send tutorial, set shouldOnboard=false, exit
Otherwise           → ACTIVE USER FLOW
```

**New user flow:**
- Creates a `User` document in Firestore
- Detects preferred language from the WhatsApp template button the user clicked (FR / RU / US)
- Sends a language-specific welcome template explaining Alia's capabilities
- Notifies admins via WhatsApp
- Queues the onboarding tutorial

**Trial expiry check:**
- Evaluated as `createdAt + 8 days < now`
- Sends payment links (Stripe, 29.99₪/month or 299.99₪/year)
- Sets the `NO_MORE_CREDIT` flag on the user record

#### 2d. Conversation history reset

If the user's last message was more than **4 hours ago**, the session is treated as ended:
1. The old message array is archived and analyzed asynchronously (see [`ConversationArchiverService`](#conversationarchiverservice))
2. The history is reset to just the system prompt

This prevents unbounded context growth while preserving analytics data.

#### 2e. Message type routing

The message is dispatched to a type-specific handler based on `message.type`. Full details in [Message Type Handlers](#message-type-handlers) below.

#### 2f. Persistence

After the response is sent:
- The `usage` counter for the current billing month (`MM-YYYY`) is incremented for the appropriate media type (`text`, `voice`, or `images`)
- The updated `messages` array and `lastSeen` timestamp are saved to Firestore
- App-wide stats counters are incremented atomically via `FieldValue.increment`

---

## Message Type Handlers

### Text

1. Check if the message starts with `/` → route to `CommandsService` (see [Admin Commands](#admin-commands))
2. Detect whether the text is Hebrew: character frequency check where >50% of characters fall in the Unicode range `0x0590–0x05FF`
3. If Hebrew: wrap text in a translation prompt; otherwise send the raw text
4. Call `askWithContext(prompt, user)` — sends the full conversation history + new message to GPT
5. Append the user message and assistant response to the history array
6. Send the response, automatically chunked into ≤3000-character WhatsApp messages

### Audio

1. Download the OGG audio file from Meta by media ID, streaming it to `/tmp/audio-{phone}-{timestamp}.ogg`
2. Transcribe with OpenAI Whisper
3. Detect if the transcription is in Hebrew
   - Hebrew → apply a translation prompt before passing to GPT
   - Other language → pass transcription directly to GPT
4. Call `askWithContext`, append to history, send response
5. Delete the temp file
6. Increment the `voice` usage counter

### Image

1. Download the image buffer from Meta by media ID
2. Submit to Google Cloud Vision API `documentTextDetection`
3. If text is found: build a translation/analysis prompt (optionally incorporating the message caption as user instructions)
4. Call `askWithoutContext` (no conversation history — images are standalone) using GPT-5 for complex visual content
5. Append to history with the `mediaContent: true` flag (signals the context manager to exclude this from future API calls to prevent token bloat)
6. Increment the `images` usage counter

### Document (PDF)

1. Validate `mime_type === "application/pdf"` — reject other document types
2. Send a "processing your document…" message to the user immediately so they know the request was received
3. Hand off to `PdfService`:
   - Stream the PDF from the WhatsApp media URL to `/tmp` — never buffered fully in RAM
   - Extract text with `pdf-parse`
   - **Reject** if page count > 6: send a "too many pages" error to the user
   - If extracted text is < 50 characters: fall back to Google Cloud Vision OCR on each page
   - Split the extracted text into **2500-character chunks with 200-character overlap** (the overlap preserves cross-chunk sentence context)
   - For each chunk: call GPT-4o-mini with a PDF translation prompt and send the result with a part indicator (e.g. `Part 2 / 5`)
4. Delete the temp file from `/tmp`

### Interactive (Flow submissions)

WhatsApp Flows return structured data in `message.interactive.nfm_reply.response_json`. Two flows are supported:

**Document generation flow** (fields: `screen_0_Titre_du_document_0`, `screen_0_Détails_importants_1`):
- Passes the title and key details to `DocumentGeneratorService`
- Returns a formal document in both Hebrew and French
- Sends both versions as separate messages, saves to conversation history

**Business directory search flow** (fields: `profession`, `location`):
- Queries the `listings` Firestore collection by category and city
- Formats and sends matching contact results
- Saves search metadata to `listings-searches` for analytics
- Notifies admins of the query via WhatsApp

### Contacts (vCard)

When a user shares a WhatsApp contact, it is treated as a business submission to the directory:
1. Extract the first contact from `message.contacts[]`
2. Map to a `Contact` DTO (name, phone, email, city, company)
3. Save to the `listings` Firestore collection with `validatedByAliaTeam: false`
4. Send a validation link to admins so they can approve the listing
5. Send a `👍🏻` acknowledgement to the submitting user

---

## Services

### `WebhookService`

Orchestrates the full processing pipeline described above. Manages the typing indicator lifecycle, user state branching, conversation reset logic, and response dispatch.

### `WebhookHandlersService`

Contains the per-type message handlers (text, audio, image, document, interactive, contacts). Called by `WebhookService` after user validation completes.

### `WhatsappMessagingService`

All outbound communication with the Meta Cloud API:
- Send text messages (with automatic chunking for messages >3000 characters)
- Send template messages (welcome, payment prompts, onboarding)
- Send WhatsApp Flow triggers (`find_listing`, `generate_document`)
- Fetch media download URLs by media ID
- Start and stop typing indicators

### `OpenAiService`

Wrapper around the OpenAI API:
- `askWithContext(prompt, user)` — sends the full conversation history for contextual replies
- `askWithoutContext(prompt)` — single-turn request, used for images and PDFs
- `transcribeAudio(filePath)` — Whisper audio transcription
- **Model selection**: prompt > ~600 characters (150 tokens) → GPT-5; otherwise → GPT-4o-mini

### `FirestoreService`

Database layer for all Firestore operations:
- User CRUD: `getUser`, `upsertUser`, `deleteUser`
- Conversation history: `saveMessages`, `resetHistory`
- Monthly usage tracking and billing aggregation
- Listings CRUD and category metadata
- Stats counters via atomic `FieldValue.increment`
- Conversation archiving

### `CommandsService`

Processes admin slash commands sent as WhatsApp text messages. See [Admin Commands](#admin-commands).

### `BillingService`

Stripe webhook handler (`POST /post-purchase`):
- Matches `checkout.session.completed` events to users by phone
- Upgrades `planName` to `unlimited` or `yearly_unlimited`
- Sends a post-purchase confirmation template in the user's language
- Notifies admins of the new paying customer

### `OnboardingService`

Manages new-user flows:
- Delivers the language picker template on first contact
- Sends a written or audio tutorial based on the user's choice
- Manages the 24-hour re-engagement campaign (triggered by `/relance-last-users`)

### `ContactsService`

CRUD for the business directory:
- Search contacts by profession category and city
- Insert new listings from user-submitted vCards
- Return formatted results for Flow responses

### `ConversationArchiverService`

Runs asynchronously when a session resets (after 4 hours idle). Takes the old message history and calls GPT with structured output (tool use) to extract:
- `summary` — a human-readable summary of what the user was asking about
- `hasKids` — boolean inferred from conversation context
- `tags` — up to 30 labels from a fixed taxonomy (banking, healthcare, housing, transportation, benefits, etc.)
- `insight` — a 4–5 word behavioral inference about the user

Saves the result to the `categorized-conversations` Firestore collection for CRM analytics.

### `CloudTasksService`

Enqueues webhook payloads to Google Cloud Tasks with an `Authorization: Bearer <WORKER_SECRET>` header so `/worker` can authenticate the caller.

### `PdfService`

Full PDF processing pipeline. Downloads, extracts, chunks, and translates PDF documents. See [Document (PDF)](#document-pdf).

### `ImagesService`

Wraps Google Cloud Vision API `documentTextDetection`. Returns extracted text or `null` if no readable text is found in the image.

### `DocumentGeneratorService`

Generates formal administrative documents (letters, forms) in Hebrew and French from a title and key details provided by the user via a WhatsApp Flow.

### `StatsService`

Increments named counters in the `stats/totals` Firestore document atomically, tracking users, purchases, and per-type message volumes.

---

## Data Models

### User

```typescript
{
  phone: string;                   // "whatsapp:+972XXXXXXXXX"
  name: string;
  language: "fr" | "ru" | "us";
  planName: "trial" | "unlimited" | "yearly_unlimited";
  model: "gpt_5" | "gpt_4_o_mini";
  messages: Message[];             // Full conversation history (reset after 4h idle)
  usage: {                         // Keyed by "MM-YYYY"
    [monthYear: string]: {
      text: number;
      images: number;
      voice: number;
    }
  };
  createdAt: number;               // Unix ms — used for trial expiry
  lastSeen?: number;               // Unix ms — used for session reset and relance
  paymentTime?: number;
  blocked: boolean;
  shouldOnboard?: boolean;
  flags: { id: UserFlag; date: number }[];
  documents: UserDocument[];
  email?: string;
  embassadorId?: string;
}
```

**UserFlags:**
`NO_MORE_CREDIT`, `RELANCE_23_HOURS`, `SENT_10_MESSAGES`, `TWO_DAYS_AWAY_FROM_TRIAL_END`, `MISSING_MEDIA`, `REPERTOIRE`, `NEW_PRICING`, `REACTIVE_TRIAL`, `ALIA_FOR_YOUR_BUSINESS`, `FIND_LISTINGS`, `NEW_USER_ONBOARDING`

### Message

```typescript
{
  role: "user" | "assistant";
  content: string;
  time?: number;
  important?: boolean;    // Pinned to context even after history resets
  mediaContent?: boolean; // Excluded from future API calls if true (images, PDFs)
}
```

### Contact (Listing)

```typescript
{
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string[];
  url?: string;
  categoryId: string;
  description?: string;
  validatedByAliaTeam: boolean;
  numberOfClicks: number;
}
```

### CategorizedConversation

```typescript
{
  id: string;
  from: string;           // User phone
  date: number;           // Unix ms — conversation end time
  sessionTime: number;    // Duration of session in ms
  summary: string;
  hasKids: boolean;
  tags: string[];         // Max 30 labels from fixed taxonomy
  insight: string;        // 4–5 word behavioral inference
}
```

### Meta Webhook Event

```typescript
interface MetaWebhookEvent {
  object: string;
  entry: Entry[];
}

interface Entry {
  id: string;
  changes: Change[];
}

interface WaMessage {
  from: string;
  id: string;
  timestamp: string;
  type: "text" | "image" | "audio" | "video" | "document" | "sticker" | "contacts" | "interactive";
  text?: { body: string };
  audio?: { id: string };
  image?: { id: string; caption?: string };
  document?: { id: string; mime_type: string; filename: string; caption?: string };
  interactive?: { nfm_reply: { response_json: string } };
  contacts?: WaContact[];
}
```

---

## Firestore Collections

| Collection | Document key | Purpose |
|---|---|---|
| `users` | formatted phone | User accounts and full conversation history |
| `stats` | `"totals"` | App-wide counters (users, messages by type, purchases) |
| `listings` | UUID | Business directory entries (lawyers, doctors, accountants, etc.) |
| `business-categories` | category ID | Taxonomy for the business directory |
| `listings-searches` | UUID | Search history for CRM analytics |
| `categorized-conversations` | auto ID | Archived, AI-analyzed conversation sessions |
| `marketing-states` | — | Re-engagement campaign state tracking |
| `ambassadors` | — | Ambassador program participants |

---

## Admin Commands

Commands are sent as WhatsApp text messages from an admin phone number.

| Command | Description |
|---|---|
| `/reset:{phone}` | Clears conversation history for the given user |
| `/stats` | Returns app-wide stats (users, paid, message counts) |
| `/unlimited:{phone}` | Upgrades user to the `unlimited` plan |
| `/trial:{phone}` | Downgrades user back to `trial` |
| `/block-user:{phone}` | Blocks a user from accessing the bot |
| `/extend-trial:{phone}` | Extends the user's trial by resetting `createdAt` |
| `/switch-language:{phone}` | Rotates language: FR → RU → US → FR |
| `/delete-me:{phone}` | Permanently deletes a user account |
| `/getuser:{phone}` | Returns the full user record as JSON |
| `/make-relance` | Sends the 24-hour re-engagement message to qualifying users |
| `/document` | Sends the document generation Flow to the user |
| `/repertoire` | Sends the business directory search Flow |
| `/menu` | Sends the main menu template |
| `/support` | Sends support contact information |

---

## Environment & Configuration

The application expects the following environment variables at runtime (typically injected via Firebase Functions config or Secret Manager):

| Variable | Description |
|---|---|
| `GCP_PROJECT_ID` | Google Cloud project ID |
| `CLOUD_TASKS_LOCATION` | GCP region for the Cloud Tasks queue (e.g. `us-central1`) |
| `CLOUD_TASKS_QUEUE` | Cloud Tasks queue name |
| `WORKER_URL` | Public URL of the `/worker` endpoint |
| `WORKER_SECRET` | Shared secret used in `X-Worker-Token` to authenticate Cloud Tasks → worker calls |

Collection IDs, endpoint paths, and other constants are defined in `src/environement.ts`.

### Subscription Pricing

| Plan | Price | Notes |
|---|---|---|
| Trial | Free for 8 days | Enforced on every message: `createdAt + 8 days < now` |
| Monthly (`unlimited`) | 29.99₪/month | Stripe checkout link configured in `models/Subscription.ts` |
| Yearly (`yearly_unlimited`) | 299.99₪/year | Stripe checkout link configured in `models/Subscription.ts` |

### LLM Model Selection

| Condition | Model |
|---|---|
| Prompt > ~600 characters (est. 150 tokens) | GPT-5 |
| Prompt ≤ ~600 characters | GPT-4o-mini |
| Audio transcription | Whisper |
| PDF chunk translation | GPT-4o-mini (cost-optimized) |

---

## Preferred Patterns

**Singleton services**
Services are instantiated via `createSingleton` in `src/services/singleton.ts`. Each `getXService()` returns one instance per Node.js process, minimizing repeated client construction (Firestore, OpenAI, Meta API client, etc.).

**Fire-and-forget operations**
Use `noAwait([...promises])` for non-critical side effects (analytics, admin notifications, conversation archiving). Each promise is still `.catch`-ed to avoid unhandled rejections.

**Avoid heavy constructors**
Constructors should be lightweight — do not start network calls or load large data eagerly. Initialization belongs in explicit async methods.

**Explicit I/O boundaries**
Keep API calls and Firestore writes inside services. Route handlers and orchestrators should coordinate, not implement business logic directly.

**Text splitting**
- WhatsApp message limit: chunk at **3000 characters** (`cutInChunks`)
- PDF translation: chunk at **2500 characters with 200-character overlap** (preserves cross-chunk sentence context)
- Hebrew detection threshold: >50% of characters in Unicode range `0x0590–0x05FF`

---

## Key Files

| File | Purpose |
|---|---|
| `src/index.ts` | Express routes and Firebase function export |
| `src/environement.ts` | Collection IDs, route constants, endpoint names |
| `src/services/webhook.service.ts` | Main message orchestration pipeline |
| `src/services/webhook-handlers.service.ts` | Per-type message handlers |
| `src/services/whatsapp-messaging.service.ts` | Meta API communication |
| `src/services/openai.service.ts` | LLM and Whisper wrapper |
| `src/services/firestore.service.ts` | Firestore data layer |
| `src/services/commands.service.ts` | Admin slash command processing |
| `src/services/onboarding.service.ts` | New user and re-engagement flows |
| `src/services/billing.service.ts` | Stripe post-purchase handling |
| `src/services/pdf.service.ts` | PDF download, extraction, and translation |
| `src/services/conversation-archiver.service.ts` | Session archiving and AI categorization |
| `src/models/` | TypeScript types and entities |
| `src/templates/messages.templates.ts` | User-facing message strings (all languages) |
| `src/prompts.ts` | System prompts and use-case prompt templates |
