/** Unit tests for reminders: Israel time, the rules, the tools and delivery (no network). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDue, israelTimeToMs, MAX_ATTEMPTS, MAX_PENDING, refusal, reminderMessage, remindersPrompt, WINDOW_MS } from '../../src/reminders/reminders';
import { reminderTools } from '../../src/reminders/tools';
import { deliverDue, Delivery } from '../../src/reminders/deliver';
import { fileStore } from '../../src/memory/file-store';
import { Language } from '../../src/models/User';

const NOW = Date.UTC(2026, 11, 1, 10, 0); // 1 Dec 2026, 12:00 in Israel
const said = (r: { content: unknown[] }) => (r.content[0] as { text: string }).text;

async function storeWith(...ids: string[]) {
  const store = fileStore();
  for (const id of ids) {
    await store.setProfile(id, { phone: id, language: Language.FRENCH, createdAt: 0, lastUserMessageAt: NOW, history: [] });
  }
  return store;
}

test('Israel time: winter is UTC+2, summer UTC+3, bad dates are refused', () => {
  assert.equal(israelTimeToMs('2026-12-10T09:00'), Date.UTC(2026, 11, 10, 7, 0));
  assert.equal(israelTimeToMs('2026-07-10T09:00'), Date.UTC(2026, 6, 10, 6, 0));
  assert.equal(israelTimeToMs('2026-12-10 21:30'), Date.UTC(2026, 11, 10, 19, 30));
  assert.equal(israelTimeToMs('2027-02-30T09:00'), undefined);
  assert.equal(israelTimeToMs('tomorrow morning'), undefined);
  assert.equal(israelTimeToMs('2026-12-10T25:00'), undefined);
  assert.equal(formatDue(Date.UTC(2026, 11, 10, 7, 0), Language.FRENCH), 'jeudi 10 décembre à 09:00');
});

test('what can be saved', () => {
  const due = NOW + 3600_000;
  assert.equal(refusal('Payer l’arnona', due, 0, NOW), undefined);
  assert.match(refusal('  ', due, 0, NOW)!, /needs a text/);
  assert.match(refusal('Payer avec la carte 4580 1234 5678 9012', due, 0, NOW)!, /card or account number/);
  assert.match(refusal('x', undefined, 0, NOW)!, /YYYY-MM-DDTHH:MM/);
  assert.match(refusal('x', NOW - 1000, 0, NOW)!, /already past/);
  assert.match(refusal('x', NOW + 400 * 24 * 3600_000, 0, NOW)!, /one year/);
  assert.match(refusal('x', due, MAX_PENDING, NOW)!, /already has/);
});

test('texts', () => {
  assert.equal(reminderMessage('Payer l’arnona', Language.FRENCH), '⏰ Rappel : Payer l’arnona');
  assert.equal(reminderMessage('Pay the arnona', Language.US), '⏰ Reminder: Pay the arnona');
  const r = { id: 'r1', userId: 'u', text: 'Payer l’arnona', dueAt: Date.UTC(2026, 11, 10, 7, 0), createdAt: NOW };
  assert.match(remindersPrompt([r]), /- \[r1\] Thursday 10 December at 09:00: Payer l’arnona/);
  assert.match(remindersPrompt([]), /\(none\)/);
});

test('the tools save and cancel for one user only', async () => {
  const store = await storeWith('u1', 'u2');
  const [set, cancel] = reminderTools(store, 'u1', Language.FRENCH);
  const when = new Date(Date.now() + 2 * 24 * 3600_000).toISOString().slice(0, 10) + 'T09:00';
  assert.match(said(await set.handler({ text: 'Payer  l’arnona\n de Netanya', when })), /^Saved \[r\d+\]: "Payer l’arnona de Netanya" on .* à 09:00/);
  assert.match(said(await set.handler({ text: 'x', when: '2020-01-01T09:00' })), /already past/);
  const mine = await store.listReminders('u1');
  assert.equal(mine.length, 1);
  assert.equal((await store.listReminders('u2')).length, 0);
  // Another user can't cancel it.
  const [, cancelOther] = reminderTools(store, 'u2', Language.FRENCH);
  assert.match(said(await cancelOther.handler({ id: mine[0].id })), /nothing was cancelled/);
  assert.equal(said(await cancel.handler({ id: mine[0].id })), 'Cancelled.');
  assert.equal((await store.listReminders('u1')).length, 0);
});

test('delivery: due ones are sent once, in the user’s language, and kept in the conversation', async () => {
  const store = await storeWith('u1');
  await store.addReminder('u1', { text: 'Payer l’arnona', dueAt: NOW - 1000 });
  await store.addReminder('u1', { text: 'Plus tard', dueAt: NOW + 3600_000 });
  const sent: Delivery[] = [];
  const send = async (d: Delivery) => void sent.push(d);
  assert.deepEqual(await deliverDue(store, send, { now: NOW }), { sent: 1, failed: 0, dropped: 0, waiting: 0 });
  assert.equal(sent[0].message, '⏰ Rappel : Payer l’arnona');
  assert.equal(sent[0].insideWindow, true);
  assert.deepEqual(await deliverDue(store, send, { now: NOW }), { sent: 0, failed: 0, dropped: 0, waiting: 0 });
  assert.equal((await store.listReminders('u1')).length, 1);
  assert.equal((await store.getProfile('u1'))!.history.at(-1)!.content, '⏰ Rappel : Payer l’arnona');
});

test('delivery: outside the 24-hour window it waits until the user writes, unless a template exists', async () => {
  const store = await storeWith('u1');
  await store.setProfile('u1', { lastUserMessageAt: NOW - WINDOW_MS - 1 });
  await store.addReminder('u1', { text: 'x', dueAt: NOW - 1000 });
  const sent: Delivery[] = [];
  const send = async (d: Delivery) => void sent.push(d);
  assert.deepEqual(await deliverDue(store, send, { now: NOW }), { sent: 0, failed: 0, dropped: 0, waiting: 1 });
  assert.equal((await store.listReminders('u1')).length, 1);
  // The user writes again → it goes out.
  await store.setProfile('u1', { lastUserMessageAt: NOW });
  assert.equal((await deliverDue(store, send, { now: NOW })).sent, 1);
  // With a template it is sent even outside the window, flagged as such.
  await store.setProfile('u1', { lastUserMessageAt: NOW - WINDOW_MS - 1 });
  await store.addReminder('u1', { text: 'y', dueAt: NOW - 1000 });
  assert.equal((await deliverDue(store, send, { now: NOW, outsideWindow: true })).sent, 1);
  assert.equal(sent[1].insideWindow, false);
});

test('delivery: a failed send is retried, then dropped', async () => {
  const store = await storeWith('u1');
  await store.addReminder('u1', { text: 'x', dueAt: NOW - 1000 });
  const fail = async () => {
    throw new Error('network');
  };
  const realError = console.error;
  console.error = () => undefined;
  try {
    for (let i = 1; i < MAX_ATTEMPTS; i++) {
      assert.deepEqual(await deliverDue(store, fail, { now: NOW }), { sent: 0, failed: 1, dropped: 0, waiting: 0 });
      assert.equal((await store.listReminders('u1'))[0].attempts, i);
    }
    assert.deepEqual(await deliverDue(store, fail, { now: NOW }), { sent: 0, failed: 0, dropped: 1, waiting: 0 });
  } finally {
    console.error = realError;
  }
  assert.equal((await store.listReminders('u1')).length, 0);
});

test('"forget everything" also removes the reminders, for that user only', async () => {
  const store = await storeWith('u1', 'u2');
  await store.addReminder('u1', { text: 'a', dueAt: NOW + 1000 });
  await store.addReminder('u2', { text: 'b', dueAt: NOW + 1000 });
  await store.deleteAllMemories('u1');
  assert.equal((await store.listReminders('u1')).length, 0);
  assert.equal((await store.listReminders('u2')).length, 1);
});
