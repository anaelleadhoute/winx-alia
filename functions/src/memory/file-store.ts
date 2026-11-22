/**
 * Local backend for the terminal chat: everything in one JSON file on this Mac,
 * so memories survive between chat sessions without touching Firestore.
 * Without a path it keeps everything in memory only (used by the tests).
 */
import * as fs from 'fs';
import { Memory } from './memory';
import { Profile, UserStore } from './store';

interface Data {
  nextId: number;
  users: Record<string, { profile?: Profile; memories: Memory[] }>;
}

export function fileStore(path?: string): UserStore {
  let data: Data = { nextId: 1, users: {} };
  if (path && fs.existsSync(path)) data = JSON.parse(fs.readFileSync(path, 'utf8'));
  const save = () => {
    if (path) fs.writeFileSync(path, JSON.stringify(data, null, 2));
  };
  const user = (id: string) => (data.users[id] ??= { memories: [] });

  return {
    async getProfile(id) {
      return data.users[id]?.profile ?? null;
    },

    async setProfile(id, fields) {
      const u = user(id);
      u.profile = { ...(u.profile as Profile), ...fields };
      save();
    },

    async listMemories(id) {
      return [...(data.users[id]?.memories ?? [])];
    },

    async applyMemoryChanges(id, changes) {
      const u = user(id);
      const now = Date.now();
      for (const r of changes.remove) u.memories = u.memories.filter((m) => m.id !== r);
      for (const c of changes.update) {
        u.memories = u.memories.map((m) => (m.id === c.id ? { ...m, text: c.text, updatedAt: now } : m));
      }
      for (const a of changes.add) {
        u.memories.push({ id: `m${data.nextId++}`, text: a.text, kind: a.kind, createdAt: now, updatedAt: now });
      }
      save();
    },

    async deleteMemories(id, ids) {
      const u = user(id);
      const before = u.memories.length;
      u.memories = u.memories.filter((m) => !ids.includes(m.id));
      save();
      return before - u.memories.length;
    },

    async deleteAllMemories(id) {
      const u = user(id);
      const n = u.memories.length;
      u.memories = [];
      if (u.profile) u.profile.history = [];
      save();
      return n;
    },
  };
}
