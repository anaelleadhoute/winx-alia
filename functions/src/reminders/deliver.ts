/**
 * Sends the reminders that are due. The caller says how to send (WhatsApp, or the terminal):
 * this file only decides what is due, who gets it, and what happens when sending fails.
 */
import { Language } from '../models/User';
import { Profile, UserStore } from '../memory/store';
import { MAX_ATTEMPTS, Reminder, reminderMessage, WINDOW_MS } from './reminders';

export interface Delivery {
  reminder: Reminder;
  profile: Profile;
  /** The text to send. */
  message: string;
  /**
   * true when the user wrote in the last 24 hours, so a normal WhatsApp message is allowed.
   * false means WhatsApp only accepts an approved template.
   */
  insideWindow: boolean;
}

export type Send = (delivery: Delivery) => Promise<void>;

export interface DeliverOptions {
  now?: number;
  /**
   * Whether `send` can reach a user who has not written in the last 24 hours (on WhatsApp: an
   * approved template exists). When false, those reminders wait and go out as soon as the user
   * writes again.
   */
  outsideWindow?: boolean;
}

export async function deliverDue(
  store: UserStore,
  send: Send,
  { now = Date.now(), outsideWindow = false }: DeliverOptions = {},
): Promise<{ sent: number; failed: number; dropped: number; waiting: number }> {
  const result = { sent: 0, failed: 0, dropped: 0, waiting: 0 };
  for (const due of await store.dueReminders(now)) {
    const profile = await store.getProfile(due.userId);
    const insideWindow = !!profile && now - (profile.lastUserMessageAt || 0) < WINDOW_MS;
    if (profile && !insideWindow && !outsideWindow) {
      result.waiting++;
      continue;
    }
    // Take it out of the waiting list first, so two runs at the same time can't both send it.
    const reminder = await store.claimReminder(due.id);
    if (!reminder) continue;
    if (!profile) {
      result.dropped++;
      continue;
    }
    try {
      const message = reminderMessage(reminder.text, profile.language || Language.US);
      await send({ reminder, profile, message, insideWindow });
      // Keep it in the conversation, so "merci, c'est fait" makes sense to Alia afterwards.
      await store.setProfile(reminder.userId, {
        history: [...(profile.history || []), { role: 'assistant' as const, content: message, time: now }],
      });
      result.sent++;
    } catch (err: any) {
      const attempts = (reminder.attempts || 0) + 1;
      console.error(`[reminders] sending ${reminder.id} failed (try ${attempts}):`, err?.response?.data?.error?.message || err?.message || err);
      if (attempts >= MAX_ATTEMPTS) {
        result.dropped++;
      } else {
        await store.restoreReminder({ ...reminder, attempts });
        result.failed++;
      }
    }
  }
  return result;
}
