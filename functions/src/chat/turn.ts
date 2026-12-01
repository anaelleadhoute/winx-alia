/**
 * One user message → Alia's reply, with profile, history and memory. Shared by the
 * WhatsApp test bot (lean.ts) and the terminal chat (scripts/chat.ts): only the way the
 * message arrives and the reply leaves differs.
 */
import { getMcpAssistant } from '../mcp';
import { Language } from '../models/User';
import { hasChanges, Memory, MemoryChanges, memoryIntro, memoryPrompt } from '../memory/memory';
import { learnFrom } from '../memory/learn';
import { memoryTools, MemoryToolState } from '../memory/tools';
import { skillsPrompt } from '../skills/skills';
import { skillTools } from '../skills/tools';
import { SKILLS } from '../skills/catalog';
import { Reminder, remindersPrompt } from '../reminders/reminders';
import { reminderTools } from '../reminders/tools';
import { getOrCreateProfile, Profile, recentHistory, saveTurn, userId, UserStore } from '../memory/store';

export const LANGS: Record<string, Language> = {
  fr: Language.FRENCH,
  us: Language.US,
  ru: Language.RUSSIAN,
};

/** Lets a tester switch language by starting a message with "fr:", "ru:" or "us:". */
export function parseLanguage(text: string): { language?: Language; text: string } {
  const match = text.match(/^\s*(fr|us|ru)\s*:\s*/i);
  if (match) return { language: LANGS[match[1].toLowerCase()], text: text.slice(match[0].length) };
  return { text };
}

export interface TurnInput {
  store: UserStore;
  phone: string;
  text: string;
  name?: string;
  defaultLanguage: Language;
}

export interface Turn {
  /** The text to send to the user. */
  reply: string;
  language: Language;
  isNew: boolean;
  /**
   * Saves the exchange and learns from it. Call after sending the reply (the user isn't
   * waiting any more). Never throws; resolves to the memory changes made, if any.
   */
  finish(): Promise<MemoryChanges | null>;
}

export async function answerTurn({ store, phone, text: raw, name, defaultLanguage }: TurnInput): Promise<Turn> {
  const parsed = parseLanguage(raw);
  const text = parsed.text;
  const id = userId(phone);

  // If storage fails, answer anyway without memory: a reply without memory beats no reply.
  let profile: Profile | null = null;
  let isNew = false;
  let memories: Memory[] = [];
  let reminders: Reminder[] = [];
  try {
    const r = await getOrCreateProfile(store, id, phone.replace(/\D/g, ''), parsed.language || defaultLanguage, name);
    profile = r.profile;
    isNew = r.isNew;
    memories = await store.listMemories(id);
    reminders = await store.listReminders(id);
  } catch (err: any) {
    console.error('[turn] profile/memory load failed, answering without memory:', err?.message || err);
  }
  const language = parsed.language || profile?.language || defaultLanguage;

  const toolState: MemoryToolState = { forgot: false, clearedAll: false };
  let answer: string;
  let answered = false;
  try {
    answer = await getMcpAssistant(language).processRequest(
      text,
      language,
      recentHistory(profile?.history),
      profile
        ? {
            extraInstructions: [memoryPrompt(memories), skillsPrompt(SKILLS, profile.skills), remindersPrompt(reminders)].join('\n\n'),
            extraTools: [
              ...memoryTools(store, id, toolState),
              ...skillTools(store, id, SKILLS),
              ...reminderTools(store, id, language),
            ],
          }
        : {},
    );
    answered = true;
  } catch (err: any) {
    console.error('[turn] assistant failed:', err?.message || err);
    answer =
      language === Language.FRENCH
        ? 'Désolé, une erreur est survenue. Réessayez.'
        : 'Sorry, something went wrong. Please try again.';
  }

  const finish = async (): Promise<MemoryChanges | null> => {
    if (!profile || !answered) return null;
    try {
      await saveTurn(
        store,
        id,
        toolState.clearedAll ? { ...profile, history: [] } : profile,
        text,
        answer,
        { language, ...(name ? { name } : {}) },
      );
      if (toolState.forgot) return null;
      const changes = await learnFrom(memories, text, answer);
      if (!hasChanges(changes)) return null;
      await store.applyMemoryChanges(id, changes);
      return changes;
    } catch (err: any) {
      console.error('[turn] saving the turn / memory failed:', err?.message || err);
      return null;
    }
  };

  return {
    reply: isNew && answered ? `${answer}\n\n${memoryIntro(language)}` : answer,
    language,
    isNew,
    finish,
  };
}
