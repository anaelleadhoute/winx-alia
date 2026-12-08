/**
 * DEMO vault: never use it for real cards. It only accepts the public test numbers below and never keeps
 * the security code (CVV). With a file, the test card is still there next time; the file is NOT encrypted,
 * which is fine only because these numbers are public. For real cards, rent a certified vault (WA-52).
 *
 * The card number leaves the vault in one place only: `payWith`, towards the shop.
 */
import * as fs from 'fs';

export const TEST_CARDS: Record<string, string> = {
  '4242424242424242': 'Visa',
  '5555555555554444': 'Mastercard',
  '4000000000000002': 'Visa', // always declined by the demo shop
};

export interface CardDetails {
  number: string;
  expiry: string;
  cvv: string;
}

export class DemoVault {
  #cards = new Map<string, { number: string; expiry: string }>();

  constructor(private file?: string) {
    if (!file || !fs.existsSync(file)) return;
    for (const [userId, card] of Object.entries<any>(JSON.parse(fs.readFileSync(file, 'utf8')))) {
      this.save(userId, String(card?.number), String(card?.expiry)); // same checks as a new card
    }
  }

  #write() {
    if (this.file) fs.writeFileSync(this.file, JSON.stringify(Object.fromEntries(this.#cards)), { mode: 0o600 });
  }

  /** Returns why the card is refused, or null once it is saved. A refused card is not kept anywhere. */
  save(userId: string, number: string, expiry: string, now = new Date()): string | null {
    const digits = number.replace(/[\s-]/g, '');
    if (!Object.prototype.hasOwnProperty.call(TEST_CARDS, digits)) {
      return 'Refused: this demo only accepts test cards, such as 4242 4242 4242 4242. Never type a real card here.';
    }
    const m = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(expiry.trim());
    if (!m || new Date(2000 + Number(m[2]), Number(m[1]), 1) <= now) return 'Use a future date, written MM/YY (for example 12/34).';
    this.#cards.set(userId, { number: digits, expiry: `${m[1]}/${m[2]}` });
    this.#write();
    return null;
  }

  /** What Alia may know: "Visa ending 4242". */
  label(userId: string): string | null {
    const card = this.#cards.get(userId);
    return card ? `${TEST_CARDS[card.number]} ending ${card.number.slice(-4)}` : null;
  }

  remove(userId: string): boolean {
    const had = this.#cards.delete(userId);
    this.#write();
    return had;
  }

  async payWith<T>(userId: string, cvv: string, send: (card: CardDetails) => Promise<T>): Promise<T> {
    const card = this.#cards.get(userId);
    if (!card) throw new Error('no card in the vault');
    return send({ ...card, cvv });
  }
}
