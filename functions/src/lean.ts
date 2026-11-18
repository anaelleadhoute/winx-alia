/**
 * Lean test bot — a minimal WhatsApp webhook for the alia-test environment.
 *
 * It receives a WhatsApp message and sends it straight to the MCP tool assistant,
 * then replies. No Cloud Tasks queue, no billing, no onboarding, no user records.
 * Only numbers in LEAN_TEST_PHONES are answered.
 *
 * Deployed as its own function (`leanbot`) so it never affects the full bot.
 *
 * Required environment variables (set on the alia-test function):
 *   WHATSAPP_TOKEN          - access token from the Meta test app
 *   WHATSAPP_VERIFY_TOKEN   - any string you choose; must match Meta's webhook config
 *   LEAN_TEST_PHONES        - comma-separated phone numbers allowed to use the bot
 *   LEAN_LANG               - default answer language: fr | us | ru (optional, default us)
 */
import * as functions from 'firebase-functions';
import express, { Request, Response } from 'express';
import axios from 'axios';
import * as admin from 'firebase-admin';

import { getMcpAssistant } from './mcp';
import { Language } from './models/User';

if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();

/**
 * De-dup guard. Meta re-sends the same message when our reply is slow, which caused
 * duplicate answers. A slow reply triggers retries that land on DIFFERENT instances,
 * so an in-memory set isn't enough — we claim each message id in Firestore (shared across
 * all instances). Only the first claim succeeds; retries see it and skip.
 * The claim is written BEFORE the slow work so retries during processing are also skipped.
 */
const seen = new Set<string>(); // fast same-instance short-circuit

async function claimMessage(messageId: string): Promise<boolean> {
  if (seen.has(messageId)) return false;
  seen.add(messageId);
  if (seen.size > 2000) seen.delete(seen.values().next().value as string);
  try {
    await db.collection('lean_processed').doc(messageId).create({ at: Date.now() });
    return true; // we are the first to handle it
  } catch (err: any) {
    // ALREADY_EXISTS (code 6) => another instance already claimed it -> skip.
    if (err?.code === 6 || /already exists/i.test(err?.message || '')) return false;
    // Any other error (Firestore hiccup) -> fail open and process, better than silence.
    console.error('[lean] dedup claim error, processing anyway:', err?.message);
    return true;
  }
}

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'alia_test_verify';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || '';

const LANGS: Record<string, Language> = {
  fr: Language.FRENCH,
  us: Language.US,
  ru: Language.RUSSIAN,
};
const DEFAULT_LANG = LANGS[(process.env.LEAN_LANG || 'us').toLowerCase()] || Language.US;

const onlyDigits = (s: string) => (s || '').replace(/\D/g, '');

function isAllowed(phone: string): boolean {
  const allowed = (process.env.LEAN_TEST_PHONES || '')
    .split(',')
    .map((p) => onlyDigits(p))
    .filter(Boolean);
  // If no allow-list is set, answer no one (safe default).
  return allowed.length > 0 && allowed.includes(onlyDigits(phone));
}

/**
 * Lets you switch language during a test by starting a message with "fr:", "ru:" or "us:".
 */
function parseLanguage(text: string): { language: Language; text: string } {
  const match = text.match(/^\s*(fr|us|ru)\s*:\s*/i);
  if (match) {
    return {
      language: LANGS[match[1].toLowerCase()],
      text: text.slice(match[0].length),
    };
  }
  return { language: DEFAULT_LANG, text };
}

async function sendWhatsApp(phoneNumberId: string, to: string, body: string) {
  try {
    await axios.post(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body },
      },
      { headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}` } },
    );
  } catch (err: any) {
    // Surface the actual WhatsApp API error instead of a huge axios dump.
    console.error('[lean] sendWhatsApp failed:', JSON.stringify(err.response?.data || err.message));
    throw err;
  }
}

// Minimal privacy policy page, so the app has a valid Privacy Policy URL for Meta.
app.get('/privacy', (_req: Request, res: Response) => {
  res.status(200).type('html').send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Alia — Privacy Policy</title>
<meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="font-family:system-ui,Arial,sans-serif;max-width:720px;margin:40px auto;padding:0 16px;line-height:1.6;color:#222">
<h1>Alia — Privacy Policy</h1>
<p>Last updated: 2026.</p>
<p>Alia is a WhatsApp assistant that helps new immigrants in Israel with everyday questions.
This is a testing environment.</p>
<h2>What we process</h2>
<p>When you message the assistant, the text of your message is processed to generate a reply.
Messages may be sent to our AI provider (OpenAI) solely to produce that reply.</p>
<h2>What we do not do</h2>
<p>We do not sell your data. We do not use it for advertising.</p>
<h2>Contact</h2>
<p>For any request about your data, contact the operator of this service.</p>
</body></html>`);
});

// Meta webhook verification (GET).
app.get('/webhook', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('[lean] WEBHOOK_VERIFIED');
    res.status(200).send(challenge);
  } else {
    res.status(403).send('Forbidden');
  }
});

// Incoming messages (POST).
// Important: on Cloud Functions the instance is frozen once the response is sent,
// so we must finish all work (AI + reply) BEFORE returning 200.
app.post('/webhook', async (req: Request, res: Response) => {
  try {
    const value = req.body?.entry?.[0]?.changes?.[0]?.value;
    const message = value?.messages?.[0];
    const phoneNumberId = value?.metadata?.phone_number_id;
    // Diagnostic: log a compact summary of every incoming webhook.
    console.log(
      `[lean] inbound field=${req.body?.entry?.[0]?.changes?.[0]?.field} ` +
        `hasMessage=${!!message} type=${message?.type} from=${message?.from} ` +
        `hasStatuses=${!!value?.statuses} phoneNumberId=${phoneNumberId}`,
    );
    if (value?.statuses) {
      console.log('[lean] status update: ' + JSON.stringify(value.statuses));
    }
    if (!message || !phoneNumberId) return res.status(200).send('ok'); // status callbacks etc.

    const from = message.from as string;
    if (!isAllowed(from)) {
      console.log(`[lean] ignoring message from non-test number`);
      return res.status(200).send('ok');
    }

    // Skip Meta's retries of a message we're already handling / have handled.
    if (message.id && !(await claimMessage(message.id))) {
      console.log(`[lean] duplicate webhook for ${message.id}, skipping`);
      return res.status(200).send('ok');
    }

    if (message.type !== 'text' || !message.text?.body) {
      await sendWhatsApp(phoneNumberId, from, 'Send me a text message to test the tools 🙂');
      return res.status(200).send('ok');
    }

    const { language, text } = parseLanguage(message.text.body);
    console.log(`[lean] (${language}) ${text}`);

    let answer: string;
    try {
      answer = await getMcpAssistant(language).processRequest(text, language, []);
    } catch (err: any) {
      console.error('[lean] assistant failed:', err);
      answer =
        language === Language.FRENCH
          ? 'Désolé, une erreur est survenue. Réessayez.'
          : 'Sorry, something went wrong. Please try again.';
    }

    await sendWhatsApp(phoneNumberId, from, answer);
    console.log(`[lean] replied to ${from}`);
    return res.status(200).send('ok');
  } catch (e) {
    console.error('[lean] handler error:', e);
    return res.status(200).send('ok');
  }
});

export const leanbot = functions
  // Keep one instance warm (so in-memory de-dup catches most retries) but allow a few more
  // so slow replies + Meta retries don't starve the single instance and get aborted.
  .runWith({ timeoutSeconds: 120, memory: '512MB', minInstances: 1, maxInstances: 5 })
  .https.onRequest(app);
