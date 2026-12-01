/**
 * Skills: guided procedures Alia follows one step at a time, remembering where each user is
 * ("step 3 of 5 for Noa's school registration"). The catalogue is in catalog.ts; this file is
 * the pure logic: types, progress updates and the instructions added to the prompt.
 *
 * Only the list of skills (one line each) goes into every prompt. The steps are loaded with the
 * open_skill tool when one is needed, so adding skills doesn't make every message heavier.
 */

export interface SkillStep {
  title: string;
  /** What Alia does or explains at this step, written as instructions to her. */
  guide: string;
}

export interface Skill {
  id: string;
  title: string;
  /** When to use it, one line: this is what Alia reads to pick a skill. */
  when: string;
  /** What Alia must know before starting; she asks only for what she doesn't already know. */
  needs?: string;
  steps: SkillStep[];
  /** Rules for the whole procedure. */
  notes?: string;
}

/** Where one user is in one skill. Stored on the user's profile. */
export interface SkillProgress {
  id: string;
  /** Current step, starting at 1. */
  step: number;
  /** Short context to pick up later: "for Noa, Netanya; waiting for the iriya's answer". */
  note?: string;
  startedAt: number;
  updatedAt: number;
}

/** Ongoing skills kept per user; the least recently touched is dropped beyond this. */
export const MAX_ONGOING = 5;
/** An untouched skill stops being shown as ongoing after this long. */
export const STALE_MS = 90 * 24 * 60 * 60 * 1000;
const MAX_NOTE = 200;

const clampStep = (skill: Skill, step: number) => Math.min(Math.max(Math.round(step) || 1, 1), skill.steps.length);

export function ongoing(progress: SkillProgress[] | undefined, now = Date.now()): SkillProgress[] {
  return (progress || []).filter((p) => now - p.updatedAt < STALE_MS);
}

/** Starts a skill, or returns the existing progress untouched when the user is already in it. */
export function startSkill(progress: SkillProgress[], skill: Skill, now = Date.now()): SkillProgress[] {
  const current = ongoing(progress, now);
  if (current.some((p) => p.id === skill.id)) return current;
  return [...current, { id: skill.id, step: 1, startedAt: now, updatedAt: now }]
    .sort((a, b) => a.updatedAt - b.updatedAt)
    .slice(-MAX_ONGOING);
}

/** Moves a skill to a step, sets its note, or removes it when done. Unknown skills are ignored. */
export function updateSkill(
  progress: SkillProgress[],
  skill: Skill,
  change: { step?: number; note?: string; done?: boolean },
  now = Date.now(),
): SkillProgress[] {
  const current = ongoing(progress, now);
  if (change.done) return current.filter((p) => p.id !== skill.id);
  const existing = current.find((p) => p.id === skill.id) || { id: skill.id, step: 1, startedAt: now, updatedAt: now };
  // Control characters are dropped: models sometimes emit broken escapes for accented letters.
  // eslint-disable-next-line no-control-regex
  const note = change.note === undefined ? existing.note : change.note.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, MAX_NOTE);
  const next: SkillProgress = {
    ...existing,
    step: change.step === undefined ? existing.step : clampStep(skill, change.step),
    updatedAt: now,
  };
  if (note) next.note = note;
  else delete next.note;
  return [...current.filter((p) => p.id !== skill.id), next].slice(-MAX_ONGOING);
}

/** The full procedure, as handed to Alia when she opens a skill. */
export function skillText(skill: Skill, progress?: SkillProgress): string {
  const steps = skill.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.guide}`).join('\n');
  const where = progress
    ? `The user is at step ${progress.step} of ${skill.steps.length}${progress.note ? ` (${progress.note})` : ''}.`
    : `Start at step 1 of ${skill.steps.length}.`;
  return [
    `Skill "${skill.title}" (${skill.id}). ${where}`,
    skill.needs ? `Before starting you need: ${skill.needs}. Ask only for what you don't already know.` : '',
    `Steps:\n${steps}`,
    skill.notes ? `Rules: ${skill.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function ago(ms: number): string {
  const days = Math.floor(ms / (24 * 60 * 60 * 1000));
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
}

/** Added to Alia's instructions on every message: the skills she has and this user's ongoing ones. */
export function skillsPrompt(catalog: Skill[], progress: SkillProgress[] | undefined, now = Date.now()): string {
  const byId = new Map(catalog.map((s) => [s.id, s]));
  const current = ongoing(progress, now).filter((p) => byId.has(p.id));
  const list = catalog.map((s) => `- ${s.id}: ${s.when}`).join('\n');
  const mine = current.length
    ? current
        .map((p) => {
          const s = byId.get(p.id)!;
          const step = clampStep(s, p.step);
          return `- ${p.id}: step ${step} of ${s.steps.length} (${s.steps[step - 1].title})${p.note ? `, ${p.note}` : ''}, last touched ${ago(now - p.updatedAt)}`;
        })
        .join('\n')
    : '(none)';
  return `Guided procedures (skills) you can run:
${list}

This user's ongoing procedures:
${mine}

How to use skills:
- When the user's request matches a skill, or they come back to an ongoing one, call open_skill first, then answer from its steps. For anything else, answer normally.
- Guide one step at a time: explain only the current step, then tell the user what to send or do before the next one. Say where they are ("Step 2 of 5") in a few words.
- When the user has done a step, or tells you something worth keeping for this procedure (who it is for, the city, what they are waiting for), call update_skill with the new step and a short note.
- When the procedure is finished or the user drops it, call update_skill with done=true.
- The steps are a guide, not a script: skip what the user has already done, and use your tools or web search for the facts of their city or case.`;
}
