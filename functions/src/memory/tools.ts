/**
 * The two tools that let a user control their memory by asking in plain words
 * ("forget my daughter's school", "delete everything you know about me").
 * Built per user, so they can only ever touch that user's memories.
 */
import { McpTool } from '../mcp';
import { UserStore } from './store';

/** What the tools did during one request, so the caller can skip learning and drop old history. */
export interface MemoryToolState {
  forgot: boolean;
  clearedAll: boolean;
}

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });

export function memoryTools(store: UserStore, userId: string, state: MemoryToolState): McpTool[] {
  return [
    {
      name: 'forget_memories',
      description:
        'Delete specific facts you remember about this user, when they ask you to forget them. Pass the ids shown in brackets in your memory list.',
      inputSchema: {
        type: 'object',
        properties: { ids: { type: 'array', items: { type: 'string' }, description: 'Ids of the memories to delete' } },
        required: ['ids'],
      },
      handler: async (args: { ids?: string[] }) => {
        const n = await store.deleteMemories(userId, Array.isArray(args?.ids) ? args.ids.map(String) : []);
        if (n > 0) state.forgot = true;
        return text(n > 0 ? `Deleted ${n} memory line(s).` : 'No matching memory found; nothing was deleted.');
      },
    },
    {
      name: 'forget_all_memories',
      description:
        'Delete everything you remember about this user, the conversation history, their ongoing procedures and their waiting reminders. Only call it after the user has explicitly confirmed, in this conversation, that they want everything deleted.',
      inputSchema: {
        type: 'object',
        properties: { confirmed: { type: 'boolean', description: 'true only if the user confirmed' } },
        required: ['confirmed'],
      },
      handler: async (args: { confirmed?: boolean }) => {
        if (args?.confirmed !== true) {
          return text('Not deleted: ask the user to confirm first.');
        }
        const n = await store.deleteAllMemories(userId);
        state.forgot = true;
        state.clearedAll = true;
        return text(`Deleted all ${n} memory line(s) and the conversation history.`);
      },
    },
  ];
}
