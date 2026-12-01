/** Unit tests for skills: progress logic, the prompt, the tools, and the catalogue's shape. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_ONGOING, STALE_MS, Skill, skillsPrompt, skillText, startSkill, updateSkill } from '../../src/skills/skills';
import { skillTools } from '../../src/skills/tools';
import { SKILLS } from '../../src/skills/catalog';
import { fileStore } from '../../src/memory/file-store';
import { Language } from '../../src/models/User';

const skill = (id: string, steps = 3): Skill => ({
  id,
  title: id,
  when: `when ${id}`,
  steps: Array.from({ length: steps }, (_, i) => ({ title: `T${i + 1}`, guide: `G${i + 1}` })),
});
const A = skill('a');
const T0 = 1_000_000_000_000;

test('starting a skill puts the user at step 1, and starting again keeps their place', () => {
  let p = startSkill([], A, T0);
  assert.deepEqual(p, [{ id: 'a', step: 1, startedAt: T0, updatedAt: T0 }]);
  p = updateSkill(p, A, { step: 2, note: 'for Noa' }, T0 + 5);
  assert.deepEqual(startSkill(p, A, T0 + 9), p);
});

test('steps stay inside the skill, notes are trimmed, done removes it', () => {
  let p = updateSkill([], A, { step: 99, note: '  waiting  ' }, T0);
  assert.equal(p[0].step, 3);
  assert.equal(p[0].note, 'waiting');
  p = updateSkill(p, A, { step: 0 }, T0);
  assert.equal(p[0].step, 1);
  assert.equal(p[0].note, 'waiting');
  assert.equal(updateSkill(p, A, { note: '3-pi\u000ces \u0000e0 Netanya' }, T0)[0].note, '3-pies e0 Netanya');
  p = updateSkill(p, A, { note: '' }, T0);
  assert.equal('note' in p[0], false);
  assert.deepEqual(updateSkill(p, A, { done: true }, T0), []);
});

test('old skills drop out, and only the most recent ones are kept', () => {
  const old = startSkill([], A, T0);
  assert.deepEqual(startSkill(old, skill('b'), T0 + STALE_MS + 1).map((p) => p.id), ['b']);
  let p: ReturnType<typeof startSkill> = [];
  for (let i = 0; i < MAX_ONGOING + 2; i++) p = startSkill(p, skill(`s${i}`), T0 + i);
  assert.equal(p.length, MAX_ONGOING);
  assert.equal(p.some((x) => x.id === 's0'), false);
});

test('the prompt lists the skills and where this user is', () => {
  const p = updateSkill([], A, { step: 2, note: 'for Noa' }, T0);
  const text = skillsPrompt([A, skill('b')], p, T0 + 3 * 24 * 60 * 60 * 1000);
  assert.match(text, /- a: when a\n- b: when b/);
  assert.match(text, /- a: step 2 of 3 \(T2\), for Noa, last touched 3 days ago/);
  assert.match(skillsPrompt([A], [], T0), /ongoing procedures:\n\(none\)/);
  // A skill removed from the catalogue is not shown.
  assert.match(skillsPrompt([skill('b')], p, T0), /\(none\)/);
  assert.match(skillText(A, p[0]), /The user is at step 2 of 3 \(for Noa\)/);
});

test('the tools save progress for one user only, and "forget everything" clears it', async () => {
  const store = fileStore();
  for (const id of ['u1', 'u2']) {
    await store.setProfile(id, { phone: id, language: Language.US, createdAt: 0, lastUserMessageAt: 0, history: [] });
  }
  const [open, update] = skillTools(store, 'u1', [A]);
  const opened = await open.handler({ id: 'a' });
  assert.match((opened.content[0] as { text: string }).text, /Start at step 1|step 1 of 3/);
  await update.handler({ id: 'a', step: 2, note: 'waiting' });
  assert.equal((await store.getProfile('u1'))!.skills![0].step, 2);
  assert.equal((await store.getProfile('u2'))!.skills, undefined);
  assert.match(((await open.handler({ id: 'nope' })).content[0] as { text: string }).text, /Unknown skill/);
  await store.deleteAllMemories('u1');
  assert.deepEqual((await store.getProfile('u1'))!.skills, []);
});

test('every skill in the catalogue is well formed and promises nothing Alia cannot do', () => {
  const ids = new Set<string>();
  for (const s of SKILLS) {
    assert.match(s.id, /^[a-z_]+$/);
    assert.equal(ids.has(s.id), false, `duplicate id ${s.id}`);
    ids.add(s.id);
    assert.ok(s.when.length > 20 && s.steps.length >= 2 && s.steps.length <= 6, s.id);
    for (const step of s.steps) {
      assert.ok(step.title && step.guide.length > 40, `${s.id}: ${step.title}`);
      assert.doesNotMatch(step.guide, /\b(remind them|book it for|pay it for|pay for them|notify them|call the)\b/i, `${s.id}: ${step.title}`);
    }
  }
});
