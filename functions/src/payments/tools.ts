/** The tools Alia uses for the saved card. Built per user, like the memory and skill tools. */
import { McpTool } from '../mcp';
import { Language } from '../models/User';
import { UserStore } from '../memory/store';
import { CardProvider, deleteCard, MAX_MONTHLY_LIMIT, setMonthlyLimit, startCard } from './payments';

/** The card page to add under the reply: the address is long, so the model never has to copy it. */
export interface PaymentToolState {
  link?: string;
}

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });

export function paymentTools(
  store: UserStore,
  userId: string,
  language: Language,
  provider: CardProvider,
  state: PaymentToolState,
): McpTool[] {
  const attempt = async (what: string, run: () => Promise<string>) => {
    try {
      return text(await run());
    } catch (err: any) {
      console.error(`[payments] ${what} failed:`, err?.message || err);
      return text('This did not work, nothing was changed. Tell the user to try again in a few minutes.');
    }
  };

  return [
    {
      name: 'save_card',
      description: 'Create a secure page where the user saves or changes their payment card. Use it only when they ask for it.',
      inputSchema: { type: 'object', properties: {} },
      handler: () =>
        attempt('save_card', async () => {
          state.link = await startCard(store, userId, provider, language);
          return (
            'The secure page is ready. Its link is added under your message automatically: do not write any link yourself. ' +
            'Tell the user, in 2 or 3 short sentences: this is a test, so they must not use a real card but the test card ' +
            '4242 4242 4242 4242 with any future date and any 3 digits; they type it on that page, never in the chat; and they write to you once it is done.'
          );
        }),
    },
    {
      name: 'set_monthly_limit',
      description: 'Save the most the user allows per month with their saved card, in shekels. Only with an amount the user just chose.',
      inputSchema: {
        type: 'object',
        properties: { amount: { type: 'integer', description: `Whole shekels, from 1 to ${MAX_MONTHLY_LIMIT}` } },
        required: ['amount'],
      },
      handler: (args: { amount?: number }) =>
        attempt('set_monthly_limit', async () => (await setMonthlyLimit(store, userId, args?.amount)) ?? `Saved: ${args.amount} ₪ per month.`),
    },
    {
      name: 'delete_card',
      description: "Delete the user's saved payment card and monthly limit, when they ask for it.",
      inputSchema: { type: 'object', properties: {} },
      handler: () =>
        attempt('delete_card', async () => {
          const had = await deleteCard(store, userId, provider);
          state.link = undefined;
          return had ? 'Deleted: the saved card and the monthly limit are gone.' : 'There was no saved card.';
        }),
    },
  ];
}
