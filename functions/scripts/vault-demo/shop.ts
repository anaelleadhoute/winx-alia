/**
 * A made-up shop for the vault demo, with its own small website: search, cart, checkout with a card form.
 * The robot (robot.ts) uses it like a customer would. Prices in agorot (100 = 1 ₪). Nothing is sold or delivered.
 */
import * as http from 'http';
import { randomBytes } from 'crypto';
import { AddressInfo } from 'net';
import { TEST_CARDS } from './vault';

export const PRODUCTS = [
  { id: 'sun', name: 'Baby sunscreen SPF 50', price: 4990 },
  { id: 'cream', name: 'Moisturising cream', price: 3490 },
  { id: 'shampoo', name: 'Shampoo 500 ml', price: 1990 },
  { id: 'diapers', name: 'Diapers, pack of 40', price: 5490 },
  { id: 'toothpaste', name: 'Toothpaste', price: 1290 },
  { id: 'vitamin', name: 'Vitamin D drops', price: 3990 },
];
export const MAX_QUANTITY = 4;
export const shekels = (agorot: number) => `${(agorot / 100).toFixed(2)} ₪`;

const page = (title: string, body: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>
body{font-family:system-ui,Arial,sans-serif;max-width:560px;margin:32px auto;padding:0 16px;color:#222;background:#fff}
header{background:#7a3e9d;color:#fff;padding:14px 18px;border-radius:12px}input,button{font:inherit;padding:10px;border:1px solid #bbb;border-radius:8px}
button{background:#7a3e9d;color:#fff;border:0}li{margin:14px 0}label{display:block;margin:12px 0}</style></head>
<body><header><b>Demo Shop</b>, a fake shop for testing. Test cards only.</header><h1>${title}</h1>${body}</body></html>`;

/** Starts the shop's website, on this computer only. `priceOf` lets a test change a price. */
export async function startShop(priceOf = (p: (typeof PRODUCTS)[number]) => p.price): Promise<{ server: http.Server; url: string; paid: number[] }> {
  const carts = new Map<string, Map<string, number>>();
  const paid: number[] = [];

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://shop');
    const session = /cart=([\w-]+)/.exec(req.headers.cookie || '')?.[1] || randomBytes(16).toString('base64url');
    const cart = carts.get(session) || new Map<string, number>();
    carts.set(session, cart);
    let body = '';
    for await (const chunk of req) if (body.length < 2000) body += chunk;
    const form = new URLSearchParams(body);
    const send = (html: string) =>
      res
        .writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'set-cookie': `cart=${session}; HttpOnly; SameSite=Strict` })
        .end(html);
    const lines = PRODUCTS.filter((p) => cart.has(p.id)).map((p) => ({ p, quantity: cart.get(p.id)!, sum: priceOf(p) * cart.get(p.id)! }));
    const total = lines.reduce((n, l) => n + l.sum, 0);

    if (req.method === 'POST' && url.pathname === '/add') {
      const product = PRODUCTS.find((p) => p.id === form.get('id'));
      const quantity = Number(form.get('quantity'));
      if (product && Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY) cart.set(product.id, quantity);
      return res.writeHead(303, { location: '/checkout', 'set-cookie': `cart=${session}; HttpOnly; SameSite=Strict` }).end();
    }
    if (req.method === 'POST' && url.pathname === '/pay') {
      const number = (form.get('number') || '').replace(/\s/g, '');
      const ok = total > 0 && number in TEST_CARDS && number !== '4000000000000002' && /^\d{3}$/.test(form.get('cvv') || '');
      if (!ok) return send(page('Payment declined', '<p id="result" data-status="declined">Nothing was charged.</p>'));
      paid.push(total);
      cart.clear();
      return send(page('Thank you', `<p id="result" data-status="paid">Order paid: ${shekels(total)} (test, no real money).</p>`));
    }
    if (url.pathname === '/checkout') {
      return send(
        page(
          'Checkout',
          `<ul>${lines.map((l) => `<li>${l.quantity} × ${l.p.name}: ${shekels(l.sum)}</li>`).join('')}</ul>
<p><b>Total: <span id="total">${shekels(total)}</span></b></p>
<form method="post" action="/pay" autocomplete="off"><label>Card number <input name="number" type="password" autocomplete="off"></label>
<label>Expiry <input name="expiry" autocomplete="off"></label><label>Security code <input name="cvv" type="password" autocomplete="off"></label><button id="pay">Pay</button></form>`,
        ),
      );
    }
    const query = (url.searchParams.get('q') || '').toLowerCase();
    return send(
      page(
        'Products',
        `<form action="/"><input name="q" placeholder="Search"><button>Search</button></form><ul>${PRODUCTS.filter((p) => p.name.toLowerCase().includes(query))
          .map(
            (p) =>
              `<li><form method="post" action="/add" id="${p.id}">${p.name}, ${shekels(priceOf(p))} <input type="hidden" name="id" value="${p.id}"><input name="quantity" value="1" size="2"> <button>Add to cart</button></form></li>`,
          )
          .join('')}</ul>`,
      ),
    );
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, paid };
}
