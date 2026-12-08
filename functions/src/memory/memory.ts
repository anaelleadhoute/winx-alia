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

/** Most memories a user can have. */
export const MAX_MEMORIES = 40;
/** From this many, the learning pass is told to merge and clean up before adding. */
export const NEARLY_FULL = 35;
/** A task not mentioned for this long is forgotten. */
export const TASK_TTL_MS = 60 * 24 * 60 * 60 * 1000;
/** When memory is full, a new fact can only replace one of equal or lower importance. */
const IMPORTANCE: Record<MemoryKind, number> = { other: 0, task: 1, preference: 2, situation: 3, family: 4 };
/** Never given up to make room: the model can only merge, correct or remove them. */
const LASTING: MemoryKind[] = ['family', 'situation'];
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
 *
 * A merge comes out as one update plus removals, and is all or nothing: if its text is refused,
 * none of its lines are touched. When memory is full, a new fact takes the place of the line that
 * went longest without an update, among those that matter no more than it does (see IMPORTANCE).
 */
export function sanitizeChanges(raw: any, existing: Memory[]): MemoryChanges {
  const byId = new Map(existing.map((m) => [m.id, m]));
  const known = new Set(existing.map((m) => m.text.toLowerCase()));
  const list = (value: unknown): any[] => (Array.isArray(value) ? value : []);

  const update: MemoryChanges['update'] = [];
  const removed = new Set<string>();

  const inMerge = new Set<string>();
  for (const m of list(raw?.merge)) {
    const lines = [...new Set(list(m?.ids).map(String))].flatMap((id) => byId.get(id) ?? []);
    const text = String(m?.text ?? '').replace(/\s+/g, ' ').trim();
    const overlaps = lines.some((l) => inMerge.has(l.id));
    lines.forEach((l) => inMerge.add(l.id)); // even if refused: a "remove" of these lines was part of the merge
    const tasks = lines.filter((l) => l.kind === 'task').length;
    const mixesTasks = tasks > 0 && tasks < lines.length; // a lasting fact must not expire with a task
    if (lines.length < 2 || overlaps || mixesTasks || !text || text.length > MAX_MEMORY_LENGTH || isSensitive(text)) continue;
    const kept = lines.reduce((a, b) => (IMPORTANCE[b.kind] > IMPORTANCE[a.kind] ? b : a));
    update.push({ id: kept.id, text });
    lines.filter((l) => l !== kept).forEach((l) => removed.add(l.id));
  }

  for (const id of list(raw?.remove).map(String)) {
    if (byId.has(id) && !inMerge.has(id)) removed.add(id);
  }

  for (const u of list(raw?.update)) {
    const id = String(u?.id);
    const text = cleanText(u?.text);
    if (byId.has(id) && !inMerge.has(id) && !removed.has(id) && text && !isSensitive(text)) update.push({ id, text });
  }

  // Lines that may give up their place when memory is full, the first to go first.
  const updated = new Set(update.map((u) => u.id));
  const replaceable = existing
    .filter((m) => !LASTING.includes(m.kind) && !removed.has(m.id) && !updated.has(m.id))
    .sort((a, b) => IMPORTANCE[a.kind] - IMPORTANCE[b.kind] || a.updatedAt - b.updatedAt);

  let room = MAX_MEMORIES - (existing.length - removed.size);
  let dropped = 0;
  const add: MemoryChanges['add'] = [];
  for (const a of list(raw?.add)) {
    const text = cleanText(a?.text);
    const kind = cleanKind(a?.kind);
    if (!text || isSensitive(text) || known.has(text.toLowerCase())) continue;
    if (room <= 0 && replaceable.length && IMPORTANCE[replaceable[0].kind] <= IMPORTANCE[kind]) {
      removed.add(replaceable.shift()!.id);
      room++;
    }
    if (room <= 0) {
      dropped++;
      continue;
    }
    known.add(text.toLowerCase());
    add.push({ text, kind });
    room--;
  }
  if (dropped) console.warn(`[memory] memory full, ${dropped} new fact(s) not saved`);

  return { add, update, remove: [...removed] };
}

/** Splits off the tasks nobody mentioned for TASK_TTL_MS. Other kinds never expire. */
export function splitExpired(memories: Memory[], now = Date.now()): { current: Memory[]; expired: Memory[] } {
  const isExpired = (m: Memory) => m.kind === 'task' && now - m.updatedAt > TASK_TTL_MS;
  return { current: memories.filter((m) => !isExpired(m)), expired: memories.filter(isExpired) };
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
