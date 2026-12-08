/** Unit tests for the vault demo (local pages, made-up shop). Run from functions/:  npm run test:unit */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as http from 'http';
import { VaultDemo } from '../vault-demo/demo';
import { DemoVault } from '../vault-demo/vault';

const ID = 'whatsapp:+1';

async function setup() {
  const notes: string[] = [];
  const demo = new VaultDemo((m) => notes.push(m));
  const server = await demo.start();
  const run = async (tool: string, args = {}, user = ID) => {
    const extra = demo.forUser(user);
    const out = JSON.stringify(await extra.tools.find((t) => t.name === tool)!.handler(args));
    return { out, url: (extra.footer!() || '').replace('🔒 ', '') };
  };
  const post = (url: string, body: Record<string, string>) => fetch(url, { method: 'POST', body: new URLSearchParams(body) });
  const order = () => run('demo_order', { items: [{ id: 'sun', quantity: 2 }] });
  return { demo, notes, run, post, order, close: () => (server.closeAllConnections(), server.close()) };
}

test('the vault refuses anything but test cards, and does not keep or repeat it', async () => {
  const vault = new DemoVault();
  for (const n of ['4539578763621486', '4242', '', 'toString']) assert.match(vault.save(ID, n, '12/34')!, /Refused/);
  assert.match(vault.save(ID, '4242424242424242', '01/20')!, /future/);
  assert.equal(vault.label(ID), null);
  assert.equal(vault.save(ID, '4242 4242 4242 4242', '12/34'), null);
  assert.equal(vault.label(ID), 'Visa ending 4242');
  assert.doesNotMatch(JSON.stringify(vault), /4242424242/);

  const t = await setup();
  try {
    const { url } = await t.run('demo_save_card');
    const res = await t.post(url, { number: '4539578763621486', expiry: '12/34' });
    assert.equal(res.status, 400);
    assert.doesNotMatch(await res.text(), /4539/);
    assert.deepEqual(t.notes, []);
  } finally {
    t.close();
  }
});

test('an order is paid only from the approval page, once, and Alia never sees the card number', async () => {
  const t = await setup();
  try {
    assert.match((await t.order()).out, /No card saved/);
    await t.post((await t.run('demo_save_card')).url, { number: '4242424242424242', expiry: '12/34' });
    const { out, url } = await t.order();
    assert.match(out, /NOT paid.*99\.80/);
    assert.doesNotMatch(out, /127\.0\.0\.1/);
    assert.match(t.demo.forUser(ID).instructions, /WAITING FOR APPROVAL/);

    assert.equal((await t.post(url, { action: 'pay', cvv: 'x' })).status, 400);
    const both = await Promise.all([t.post(url, { action: 'pay', cvv: '123' }), t.post(url, { action: 'pay', cvv: '123' })]);
    assert.equal(both.filter((r) => r.status === 200).length, 1);
    assert.equal(t.notes.filter((n) => /paid: 99\.80/.test(n)).length, 1);
    const seen = t.demo.forUser(ID).instructions;
    assert.match(seen, /Visa ending 4242[\s\S]*99\.80 ₪, PAID/);
    assert.doesNotMatch(seen + t.notes, /4242424242/);

    // Asking again for what was just paid must be deliberate.
    const repeat = await t.order();
    assert.match(repeat.out, /ALREADY PAID/);
    assert.equal(repeat.url, '');
    assert.match((await t.run('demo_order', { items: [{ id: 'sun', quantity: 2 }], again: true })).out, /NOT paid/);
  } finally {
    t.close();
  }
});

test('cancel, declined card, replaced order, bad quantity and other users', async () => {
  const t = await setup();
  try {
    await t.post((await t.run('demo_save_card')).url, { number: '4000000000000002', expiry: '12/34' });
    const first = await t.order();
    const second = await t.order();
    assert.equal((await t.post(first.url, { action: 'pay', cvv: '123' })).status, 404); // replaced
    await t.post(second.url, { action: 'pay', cvv: '123' });
    assert.match(t.notes.at(-1)!, /declined, nothing was paid/);
    await t.post((await t.order()).url, { action: 'cancel' });
    assert.match(t.notes.at(-1)!, /cancelled/);

    for (const items of [[], [{ id: 'sun', quantity: 99 }], [{ id: 'sun', quantity: -1 }], [{ id: 'car', quantity: 1 }]]) {
      assert.match((await t.run('demo_order', { items })).out, /Not prepared/);
    }
    assert.match((await t.run('demo_order', { items: [{ id: 'sun', quantity: 1 }] }, 'whatsapp:+2')).out, /No card saved/);
    assert.match(t.demo.forUser('whatsapp:+2').instructions, /card: none[\s\S]*conversation\): none/);
  } finally {
    t.close();
  }
});

test('pages need their secret address and this computer’s own host name', async () => {
  const t = await setup();
  try {
    const url = new URL((await t.run('demo_save_card')).url);
    assert.equal((await fetch(url.origin + '/guess')).status, 404);
    assert.equal((await fetch(url)).status, 200);
    const status = await new Promise((resolve) =>
      http.get({ host: '127.0.0.1', port: url.port, path: url.pathname, headers: { host: 'evil.example' } }, (r) => (r.resume(), resolve(r.statusCode))),
    );
    assert.equal(status, 404);
  } finally {
    t.close();
  }
});
