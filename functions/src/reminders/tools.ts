/** The tools Alia uses for reminders. Built per user, like the memory and skill tools. */
import { McpTool } from '../mcp';
import { Language } from '../models/User';
import { UserStore } from '../memory/store';
import { formatDue, israelTimeToMs, MAX_TEXT, refusal } from './reminders';

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });

export function reminderTools(store: UserStore, userId: string, language: Language): McpTool[] {
  return [
    {
      name: 'set_reminder',
      description:
        'Save a one-time reminder: Alia will send the text to the user at that date and time. Use it when the user asks to be reminded of something, or accepts your offer to remind them.',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: "What to remind, in the user's language, short and clear on its own" },
          when: { type: 'string', description: 'Date and time in Israel time, as YYYY-MM-DDTHH:MM (24-hour)' },
        },
        required: ['text', 'when'],
      },
      handler: async (args: { text?: string; when?: string }) => {
        const body = String(args?.text || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
        const dueAt = israelTimeToMs(String(args?.when || ''));
        const no = refusal(body, dueAt, (await store.listReminders(userId)).length);
        if (no) return text(no);
        const r = await store.addReminder(userId, { text: body, dueAt: dueAt! });
        return text(`Saved [${r.id}]: "${r.text}" on ${formatDue(r.dueAt, language)} (Israel time). Confirm this day, date and time to the user.`);
      },
    },
    {
      name: 'cancel_reminder',
      description: 'Cancel a waiting reminder, by the id shown in brackets in your list of reminders.',
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'string', description: 'Reminder id' } },
        required: ['id'],
      },
      handler: async (args: { id?: string }) => {
        const done = await store.cancelReminder(userId, String(args?.id || '').trim());
        return text(done ? 'Cancelled.' : 'No waiting reminder with that id; nothing was cancelled.');
      },
    },
  ];
}
