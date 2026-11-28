/**
 * The learning pass: after each reply, a small model reads the exchange and proposes a few
 * memory changes (add / update / remove). The proposal goes through sanitizeChanges before
 * anything is saved, so the model can never store an ID number or touch an unknown memory.
 */
import { getOpenAiInstance, LLM_Model } from '../services/openai.service';
import { Memory, MemoryChanges, MAX_MEMORIES, sanitizeChanges } from './memory';

const LEARN_INSTRUCTIONS = `You maintain the long-term memory of Alia, a WhatsApp assistant for new immigrants in Israel.
You see what Alia already remembers about one user, then their latest message and Alia's reply.
Decide what to change in the memory so Alia can help this user better next time.

Keep only durable facts the user stated about themselves or their family:
- family: children (names, ages, school grade), partner, parents they care for
- situation: city or neighbourhood, aliyah date and country of origin, kupat holim, bank, job, status of their documents
- payment cards: type and last 4 digits only, and what the user uses it for ("Visa ending 4580, main card",
  "Max card ending 1234 for groceries"), kind "preference"
- task: an ongoing procedure and how far they got ("registering Noa for school, waiting for the iriya's answer")
- preference: answer language, short answers, voice messages

Rules:
- One short fact per line, in English, at most 200 characters. Write them as plain statements.
- Prefer updating an existing line over adding a near-duplicate. Remove a line that is now wrong or finished.
- Never store: ID, passport or bank account numbers, full card numbers (only the last 4 digits), card expiry dates or
  security codes (CVV), passwords or codes, exact medical diagnoses or treatments,
  or anything about other people beyond their relation to the user. "Has a kupat holim appointment pending" is fine; the illness is not.
- Never store what Alia said, general information, or one-off questions ("asked about exchange rates").
- Most messages change nothing: then return empty lists.
- At most ${MAX_MEMORIES} lines in total.`;

const SCHEMA = {
  type: 'object',
  properties: {
    add: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          kind: { type: 'string', enum: ['family', 'situation', 'task', 'preference', 'other'] },
        },
        required: ['text', 'kind'],
        additionalProperties: false,
      },
    },
    update: {
      type: 'array',
      items: {
        type: 'object',
        properties: { id: { type: 'string' }, text: { type: 'string' } },
        required: ['id', 'text'],
        additionalProperties: false,
      },
    },
    remove: { type: 'array', items: { type: 'string' } },
  },
  required: ['add', 'update', 'remove'],
  additionalProperties: false,
};

export function learnInput(memories: Memory[], userText: string, answer: string): string {
  const current = memories.length ? memories.map((m) => `[${m.id}] ${m.text}`).join('\n') : '(nothing yet)';
  return `Current memory:\n${current}\n\nUser's latest message:\n${userText}\n\nAlia's reply:\n${answer}`;
}

/** Proposes memory changes for one exchange. Returns empty changes on any failure: learning never breaks a reply. */
export async function learnFrom(memories: Memory[], userText: string, answer: string): Promise<MemoryChanges> {
  try {
    const response = await getOpenAiInstance()
      .getClient()
      .responses.create({
        model: LLM_Model.gpt_5_mini,
        instructions: LEARN_INSTRUCTIONS,
        input: learnInput(memories, userText, answer),
        reasoning: { effort: 'low' },
        text: { format: { type: 'json_schema', name: 'memory_changes', schema: SCHEMA, strict: true } },
      });
    return sanitizeChanges(JSON.parse(response.output_text || '{}'), memories);
  } catch (err: any) {
    console.error('[memory] learning pass failed:', err?.message || err);
    return { add: [], update: [], remove: [] };
  }
}
