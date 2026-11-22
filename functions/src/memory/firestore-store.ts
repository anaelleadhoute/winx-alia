/**
 * Firestore backend for the WhatsApp bot: users/{id} holds the profile,
 * users/{id}/memories/{memoryId} the memories.
 */
import * as admin from 'firebase-admin';
import { Memory, MemoryChanges } from './memory';
import { Profile, UserStore } from './store';

export function firestoreStore(): UserStore {
  if (!admin.apps.length) admin.initializeApp();
  const db = admin.firestore();
  const userDoc = (id: string) => db.collection('users').doc(id);
  const memoriesCol = (id: string) => userDoc(id).collection('memories');

  const listMemories = async (id: string): Promise<Memory[]> => {
    const snap = await memoriesCol(id).orderBy('createdAt').get();
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Memory, 'id'>), id: d.id }));
  };

  return {
    async getProfile(id) {
      const snap = await userDoc(id).get();
      return snap.exists ? (snap.data() as Profile) : null;
    },

    async setProfile(id, fields) {
      await userDoc(id).set(fields, { merge: true });
    },

    listMemories,

    async applyMemoryChanges(id, changes: MemoryChanges) {
      const batch = db.batch();
      const now = Date.now();
      for (const a of changes.add) {
        batch.set(memoriesCol(id).doc(), { text: a.text, kind: a.kind, createdAt: now, updatedAt: now });
      }
      for (const u of changes.update) {
        batch.update(memoriesCol(id).doc(u.id), { text: u.text, updatedAt: now });
      }
      for (const r of changes.remove) {
        batch.delete(memoriesCol(id).doc(r));
      }
      await batch.commit();
    },

    async deleteMemories(id, ids) {
      const existing = new Set((await listMemories(id)).map((m) => m.id));
      const found = ids.filter((m) => existing.has(m));
      if (!found.length) return 0;
      const batch = db.batch();
      found.forEach((m) => batch.delete(memoriesCol(id).doc(m)));
      await batch.commit();
      return found.length;
    },

    async deleteAllMemories(id) {
      const snap = await memoriesCol(id).get();
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      batch.set(userDoc(id), { history: [] }, { merge: true });
      await batch.commit();
      return snap.size;
    },
  };
}
