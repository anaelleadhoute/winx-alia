/** Unit tests for the kids' shops and Super-Pharm prices (no network). Run from functions/:  npm run test:unit */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CallShop, cartLink, kidsShopTools, productLines, ShopToolState } from '../../src/shopping/kids-shops';
import { parseItems, searchItems } from '../../src/mcp/tools/superpharm/superpharm.tool';

const variant = (id: number, title = 'Default Title', available = true, currency = 'ILS') => ({
  id: `gid://shopify/ProductVariant/${id}`,
  title,
  price: { amount: 4990, currency },
  availability: { available },
});
const CART = 'https://shilav-prod.myshopify.com/cart/c/abc?key=xyz';
const cart = (quantity: number, url = CART) => ({
  currency: 'ILS',
  continue_url: url,
  line_items: [{ quantity, item: { title: 'Bottle' } }],
  totals: [{ type: 'subtotal', amount: 1 }, { type: 'total', amount: 4990 * quantity }],
});
const run = async (tool: string, args: object, call: CallShop) => {
  const state: ShopToolState = { links: [] };
  const out = await kidsShopTools(state, call).find((t) => t.name === tool)!.handler(args);
  return { out: (out.content[0] as any).text as string, links: state.links };
};

test('only products that can be bought now in shekels are listed, with their options', () => {
  const lines = productLines('motsesim', {
    products: [
      { title: 'Bottle\n330', variants: [variant(1, 'Blue'), variant(2, 'Pink'), variant(3, 'Red', false)] },
      { title: 'Dollars', variants: [variant(4, 'x', true, 'USD')] },
      { title: 'Sold out', variants: [variant(5, 'x', false)] },
    ],
  });
  assert.deepEqual(lines, ['Motsesim: Bottle 330: Blue, 49.90 ₪ [motsesim:1] / Pink, 49.90 ₪ [motsesim:2]']);
  assert.deepEqual(productLines('shilav', null), []);
});

test('a search asks every shop, keeps going if one fails, and respects the budget', async () => {
  const asked: any[] = [];
  const { out } = await run('kids_products', { query: 'בקבוק', max_price: 60 }, async (shop, _tool, args: any) => {
    asked.push([shop, args.catalog.filters.price.max]);
    if (shop === 'toysrus') throw new Error('down');
    return { products: [{ title: 'Bottle', variants: [variant(1)] }] };
  });
  assert.deepEqual(asked, [['shilav', 6000], ['toysrus', 6000], ['motsesim', 6000]]);
  assert.match(out, /\[shilav:1\][\s\S]*Toys"R"Us: no answer[\s\S]*\[motsesim:1\]/);
});

test('a cart gives the total and hands the link to the code, not to the model', async () => {
  const { out, links } = await run('kids_cart', { items: [{ id: 'shilav:1', quantity: 2 }] }, async () => ({ cart: cart(2) }));
  assert.match(out, /NOT ordered: 2 x Bottle.*99\.80 ₪ before delivery/);
  assert.doesNotMatch(out, /https|missing/);
  assert.deepEqual(links, [`🛒 Shilav: ${CART}`]);
  assert.match((await run('kids_cart', { items: [{ id: 'shilav:1', quantity: 3 }] }, async () => cart(1))).out, /missing/);
});

test('bad carts and links to other sites are refused', async () => {
  const never: CallShop = async () => assert.fail('the shop must not be called');
  for (const items of [
    [],
    [{ id: 'amazon:1', quantity: 1 }],
    [{ id: 'constructor:1', quantity: 1 }],
    [{ id: 'shilav:1', quantity: 0 }],
    [{ id: 'shilav:1', quantity: 11 }],
    [{ id: 'shilav:1', quantity: 1 }, { id: 'toysrus:2', quantity: 1 }],
  ]) {
    assert.match((await run('kids_cart', { items }, never)).out, /No cart/);
  }
  for (const url of ['https://evil.example/cart', 'http://www.shilav.co.il/cart', 'javascript:alert(1)', undefined]) assert.equal(cartLink('shilav', url), null);
  const bad = await run('kids_cart', { items: [{ id: 'shilav:1', quantity: 1 }] }, async () => cart(1, 'https://evil.example/cart'));
  assert.match(bad.out, /No cart/);
  assert.deepEqual(bad.links, []);
});

test('Super-Pharm: the price file is read and the best matches come first', () => {
  const item = (code: string, name: string, price: string, sale: string, details = '') =>
    `<Item><ItemCode>${code}</ItemCode><LastSaleDateTime>${sale}</LastSaleDateTime><ItemName>${name}</ItemName><ManufactureItemDescription>${details}</ManufactureItemDescription><ItemPrice>${price}</ItemPrice></Item>`;
  const items = parseItems(
    item('7290000000001', 'קרם הגנה   לתינוק', '49.90', '2026-12-01') +
      item('7290000000002', 'קרם הגנה לתינוק &quot;רך&quot;', '39.90', '2026-12-07') +
      item('7290000000003', 'קרם ידיים', '9.90', '2026-12-08') +
      item('7290000000004', 'קרם הגנה לתינוק', '0', '2026-12-08'),
  );
  assert.equal(items.length, 3);
  assert.deepEqual(searchItems(items, 'קרם הגנה לתינוק').map((i) => [i.name, i.price]), [['קרם הגנה לתינוק "רך"', 39.9], ['קרם הגנה לתינוק', 49.9]]);
  assert.deepEqual(searchItems(items, 'מקרר'), []);
  assert.deepEqual(searchItems(items, ' '), []);
});
