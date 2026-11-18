import * as admin from 'firebase-admin';
import { DB_COLLECTIONS_IDS } from '../environement';
import {
  billingMonth,
  initUserConversation,
  MediaType,
  User,
} from '../models/User';
import { UserSubscription } from '../models/Subscription';
import { AppStats } from '../models/stats';
import { formatPhone } from './utils';
import { cleanObject } from './utils';
import { ContactQuery } from '../models/contact';
import { CategorizedConversation } from './conversation-archiver.service';

// Use the ambient project's own credentials when deployed (e.g. alia-test),
// so the bot only ever touches the database of the project it runs in.
// Fall back to the bundled service-account key for local runs that need it.
const projectId =
  process.env.GCLOUD_PROJECT ||
  process.env.GCP_PROJECT_ID ||
  process.env.GOOGLE_CLOUD_PROJECT;

if (projectId) {
  admin.initializeApp();
} else {
  // Local fallback only; cert.json is git-ignored and not deployed.
  admin.initializeApp({
    credential: admin.credential.cert('cert.json'),
  });
}

const STORAGE_BUCKET =
  process.env.STORAGE_BUCKET ||
  (projectId ? `${projectId}.appspot.com` : 'what-the-gpt.appspot.com');

export class FirestoreService {
  db = admin.firestore();
  storage = admin.storage().bucket(STORAGE_BUCKET);


  async saveUserMessages(
    user: User,
    type: MediaType,
  ) {
    let usage = user.usage[billingMonth()] || { voice: 0, text: 0, images: 0 };
    usage[type] = !isNaN(usage[type]) ? usage[type] + 1 : 1;
    user.usage[billingMonth()] = usage;
    if (user.documents) {
      user.documents = [];
    }
    return this.upsertUser(user.phone, user);
  }

  upsertUser(id: string, data: Partial<User>) {
    // Spread into a plain object so Firestore accepts it: `.set()` rejects
    // values created via `new` (e.g. a `User` class instance with a custom
    // prototype). cleanObject mutates in place, so we copy first too.
    const cleanedData = cleanObject({ ...data });
    return this.db
      .collection(DB_COLLECTIONS_IDS.users)
      .doc(formatPhone(id))
      .set(cleanedData, { merge: true });
  }

  async get<T>(id: string): Promise<T> {
    const ref = await this.db.collection(DB_COLLECTIONS_IDS.users).doc(formatPhone(id)).get();
    const data = ref.data();

    return data as T;
  }

  async resetHistory(user: User) {
    return this.db
      .collection(DB_COLLECTIONS_IDS.users)
      .doc(formatPhone(user.phone))
      .set({ messages: initUserConversation(user.language! || 'fr') }, { merge: true });
  }

  async getStats(): Promise<AppStats> {
    const ref = await this.db.collection(DB_COLLECTIONS_IDS.stats).doc('totals').get();
    return ref.data() as AppStats;
  }


  async getPayingCustomers(): Promise<User[]> {
    return (
      await this.db
        .collection(DB_COLLECTIONS_IDS.users)
        .where('planName', 'in', [UserSubscription.unlimited])
        .get()
    ).docs.map((doc) => doc.data()) as User[];

  }


  updateUserFlag(user: User, flag: string) {
    return this.db
      .collection(DB_COLLECTIONS_IDS.users)
      .doc(formatPhone(user.phone))
      .update({
        flags: [...(user.flags || []), { id: flag, date: new Date().getTime() }],
      });
  }

  saveListingSearch(searchParams: ContactQuery) {
    return this.db
      .collection(DB_COLLECTIONS_IDS.listingSearches)
      .doc(searchParams.id)
      .set(searchParams);
  }

  saveCategorizedConversation(conversation: CategorizedConversation) {
    // set many at once to avoid hitting limits on the number of writes per second
    conversation.id = this.db.collection(DB_COLLECTIONS_IDS.categorizedConversations).doc().id;

    return this.db
      .collection(DB_COLLECTIONS_IDS.categorizedConversations)
      .doc(conversation.id)
      .create(conversation);
  }

  async getCategorizedConversations(): Promise<CategorizedConversation[]> {
    const snapshot = await this.db.collection(DB_COLLECTIONS_IDS.categorizedConversations).get();
    return snapshot.docs.map((doc) => doc.data() as CategorizedConversation);
  }

  async deleteUser(id: string) {
    return this.db.collection(DB_COLLECTIONS_IDS.users).doc(formatPhone(id)).delete();
  }



  async getAudioNotePublicURL(path: string): Promise<string> {
    const file = this.storage.file(path);
    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });
    return url;
  }

}


export function getFirestoreService() {
  return new FirestoreService();
}
