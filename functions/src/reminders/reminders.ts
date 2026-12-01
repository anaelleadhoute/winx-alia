/**
 * Reminders: "remind me on the 10th to pay the arnona". Alia saves the text and the time with
 * the set_reminder tool; a scheduler (deliver.ts) sends it when it is due.
 * This file is the pure logic: limits, Israel-time conversion, and the texts.
 * One-time reminders only; the user picks the time, so nothing is moved (no quiet hours).
 */
import { Language } from '../models/User';
import { isSensitive } from '../memory/memory';

export interface Reminder {
  id: string;
  userId: string;
  /** What to remind, written in the user's language, as it will be sent. */
  text: string;
  /** When to send it (ms since epoch). */
  dueAt: number;
  createdAt: number;
  /** Failed send attempts so far. */
  attempts?: number;
}

export const MAX_PENDING = 20;
export const MAX_TEXT = 300;
export const MAX_AHEAD_MS = 366 * 24 * 60 * 60 * 1000;
/** A reminder that still can't be sent after this many tries is dropped. */
export const MAX_ATTEMPTS = 3;
/** WhatsApp lets a business write freely only this long after the user's last message. */
export const WINDOW_MS = 24 * 60 * 60 * 1000;

const TZ = 'Asia/Jerusalem';

/** Minutes Israel is ahead of UTC at that instant (120 in winter, 180 in summer). */
function israelOffsetMinutes(utcMs: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  }).formatToParts(new Date(utcMs));
  const n = (t: string) => +parts.find((p) => p.type === t)!.value;
  const asUtc = Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'));
  return Math.round((asUtc - utcMs) / 60000);
}

/** "2026-12-10T09:00" as Israel local time → ms since epoch. undefined when it is not a real date and time. */
export function israelTimeToMs(local: string): number | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec((local || '').trim());
  if (!m) return undefined;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return undefined;
  const asUtc = Date.UTC(y, mo - 1, d, h, mi);
  if (new Date(asUtc).getUTCDate() !== d) return undefined; // 31 February
  const guess = asUtc - israelOffsetMinutes(asUtc) * 60000;
  // The offset at the guess can differ from the one used (around a clock change): apply it once more.
  return asUtc - israelOffsetMinutes(guess) * 60000;
}

const LOCALES: Record<Language, string> = {
  [Language.FRENCH]: 'fr-FR',
  [Language.US]: 'en-GB',
  [Language.RUSSIAN]: 'ru-RU',
};

/** "Thursday 10 December at 09:00", in Israel time and the user's language. */
export function formatDue(dueAt: number, language: Language = Language.US): string {
  return new Intl.DateTimeFormat(LOCALES[language] || 'en-GB', {
    timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(dueAt));
}

/** Why a reminder can't be saved, as a message for Alia; undefined when it is fine. */
export function refusal(text: string, dueAt: number | undefined, pending: number, now = Date.now()): string | undefined {
  if (!text.trim()) return 'Not saved: the reminder needs a text.';
  if (isSensitive(text)) {
    return 'Not saved: the text contains an ID, card or account number, or a password. Write it without that.';
  }
  if (dueAt === undefined) return 'Not saved: the time must be YYYY-MM-DDTHH:MM in Israel time. Ask the user when they want it.';
  if (dueAt <= now + 60 * 1000) return 'Not saved: that time is already past. Ask the user for a time in the future.';
  if (dueAt > now + MAX_AHEAD_MS) return 'Not saved: reminders can be set up to one year ahead.';
  if (pending >= MAX_PENDING) return `Not saved: this user already has ${MAX_PENDING} reminders waiting. One must be cancelled first.`;
  return undefined;
}

/** The message sent when a reminder is due. */
export function reminderMessage(text: string, language: Language): string {
  if (language === Language.FRENCH) return `⏰ Rappel : ${text}`;
  if (language === Language.RUSSIAN) return `⏰ Напоминание: ${text}`;
  return `⏰ Reminder: ${text}`;
}

/** Added to Alia's instructions: this user's waiting reminders and how to handle them. */
export function remindersPrompt(reminders: Reminder[]): string {
  const list = reminders.length
    ? [...reminders].sort((a, b) => a.dueAt - b.dueAt).map((r) => `- [${r.id}] ${formatDue(r.dueAt, Language.US)}: ${r.text}`).join('\n')
    : '(none)';
  return `Reminders waiting for this user (Israel time):
${list}

How to use reminders:
- You can remind the user of something at a date and time: call set_reminder. Work out the date from today's date above. If they gave a day but no time, use 09:00 and say so; if you can't tell the day, ask.
- Write the reminder text in the user's language, as a short message they will understand weeks later ("Payer l'arnona de Netanya avant le 15"), with no ID, card or account number.
- After saving, confirm in one line with the day, date and time.
- When a deadline comes up (a bill, a fine, an appointment, a step of a procedure), offer once to set a reminder for it.
- To change one, cancel it with cancel_reminder and set a new one. If the user asks what is planned, list the reminders above without the ids.
- Reminders are one-time. You cannot repeat them every week or month yet, and you cannot watch a website or tell the user when something changes.`;
}
