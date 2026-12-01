/**
 * The two tools Alia uses to run a skill: open_skill loads the steps (and starts tracking it for
 * this user), update_skill saves where the user is. Built per user, like the memory tools.
 */
import { McpTool } from '../mcp';
import { UserStore } from '../memory/store';
import { Skill, skillText, startSkill, updateSkill } from './skills';

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });

export function skillTools(store: UserStore, userId: string, catalog: Skill[]): McpTool[] {
  const find = (id: unknown) => catalog.find((s) => s.id === String(id || '').trim());
  const unknown = () => text(`Unknown skill. Available: ${catalog.map((s) => s.id).join(', ')}.`);
  const load = async () => (await store.getProfile(userId))?.skills || [];

  return [
    {
      name: 'open_skill',
      description:
        'Load the steps of a guided procedure (skill) and where this user is in it. Call it before answering when the request matches a skill or the user comes back to an ongoing one.',
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'string', description: 'Skill id from your list of skills' } },
        required: ['id'],
      },
      handler: async (args: { id?: string }) => {
        const skill = find(args?.id);
        if (!skill) return unknown();
        const skills = startSkill(await load(), skill);
        await store.setProfile(userId, { skills });
        return text(skillText(skill, skills.find((p) => p.id === skill.id)));
      },
    },
    {
      name: 'update_skill',
      description:
        'Save where this user is in a guided procedure: the step they are now on, a short note to pick it up later, or done=true when it is finished or dropped.',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Skill id' },
          step: { type: 'number', description: 'The step the user is on now (1 = first)' },
          note: { type: 'string', description: 'Short context in plain English: who it is for, city, what they are waiting for' },
          done: { type: 'boolean', description: 'true when the procedure is finished or the user dropped it' },
        },
        required: ['id'],
      },
      handler: async (args: { id?: string; step?: number; note?: string; done?: boolean }) => {
        const skill = find(args?.id);
        if (!skill) return unknown();
        const skills = updateSkill(await load(), skill, {
          step: typeof args.step === 'number' ? args.step : undefined,
          note: typeof args.note === 'string' ? args.note : undefined,
          done: args.done === true,
        });
        await store.setProfile(userId, { skills });
        const now = skills.find((p) => p.id === skill.id);
        return text(now ? `Saved: step ${now.step} of ${skill.steps.length}.` : 'Saved: procedure closed.');
      },
    },
  ];
}
