/**
 * Vault demo, "like Instinct": the user saves a card on a page, Alia prepares an order in a made-up shop,
 * the user approves it on a page, and a robot buys it on the shop's website with the card from the vault. Alia never sees the card, and
 * no tool can pay: only the approval page can.
 *
 * Terminal chat only (npm run chat:demo). It lives in scripts/, so it is never deployed.
 */
import * as http from 'http';
import { randomBytes } from 'crypto';
import { AddressInfo } from 'net';
import { McpTool } from '../../src/mcp';
import { TurnExtra } from '../../src/chat/turn';
import { CardDetails, DemoVault } from './vault';
import { MAX_QUANTITY, PRODUCTS, shekels } from './shop';
import { Outcome } from './robot';

const PAGE_TTL_MS = 15 * 60 * 1000;

export interface Order {
  id: number;
  userId: string;
  lines: { id: string; name: string; quantity: number; price: number }[];
  total: number;
  status: 'waiting for approval' | 'paying' | 'cancelled' | 'unknown, check with the shop' | Outcome;
}

type Page = { userId: string; expiresAt: number; order?: Order };

const describe = (o: Pick<Order, 'lines'>) => o.lines.map((l) => `${l.quantity} x ${l.name}`).join(', ');
const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const html = (title: string, body: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${escape(title)}</title><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{font-family:system-ui,Arial,sans-serif;max-width:420px;margin:8vh auto;padding:0 16px;line-height:1.5;color:#222;background:#fff}
input,button{font:inherit;width:100%;box-sizing:border-box;padding:12px;margin:6px 0 14px;border:1px solid #bbb;border-radius:10px}
button{background:#1f5f4a;color:#fff;border:0;cursor:pointer}button.plain{background:#eee;color:#222}
.test{background:#fff3cd;padding:10px 12px;border-radius:10px}.error{color:#a40000}</style></head>
<body><p class="test"><b>TEST ONLY.</b> Never type a real card. Use 4242 4242 4242 4242.</p><h1>${escape(title)}</h1>${body}</body></html>`;

const error = (message?: string) => (message ? `<p class="error">${escape(message)}</p>` : '');

const cardForm = (message?: string) =>
  html(
    'Save a test card',
    `${error(message)}<form method="post" autocomplete="off">
<label>Card number<input name="number" inputmode="numeric" autocomplete="off" placeholder="4242 4242 4242 4242" required></label>
<label>Expiry (MM/YY)<input name="expiry" autocomplete="off" placeholder="12/34" required></label>
<button>Save to vault</button></form>`,
  );

const approvalForm = (order: Order, card: string, message?: string) =>
  html(
    'Approve this order',
    `${error(message)}<ul>${order.lines.map((l) => `<li>${l.quantity} × ${escape(l.name)}: ${shekels(l.price * l.quantity)}</li>`).join('')}</ul>
<p><b>Total: ${shekels(order.total)}</b><br>${escape(card)}</p>
<form method="post" autocomplete="off"><label>Security code (any 3 digits, not kept)<input name="cvv" inputmode="numeric" autocomplete="off" placeholder="123"></label>
<button name="action" value="pay">Pay ${shekels(order.total)}</button><button class="plain" name="action" value="cancel">Cancel</button></form>`,
  );

export class VaultDemo {
  private orders: Order[] = [];
  private pages = new Map<string, Page>();
  private origin = '';

  /** `notify` tells the user, in the chat, what happened. `buy` places an approved order (the robot). */
  constructor(
    private notify: (message: string) => void,
    private buy: (order: Order, card: CardDetails) => Promise<Outcome>,
    readonly vault = new DemoVault(),
  ) {}

  /** Serves the pages on this computer only. */
  async start(): Promise<http.Server> {
    const server = http.createServer((req, res) => {
      this.handle(req, res).catch(() => res.writeHead(500).end('Something went wrong.'));
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    this.origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    return server;
  }

  private open(page: Omit<Page, 'expiresAt'>): string {
    for (const [token, p] of this.pages) if (p.userId === page.userId) this.pages.delete(token);
    const token = randomBytes(24).toString('base64url');
    this.pages.set(token, { ...page, expiresAt: Date.now() + PAGE_TTL_MS });
    return `${this.origin}/${token}`;
  }

  private async handle(req: http.IncomingMessage, res: http.ServerResponse) {
    const send = (status: number, body: string) =>
      res
        .writeHead(status, {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
          'referrer-policy': 'no-referrer',
          'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
        })
        .end(body);
    const token = (req.url || '').slice(1);
    const page = this.pages.get(token);
    const ownHost = `http://${req.headers.host}` === this.origin;
    if (!ownHost || !page || page.expiresAt < Date.now()) {
      return send(404, html('This page is closed', '<p>Go back to the chat and ask Alia for a new one.</p>'));
    }
    const { userId, order } = page;

    const show = (message?: string) =>
      send(message ? 400 : 200, order ? approvalForm(order, this.vault.label(userId) || 'No card', message) : cardForm(message));
    if (req.method !== 'POST') return show();

    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 2000) return send(413, html('Too long', ''));
    }
    const form = new URLSearchParams(body);
    const done = (title: string, message: string) => {
      this.pages.delete(token);
      this.notify(message);
      send(200, html(title, '<p>You can go back to the chat.</p>'));
    };

    if (!order) {
      const refused = this.vault.save(userId, form.get('number') || '', form.get('expiry') || '');
      return refused ? show(refused) : done('Card saved', `Test card saved: ${this.vault.label(userId)}.`);
    }

    if (order.status !== 'waiting for approval') return send(409, html('This order is closed', ''));
    if (form.get('action') === 'cancel') {
      order.status = 'cancelled';
      return done('Order cancelled', `Order ${order.id} cancelled.`);
    }
    if (form.get('action') !== 'pay') return show('Choose Pay or Cancel.');
    const cvv = form.get('cvv') || '';
    if (!/^\d{3}$/.test(cvv)) return show('Type 3 digits.');
    if (!this.vault.label(userId)) return show('There is no card in the vault any more.');
    order.status = 'paying'; // before anything slow, so a double click can't pay twice
    this.notify(`Approved. The robot is buying order ${order.id} in the demo shop…`);
    try {
      order.status = await this.vault.payWith(userId, cvv, (card) => this.buy(order, card));
    } catch {
      order.status = 'unknown, check with the shop';
    }
    switch (order.status) {
      case 'paid':
        return done('Paid (test)', `Order ${order.id} paid: ${shekels(order.total)} (test, no real money).`);
      case 'declined':
        return done('Card declined', `Order ${order.id}: the card was declined, nothing was paid.`);
      case 'price changed':
        return done('Price changed', `Order ${order.id}: the shop's price changed, so the robot stopped before paying.`);
      case 'failed':
        return done('Not ordered', `Order ${order.id}: the robot could not finish, nothing was paid.`);
      default:
        return done('Result unknown', `Order ${order.id}: the robot clicked Pay but got no answer. Check with the shop before trying again.`);
    }
  }

  /** What the terminal chat adds to each message of this user. */
  forUser(userId: string): TurnExtra {
    let link: string | undefined;
    const mine = this.orders.filter((o) => o.userId === userId).slice(-3);
    const linkNote = 'Its link is added under your message automatically: do not write any link yourself.';

    const tools: McpTool[] = [
      {
        name: 'demo_save_card',
        description: 'Open the page where the user saves or changes their test card.',
        inputSchema: { type: 'object', properties: {} },
        handler: async () => {
          link = this.open({ userId });
          return text(`The page is ready. ${linkNote} Tell the user to use the test card 4242 4242 4242 4242, never a real card, and only on that page.`);
        },
      },
      {
        name: 'demo_delete_card',
        description: 'Delete the saved test card, when the user asks.',
        inputSchema: { type: 'object', properties: {} },
        handler: async () => text(this.vault.remove(userId) ? 'Deleted.' : 'There was no saved card.'),
      },
      {
        name: 'demo_order',
        description:
          'Prepare an order in the demo shop, once the user has chosen the products. It does not pay: the user approves and pays on a page.',
        inputSchema: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: { id: { type: 'string', enum: PRODUCTS.map((p) => p.id) }, quantity: { type: 'integer' } },
                required: ['id', 'quantity'],
              },
            },
            again: { type: 'boolean', description: 'true only if the user clearly asked to buy the same thing a second time' },
          },
          required: ['items'],
        },
        handler: async (args: { items?: { id?: string; quantity?: number }[]; again?: boolean }) => {
          if (!this.vault.label(userId)) return text('No card saved yet. Offer to save the test card first (demo_save_card).');
          const items = Array.isArray(args?.items) ? args.items : [];
          const lines: Order['lines'] = [];
          for (const item of items) {
            const product = PRODUCTS.find((p) => p.id === item?.id);
            const quantity = Number(item?.quantity);
            if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
              return text(`Not prepared: use products from the list, 1 to ${MAX_QUANTITY} of each.`);
            }
            lines.push({ id: product.id, name: product.name, price: product.price, quantity });
          }
          if (!lines.length || lines.length > PRODUCTS.length) return text('Not prepared: choose at least one product, each one once.');
          const last = this.orders.filter((o) => o.userId === userId && o.status === 'paid').pop();
          if (last && args.again !== true && describe(last) === describe({ lines })) {
            return text(
              `Not prepared: order ${last.id} (${describe(last)}, ${shekels(last.total)}) is the same and is ALREADY PAID. ` +
                'Tell the user it is paid. Only if they clearly want to buy it a second time, call again with again=true.',
            );
          }
          for (const o of this.orders) if (o.userId === userId && o.status === 'waiting for approval') o.status = 'cancelled';
          const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
          const order: Order = { id: this.orders.length + 1, userId, lines, total, status: 'waiting for approval' };
          this.orders.push(order);
          link = this.open({ userId, order });
          return text(
            `Order ${order.id} is ready, NOT paid: ${describe(order)}. Total ${shekels(total)}. ` +
              `Tell the user the items and the total, and that they approve on the page, then a robot places the order in a Chrome window. ${linkNote}`,
          );
        },
      },
    ];

    return {
      tools,
      skipLearning: true, // nothing fake in her long-term memory
      footer: () => link && `🔒 ${link}`,
      instructions: `PURCHASE DEMO (this replaces "you can't pay" above, for the demo shop only). Everything is fake: no real money, nothing is delivered.
Demo shop: ${PRODUCTS.map((p) => `${p.id} = ${p.name}, ${shekels(p.price)}`).join('; ')}.
Saved test card: ${this.vault.label(userId) || 'none'}.
Latest orders, up to date now (trust this over the conversation): ${mine.map((o) => `order ${o.id}: ${describe(o)}, ${shekels(o.total)}, ${o.status.toUpperCase()}`).join('; ') || 'none'}.
- When the user wants to buy something, use only this shop and its tools. If it isn't in the list, say what the demo shop has.
- If the user asks whether an order is paid, or says they paid, answer from that list. Do not prepare an order.
- You never pay: the user does, on the page. Say an order is paid only if the list above says so.
- Never ask for card details or a security code in the chat. If the user types a card number, tell them to delete the message.`,
    };
  }
}
