import * as functions from 'firebase-functions';
import express, { Request, Response } from 'express';

import { DB_COLLECTIONS_IDS, CONSOLE_API, endpoints } from './environement';
import cors from 'cors';
import { log } from './services/utils';

import { OnboardingService } from './services/onboarding.service';
import { ContactService } from './services/contacts.service';

import { TestEnv } from './test/test-env';
import { enqueueWebhookJob } from './services/cloud-tasks.service';

import { getBillingService } from './services/billing.service';
import { getFirestoreService } from './services/firestore.service';
import { getWebhookService } from './services/webhook.service';
import { audelia } from './models/phones';
import { getConversationArchiver } from './services/conversation-archiver.service';
import { User } from './models/User';

/**
 * Plan and what is missing
 * commands:
 * extends, reassign language, relance, onboarding.
 */

const app = express();

app.use(cors({ origin: true }));

const firestore = getFirestoreService();
const webhookService = getWebhookService();



/**
 * this is only for the whatsapp bot
 */
app.get('/', (req: Request, res: Response) =>
  res.status(200).send('Server is Up!'),
);

app.get('/webhook', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === 'happy_face') {
      console.log('WEBHOOK_VERIFIED');
      res.status(200).send(challenge);
    } else {
      res.status(403).send('Forbidden');
    }
  }
});

// Lightweight webhook: enqueue the raw body and return 200 immediately (<200ms).
// All processing (user lookup, AI, media) happens in the /worker endpoint via Cloud Tasks.
app.post('/webhook', async (req: Request, res: Response) => {
  try {
    await enqueueWebhookJob(req.body);
    res.status(200).send('ok');
  } catch (e: any) {
    log(e);
    res.status(500).send('error');
  }
});

// Worker endpoint: called by Cloud Tasks to process the enqueued webhook job.
// Returns 200 on success, 500 on failure so Cloud Tasks retries automatically.
app.post('/worker', async (req: Request, res: Response) => {
  if (req.headers['x-worker-token'] !== process.env.WORKER_SECRET) {
    res.status(401).send('Unauthorized');
    return;
  }
  try {
    await webhookService.handleWhatsAppWebhook(req.body);
    res.status(200).send('ok');
  } catch (e: any) {
    log(e);
    res.status(500).send('error');
  }
});

/**
 * BUSINESS
 */
app.post(
  `/${endpoints.business.postPurchase}`,
  async (request: Request, response: Response) => {
    const billing = getBillingService();
    await billing.billUser(request.body);
    response.send({ status: 200 }).status(200);
  },
);

app.get('/user-list', async (request: Request, response: Response) => {
  const collection = await firestore.db.collection(DB_COLLECTIONS_IDS.users).get();
  const users = collection.docs.map((doc) => doc.data());
  response.send(users);
});

app.get('/paid-users', async (request: Request, response: Response) => {
  const users = await firestore.getPayingCustomers();
  response.send(users).status(200);
});

app.post('/update-user', async ({ body }: Request, reponse: Response) => {
  await firestore.upsertUser(body.id, body);
  reponse.send({ status: 'OK' }).status(200);
});

app.post('/get-user', async (request: Request, response: Response) => {
  const { phone } = request.body;
  const user = await firestore.get<User>(phone as string);
  response.send(user).status(200);
});

app.get('/stats', async (_: Request, response: Response) => {
  const stats = await firestore.getStats();
  response.send(stats).status(200);
});

app.get('/relance-last-users', async (_: Request, response: Response) => {
  const onboardingService = new OnboardingService();
  await onboardingService.onboardRecentUsers();
  response.send(200);
});


// CONSOLE API

app.get(CONSOLE_API.listings, async (req: Request, res: Response) => {
  const contactService = new ContactService();
  const listings = await contactService.getContacts();
  res.send(listings).status(200);
});

app.get(CONSOLE_API.listingCategories, async (req: Request, res: Response) => {
  const contactService = new ContactService();
  const categories = await contactService.getListingCategories();
  res.send(categories).status(200);
});

app.post(CONSOLE_API.upsertListing, async (req: Request, res: Response) => {
  const contactService = new ContactService();
  const contact = req.body;
  if (contact.id) {
    await contactService.updateContact(contact);
  } else {
    await contactService.createContact(contact);
  }
  res.send({ status: 200 }).status(200);
});

app.delete(CONSOLE_API.deleteListing, async (req: Request, res: Response) => {
  const contactService = new ContactService();
  const contact = req.body;
  await contactService.deleteContact(contact.id);
  res.send({ status: 200 }).status(200);
});

app.get(CONSOLE_API.categorizedConversations, async (_: Request, res: Response) => {
  const conversations = await firestore.getCategorizedConversations();
  res.send(conversations).status(200);
});

app.get('/test-env', async (req: Request, res: Response) => {
  const testEnv = new TestEnv();

  const testsResults = await testEnv.test();

  res.send({ status: 200, testsResults }).status(200);
});


app.get('/sandbox', async (req: Request, res: Response) => {
  const firestore = getFirestoreService();
  const conversationArchiver = getConversationArchiver();
  const user = await firestore.get<User>(audelia);
  if (!user) {
    res.status(404).send({ status: 404, error: 'User not found' });
    return;
  }
  const conv = await conversationArchiver.archiveConversation(user.messages, user.phone);
  res.send({ status: 200, conv }).status(200);
});


exports.app = functions
  .runWith({ timeoutSeconds: 200, minInstances: 1, memory: '512MB' })
  .https.onRequest(app);

// Lean test bot (deployed only to alia-test; see lean.ts)
export { leanbot, leanReminders } from './lean';
