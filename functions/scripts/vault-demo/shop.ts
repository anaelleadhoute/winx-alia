/** A made-up shop for the vault demo. Prices in agorot (100 = 1 ₪). Nothing is sold or delivered. */
import { CardDetails } from './vault';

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

/** The shop's checkout: what a real store would do with the card. */
export async function checkout(_total: number, card: CardDetails): Promise<'paid' | 'declined'> {
  return card.number === '4000000000000002' ? 'declined' : 'paid';
}
