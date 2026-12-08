/**
 * Saved cards at Stripe, in test mode only: without a test key payments are off, and a live key
 * is refused, so no real card can be saved by mistake. Stripe gets no name or phone number from us.
 */
import Stripe from 'stripe';
import { Language } from '../models/User';
import { CardProvider } from './payments';

const LOCALE: Record<Language, 'fr' | 'en' | 'ru'> = { [Language.FRENCH]: 'fr', [Language.US]: 'en', [Language.RUSSIAN]: 'ru' };

export const isTestKey = (key?: string) => /^(sk|rk)_test_/.test(key || '');

/** Where Stripe sends the browser afterwards: a page of the test bot, or of the terminal chat. */
const returnUrl = () =>
  process.env.CARD_RETURN_URL || `https://us-central1-${process.env.GCLOUD_PROJECT}.cloudfunctions.net/leanbot/card-done`;

let provider: CardProvider | null | undefined;

/** Null when payments are off. */
export function getCardProvider(): CardProvider | null {
  if (provider !== undefined) return provider;
  const key = process.env.STRIPE_SECRET_KEY;
  if (key && !isTestKey(key)) console.error('[payments] STRIPE_SECRET_KEY is not a test key: payments are off');
  return (provider = key && isTestKey(key) ? stripeProvider(new Stripe(key, { timeout: 10000, maxNetworkRetries: 1 })) : null);
}

function stripeProvider(stripe: Stripe): CardProvider {
  return {
    async createCustomer() {
      return (await stripe.customers.create({})).id;
    },

    async createCardLink(customer, language) {
      const session = await stripe.checkout.sessions.create({
        mode: 'setup',
        customer,
        allowed_payment_method_types: ['card'],
        // Link would also offer bank accounts, which we can't use.
        wallet_options: { link: { display: 'never' } },
        locale: LOCALE[language] || 'auto',
        success_url: returnUrl(),
        cancel_url: returnUrl(),
      });
      return { id: session.id, url: session.url! };
    },

    async readCardLink(id) {
      const session = await stripe.checkout.sessions.retrieve(id, { expand: ['setup_intent.payment_method'] });
      if (session.status !== 'complete') return { status: session.status === 'expired' ? 'expired' : 'open' };
      const intent = session.setup_intent as Stripe.SetupIntent;
      const method = intent.payment_method as Stripe.PaymentMethod;
      if (intent.status !== 'succeeded' || !method?.card) {
        console.error('[payments] card page completed without a usable card');
        return { status: 'expired' }; // keeps the previous card; the user can ask for a new page
      }
      const brand = method.card.brand;
      return { status: 'complete', card: { id: method.id, brand: brand[0].toUpperCase() + brand.slice(1), last4: method.card.last4 } };
    },

    async closeCardLink(id) {
      await stripe.checkout.sessions.expire(id);
    },

    async removeCard(id) {
      await stripe.paymentMethods.detach(id);
    },

    async deleteCustomer(id) {
      try {
        await stripe.customers.del(id);
      } catch (err: any) {
        if (err?.code !== 'resource_missing') throw err;
      }
    },
  };
}
