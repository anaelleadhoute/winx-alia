/** Unit tests for saved cards, with a fake provider (no Stripe). Run from functions/:  npm run test:unit */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileStore } from '../../src/memory/file-store';
import { memoryTools } from '../../src/memory/tools';
import { Language } from '../../src/models/User';
import { CardProvider, deleteCard, NO_PAYMENT, paymentsPrompt, setMonthlyLimit, startCard, syncCard } from '../../src/payments/payments';
import { isTestKey } from '../../src/payments/stripe';
import { paymentTools, PaymentToolState } from '../../src/payments/tools';

const ID = 'whatsapp:+1';

function fake() {
  const calls: string[] = [];
  const links: Record<string, Awaited<ReturnType<CardProvider['readCardLink']>>> = {};
  let n = 0;
  const provider: CardProvider = {
    createCustomer: async () => (calls.push('customer'), 'cus_1'),
    createCardLink: async () => {
      const id = `link_${++n}`;
      links[id] = { status: 'open' };
      return { id, url: `https://pay.example/${id}` };
    },
    readCardLink: async (id) => links[id],
    closeCardLink: async (id) => void calls.push(`close ${id}`),
    removeCard: async (id) => void calls.push(`remove ${id}`),
    deleteCustomer: async (id) => void calls.push(`delete ${id}`),
  };
  const complete = (link: string, id: string, last4: string) => (links[link] = { status: 'complete', card: { id, brand: 'Visa', last4 } });
  return { provider, calls, links, complete, store: fileStore() };
}

test('a card is saved only once the page is completed, and is announced once', async () => {
  const { provider, complete, store } = fake();
  assert.equal(await startCard(store, ID, provider, Language.US), 'https://pay.example/link_1');
  assert.equal((await syncCard(store, ID, provider)).card, null);
  complete('link_1', 'pm_1', '4242');
  const saved = await syncCard(store, ID, provider);
  assert.equal(saved.justSaved, true);
  assert.match(paymentsPrompt(saved), /Visa ending 4242[\s\S]*just saved[\s\S]*which monthly limit/);
  assert.equal((await syncCard(store, ID, provider)).justSaved, false);
  assert.deepEqual((await store.getProfile(ID))?.payment, {
    customerId: 'cus_1',
    card: { id: 'pm_1', brand: 'Visa', last4: '4242' },
    pendingLink: null,
    monthlyLimit: null,
  });
});

test('a new card replaces the old one; an expired page keeps it', async () => {
  const { provider, calls, links, complete, store } = fake();
  await startCard(store, ID, provider, Language.US);
  complete('link_1', 'pm_1', '4242');
  await startCard(store, ID, provider, Language.US); // also picks up the first card
  links.link_2 = { status: 'expired' };
  assert.equal((await syncCard(store, ID, provider)).card?.id, 'pm_1');
  await startCard(store, ID, provider, Language.US);
  complete('link_3', 'pm_2', '1111');
  assert.equal((await syncCard(store, ID, provider)).card?.last4, '1111');
  assert.deepEqual(calls, ['customer', 'remove pm_1']);
});

test('asking again closes the page sent before', async () => {
  const { provider, calls, store } = fake();
  await startCard(store, ID, provider, Language.US);
  await startCard(store, ID, provider, Language.US);
  assert.deepEqual(calls, ['customer', 'close link_1']);
});

test('the monthly limit must be a sensible whole amount, and keeps the card', async () => {
  const { provider, complete, store } = fake();
  await startCard(store, ID, provider, Language.US);
  complete('link_1', 'pm_1', '4242');
  await syncCard(store, ID, provider);
  for (const bad of [0, -5, 10.5, 5001, NaN, '300', undefined]) assert.match((await setMonthlyLimit(store, ID, bad))!, /Not saved/);
  assert.equal(await setMonthlyLimit(store, ID, 300), null);
  const p = (await store.getProfile(ID))?.payment;
  assert.equal(p?.monthlyLimit, 300);
  assert.equal(p?.card?.id, 'pm_1');
});

test('deleting removes everything at the provider; if that fails, nothing is claimed', async () => {
  const { provider, calls, store } = fake();
  assert.equal(await deleteCard(store, ID, provider), false);
  await startCard(store, ID, provider, Language.US);
  await setMonthlyLimit(store, ID, 300);

  const broken = { ...provider, deleteCustomer: async () => Promise.reject(new Error('down')) };
  const tool = (p: CardProvider) => paymentTools(store, ID, Language.US, p, {}).find((t) => t.name === 'delete_card')!;
  assert.match(JSON.stringify(await tool(broken).handler({})), /did not work/);
  assert.equal((await store.getProfile(ID))?.payment?.customerId, 'cus_1');

  assert.match(JSON.stringify(await tool(provider).handler({})), /Deleted/);
  assert.deepEqual((await store.getProfile(ID))?.payment, NO_PAYMENT);
  assert.ok(calls.includes('delete cus_1'));
});

test('"forget everything" also deletes the card, or deletes nothing', async () => {
  const { provider, store } = fake();
  await startCard(store, ID, provider, Language.US);
  await store.applyMemoryChanges(ID, { add: [{ text: 'Lives in Haifa', kind: 'situation' }], update: [], remove: [] });
  const forget = (before: () => Promise<unknown>) =>
    memoryTools(store, ID, { forgot: false, clearedAll: false }, before).find((t) => t.name === 'forget_all_memories')!.handler({ confirmed: true });

  assert.match(JSON.stringify(await forget(() => Promise.reject(new Error('down')))), /Not deleted/);
  assert.equal((await store.listMemories(ID)).length, 1);
  await forget(() => deleteCard(store, ID, provider));
  assert.equal((await store.listMemories(ID)).length, 0);
  assert.deepEqual((await store.getProfile(ID))?.payment, NO_PAYMENT);
});

test('the link is handed to the code, not to the model', async () => {
  const { provider, store } = fake();
  const state: PaymentToolState = {};
  const out = await paymentTools(store, ID, Language.US, provider, state)[0].handler({});
  assert.equal(state.link, 'https://pay.example/link_1');
  assert.doesNotMatch(JSON.stringify(out), /pay\.example/);
});

test('only Stripe test keys are accepted', () => {
  assert.equal(isTestKey('sk_test_abc'), true);
  assert.equal(isTestKey('sk_live_abc'), false);
  assert.equal(isTestKey('pk_test_abc'), false);
  assert.equal(isTestKey(undefined), false);
});
