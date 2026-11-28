/**
 * Alia's memory of each user: short one-line facts that help later ("Daughter Noa, 10, in Kita He,
 * Tel Aviv"). Stored per phone number (users/{id}/memories), loaded into the instructions before
 * every answer, and updated after every reply by a cheap learning pass (learn.ts).
 *
 * This file is pure (no Firestore, no OpenAI) so it can be unit-tested:
 * scripts/unit/memory.test.ts.
 */
import { Language } from '../models/User';

export type MemoryKind = 'family' | 'situation' | 'task' | 'preference' | 'other';
export const MEMORY_KINDS: MemoryKind[] = ['family', 'situation', 'task', 'preference', 'other'];

export interface Memory {
  id: string;
  text: string;
  kind: MemoryKind;
  createdAt: number;
  updatedAt: number;
}

/** What the learning pass proposes after one exchange. */
export interface MemoryChanges {
  add: { text: string; kind: MemoryKind }[];
  update: { id: string; text: string }[];
  remove: string[];
}

/** Most memories a user can have. Adds beyond this are dropped (the model is told to merge instead). */
export const MAX_MEMORIES = 40;
/** Longest single memory, in characters. */
export const MAX_MEMORY_LENGTH = 200;

/**
 * Things never stored, whatever the model proposes: ID / passport / card / account numbers
 * (any run of 7+ digits, spaces and dashes allowed in between), Israeli IBANs, and anything
 * that names a password or a code, a card's security code or its expiry date.
 * A card's type and last 4 digits ("Visa ending 4580") are allowed: they can't be used to pay,
 * and let Alia ask "Pay with your Visa ending 4580?".
 */
const SENSITIVE_PATTERNS: RegExp[] = [
  /\d(?:[\s-]?\d){6,}/, // 7+ digits: teudat zehut, passport, card, bank account
  /\bIL\d{2}\s?\d{3}/i, // Israeli IBAN
  // Whole words, in any alphabet (\b only knows Latin letters, so it never matched "пароль").
  /(?<![\p{L}\p{N}])(password|mot de passe|пароль|pin code|code pin|cvv|cvc)(?![\p{L}\p{N}])/iu,
  // Card expiry date: "exp 08/27", "expire le 08/27", "valid until 08/2027", "срок действия 08/27"
  /(?<![\p{L}\p{N}])(exp|expir\p{L}*|valid until|valable jusqu|срок действия)(?![\p{L}\p{N}]).{0,20}\d{1,2}\s?\/\s?\d{2,4}/iu,
];

export function isSensitive(text: string): boolean {
  return SENSITIVE_PATTERNS.some((re) => re.test(text));
}

function cleanText(text: unknown): string {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_MEMORY_LENGTH);
}

function cleanKind(kind: unknown): MemoryKind {
  return MEMORY_KINDS.includes(kind as MemoryKind) ? (kind as MemoryKind) : 'other';
}

/**
 * Turns whatever the model returned into safe changes: unknown ids dropped, sensitive or empty
 * text dropped, duplicates of existing memories dropped, and the total kept under MAX_MEMORIES.
 */
export function sanitizeChanges(raw: any, existing: Memory[]): MemoryChanges {
  const ids = new Set(existing.map((m) => m.id));
  const known = new Set(existing.map((m) => m.text.toLowerCase()));

  const remove = (Array.isArray(raw?.remove) ? raw.remove : [])
    .map((id: unknown) => String(id))
    .filter((id: string) => ids.has(id));
  const removed = new Set<string>(remove);

  const update = (Array.isArray(raw?.update) ? raw.update : [])
    .map((u: any) => ({ id: String(u?.id), text: cleanText(u?.text) }))
    .filter((u: { id: string; text: string }) => ids.has(u.id) && !removed.has(u.id) && u.text && !isSensitive(u.text));

  let room = MAX_MEMORIES - (existing.length - removed.size);
  const add: MemoryChanges['add'] = [];
  for (const a of Array.isArray(raw?.add) ? raw.add : []) {
    const text = cleanText(a?.text);
    if (!text || isSensitive(text) || known.has(text.toLowerCase()) || room <= 0) continue;
    known.add(text.toLowerCase());
    add.push({ text, kind: cleanKind(a?.kind) });
    room--;
  }

  return { add, update, remove };
}

export function hasChanges(c: MemoryChanges): boolean {
  return c.add.length + c.update.length + c.remove.length > 0;
}

/** The block added to the assistant's instructions before each answer. */
export function memoryPrompt(memories: Memory[]): string {
  const lines = memories.length
    ? memories.map((m) => `- [${m.id}] ${m.text}`).join('\n')
    : '(nothing yet)';
  return `What you remember about this user from earlier conversations:
${lines}

How to use it:
- Use these facts naturally so the user never has to repeat themselves. Don't recite them unless asked.
- If something here is out of date, trust what the user says now.
- If the user asks what you remember about them, list these facts plainly (without the ids).
- If the user asks you to forget something, call forget_memories with the matching ids, then confirm in one short sentence.
- If the user asks you to forget everything, first ask them to confirm. Only after they confirm, call forget_all_memories with confirmed=true.
- Payment cards: you do remember a card's type and last 4 digits (for example "Visa ending 4580") and what the user uses it for,
  so you can later ask "Pay with your Visa ending 4580?". Don't tell the user you avoid this or ask permission for it.
  You never keep a full card number, its expiry date or its security code (CVV): if the user sends them, say in one sentence
  that you kept only the last 4 digits and suggest deleting the message.`;
}

/** Said once, on a user's very first message, under the answer. */
export function memoryIntro(language: Language): string {
  switch (language) {
    case Language.FRENCH:
      return "ℹ️ Je retiens les infos utiles que vous partagez (famille, ville, démarches en cours) pour mieux vous aider. Demandez « que sais-tu de moi ? » ou « oublie… » à tout moment.";
    case Language.RUSSIAN:
      return 'ℹ️ Я запоминаю полезные детали, которыми вы делитесь (семья, город, текущие дела), чтобы лучше помогать. Спросите «что ты обо мне помнишь?» или «забудь…» в любой момент.';
    default:
      return 'ℹ️ I remember useful details you share (family, city, ongoing tasks) to help you better. Ask "what do you remember about me?" or say "forget…" anytime.';
  }
}
