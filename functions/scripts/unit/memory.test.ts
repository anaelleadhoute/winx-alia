/**
 * Unit tests for the pure memory logic (no Firestore, no OpenAI).
 * Run from functions/:  npm run test:unit
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isSensitive,
  Memory,
  MAX_MEMORIES,
  MemoryKind,
  memoryPrompt,
  NEARLY_FULL,
  sanitizeChanges,
  splitExpired,
  TASK_TTL_MS,
} from '../../src/memory/memory';
import { learnInput } from '../../src/memory/learn';

const mem = (id: string, text: string, kind: MemoryKind = 'family', updatedAt = 1): Memory => ({
  id,
  text,
  kind,
  createdAt: 1,
  updatedAt,
});
const fill = (n: number, kind: MemoryKind) => Array.from({ length: n }, (_, i) => mem(`${kind}${i}`, `${kind} fact ${i}`, kind));

test('sensitive data is recognised', () => {
  assert.equal(isSensitive('Teudat zehut 123456782'), true);
  assert.equal(isSensitive('Card 4580 1234 5678 9012'), true);
  assert.equal(isSensitive('Account IL62 0108 0000 0009 9999 999'), true);
  assert.equal(isSensitive('Her password is hunter2'), true);
  assert.equal(isSensitive('Daughter Noa, 10, in Kita He, Tel Aviv'), false);
  assert.equal(isSensitive('Made aliyah in March 2026 from Lyon'), false);
});

test('sensitive, empty and duplicate adds are dropped', () => {
  const existing = [mem('a', 'Lives in Tel Aviv')];
  const c = sanitizeChanges(
    {
      add: [
        { text: 'Daughter Noa, 10, in Kita He', kind: 'family' },
        { text: 'Passport number 123456789', kind: 'situation' },
        { text: '   ', kind: 'other' },
        { text: 'lives in tel aviv', kind: 'situation' },
        { text: 'Prefers French', kind: 'not-a-kind' },
      ],
      update: [],
      remove: [],
    },
    existing,
  );
  assert.deepEqual(c.add, [
    { text: 'Daughter Noa, 10, in Kita He', kind: 'family' },
    { text: 'Prefers French', kind: 'other' },
  ]);
});

test('unknown ids are ignored for update and remove', () => {
  const existing = [mem('a', 'Lives in Tel Aviv'), mem('b', 'Maccabi member')];
  const c = sanitizeChanges(
    {
      add: [],
      update: [
        { id: 'a', text: 'Lives in Netanya' },
        { id: 'zzz', text: 'Should not apply' },
      ],
      remove: ['b', 'nope'],
    },
    existing,
  );
  assert.deepEqual(c.update, [{ id: 'a', text: 'Lives in Netanya' }]);
  assert.deepEqual(c.remove, ['b']);
});

test('an update to a removed line is dropped, and sensitive updates too', () => {
  const existing = [mem('a', 'Lives in Tel Aviv'), mem('b', 'Has a bank account')];
  const c = sanitizeChanges(
    { add: [], update: [{ id: 'a', text: 'x' }, { id: 'b', text: 'Account 12-345-678901' }], remove: ['a'] },
    existing,
  );
  assert.deepEqual(c.update, []);
  assert.deepEqual(c.remove, ['a']);
});

test('the total stays under the cap', () => {
  const existing = Array.from({ length: MAX_MEMORIES - 1 }, (_, i) => mem(`m${i}`, `Fact ${i}`));
  const c = sanitizeChanges({ add: [{ text: 'One more', kind: 'other' }, { text: 'Two more', kind: 'other' }] }, existing);
  assert.equal(c.add.length, 1);
  const withRemoval = sanitizeChanges(
    { add: [{ text: 'One more', kind: 'other' }, { text: 'Two more', kind: 'other' }], remove: ['m0'] },
    existing,
  );
  assert.equal(withRemoval.add.length, 2);
});

test('long text is cut and garbage input gives no changes', () => {
  const c = sanitizeChanges({ add: [{ text: 'a'.repeat(500), kind: 'task' }] }, []);
  assert.equal(c.add[0].text.length, 200);
  assert.deepEqual(sanitizeChanges(null, []), { add: [], update: [], remove: [] });
  assert.deepEqual(sanitizeChanges('nonsense', []), { add: [], update: [], remove: [] });
});

test('the prompt lists memories with their ids', () => {
  const p = memoryPrompt([mem('abc', 'Daughter Noa, 10')]);
  assert.match(p, /\[abc\] Daughter Noa, 10/);
  assert.match(memoryPrompt([]), /nothing yet/);
  assert.match(learnInput([], 'hi', 'hello'), /User's latest message:\nhi/);
});

test('a card type and last 4 digits can be remembered, not the rest of the card', () => {
  assert.equal(isSensitive('Visa ending 4580, main card'), false);
  assert.equal(isSensitive('Max card ending 1234 for groceries'), false);
  assert.equal(isSensitive('Carte Isracard qui finit par 9876'), false);
  assert.equal(isSensitive('Made aliyah 03/2026 from Lyon'), false);
  assert.equal(isSensitive('Visa 4580 1234 5678 9012'), true);
  assert.equal(isSensitive('Visa ending 4580, exp 08/27'), true);
  assert.equal(isSensitive('Carte valable jusqu’au 08/2027'), true);
  assert.equal(isSensitive('Visa ending 4580, CVV 123'), true);
  assert.equal(isSensitive('Мой пароль: kotik'), true);
  assert.equal(isSensitive('Срок действия карты 08/27'), true);
});

test('a full memory accepts an important new fact in place of the oldest least important line', () => {
  const full = [
    ...fill(MAX_MEMORIES - 3, 'family'),
    mem('pref', 'Prefers short answers', 'preference', 1),
    mem('newTask', 'Opening a bank account', 'task', 20),
    mem('oldTask', 'Looking for an ulpan', 'task', 10),
  ];
  const c = sanitizeChanges({ add: [{ text: 'Baby Eli born in May', kind: 'family' }] }, full);
  assert.deepEqual(c.add, [{ text: 'Baby Eli born in May', kind: 'family' }]);
  assert.deepEqual(c.remove, ['oldTask']);

  // A task the user just talked about keeps its place.
  const touched = sanitizeChanges(
    { add: [{ text: 'Baby Eli born in May', kind: 'family' }], update: [{ id: 'oldTask', text: 'Looking for an ulpan' }] },
    full,
  );
  assert.deepEqual(touched.remove, ['newTask']);
});

test('a full memory never gives up family or city facts, and a minor fact cannot push out a better one', () => {
  const lasting = [...fill(20, 'family'), ...fill(MAX_MEMORIES - 20, 'situation')];
  assert.deepEqual(sanitizeChanges({ add: [{ text: 'New', kind: 'family' }] }, lasting), { add: [], update: [], remove: [] });

  const prefs = fill(MAX_MEMORIES, 'preference');
  assert.deepEqual(sanitizeChanges({ add: [{ text: 'New', kind: 'task' }] }, prefs), { add: [], update: [], remove: [] });
});

test('a merge keeps one line, of the most important kind, and makes room', () => {
  const existing = [
    ...fill(MAX_MEMORIES - 3, 'family'),
    mem('a', 'Lives in Haifa', 'situation'),
    mem('b', 'Arrived recently in Haifa with wife and son', 'family'),
    mem('c', 'Partner: wife', 'family'),
  ];
  const c = sanitizeChanges(
    {
      merge: [{ ids: ['a', 'b', 'c'], text: 'Lives in Haifa with wife and son, arrived recently' }],
      add: [{ text: 'Maccabi member', kind: 'situation' }],
      remove: ['b'], // repeated by mistake: the surviving line must stay
    },
    existing,
  );
  assert.deepEqual(c.update, [{ id: 'b', text: 'Lives in Haifa with wife and son, arrived recently' }]);
  assert.deepEqual(c.remove, ['a', 'c']);
  assert.equal(c.add.length, 1);
});

test('a refused merge loses nothing', () => {
  const existing = [mem('a', 'Lives in Haifa'), mem('b', 'Has a son'), mem('t', 'Registering son for gan', 'task')];
  const nothing = { add: [], update: [], remove: [] };
  const merge = (ids: string[], text: string) => sanitizeChanges({ merge: [{ ids, text }], remove: ids }, existing);
  assert.deepEqual(merge(['a', 'b'], 'x'.repeat(201)), nothing); // too long: would be cut
  assert.deepEqual(merge(['a', 'b'], 'Son, ID 123456782'), nothing);
  assert.deepEqual(merge(['a', 'b'], ' '), nothing);
  assert.deepEqual(merge(['b', 't'], 'Son, registering for gan'), nothing); // a lasting fact would expire
  assert.deepEqual(merge(['a', 'a', 'zzz'], 'Lives in Haifa'), nothing);
});

test('only tasks expire, and only after a long silence', () => {
  const now = TASK_TTL_MS * 10;
  const old = now - TASK_TTL_MS - 1;
  const { current, expired } = splitExpired(
    [mem('f', 'Has a son', 'family', old), mem('s', 'Lives in Haifa', 'situation', old), mem('t1', 'Old', 'task', old), mem('t2', 'Recent', 'task', now - TASK_TTL_MS)],
    now,
  );
  assert.deepEqual(current.map((m) => m.id), ['f', 's', 't2']);
  assert.deepEqual(expired.map((m) => m.id), ['t1']);
});

test('the learning pass is told to clean up only when memory is nearly full', () => {
  assert.match(learnInput(fill(NEARLY_FULL, 'other'), 'hi', 'hello'), /nearly full/);
  assert.doesNotMatch(learnInput(fill(NEARLY_FULL - 1, 'other'), 'hi', 'hello'), /nearly full/);
});
