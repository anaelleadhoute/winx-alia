/**
 * Unit tests for the pure memory logic (no Firestore, no OpenAI).
 * Run from functions/:  npm run test:unit
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSensitive, Memory, MAX_MEMORIES, memoryPrompt, sanitizeChanges } from '../../src/memory/memory';
import { learnInput } from '../../src/memory/learn';

const mem = (id: string, text: string): Memory => ({ id, text, kind: 'family', createdAt: 1, updatedAt: 1 });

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
