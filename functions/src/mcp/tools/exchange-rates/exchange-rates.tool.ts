import axios from 'axios';
import { McpTool } from '../..';
import { Language } from '../../../models/User';

const BOI_RATES_URL = 'https://boi.org.il/PublicApi/GetExchangeRates';

interface BoiRate {
  key: string; // ISO code: USD, EUR, GBP...
  currentExchangeRate: number; // shekels per `unit` of the currency
  unit: number; // usually 1, 100 for JPY
  lastUpdate: string;
}

/**
 * Live official exchange rates from the Bank of Israel.
 * A genuine "connected" tool: it calls the BOI public API on each request.
 */
export class ExchangeRatesTool {
  language!: Language;

  constructor(language: Language) {
    this.language = language;
  }

  getTool(): McpTool {
    return {
      name: 'exchangeRates',
      description:
        'Official Bank of Israel exchange rates against the shekel (ILS), updated every business day. Use it to convert between shekels and foreign currencies and to give the current rate. Returns shekels per one unit of the currency.',
      inputSchema: {
        type: 'object',
        properties: {
          currency: {
            type: 'string',
            description:
              'ISO currency code, e.g. EUR, USD, GBP. Omit to return all available currencies.',
          },
        },
      },
      handler: async (args: { currency?: string }) => {
        try {
          const { data } = await axios.get<{ exchangeRates: BoiRate[] }>(
            BOI_RATES_URL,
            { timeout: 10000 },
          );

          let rates = data.exchangeRates || [];
          if (args.currency) {
            const code = args.currency.toUpperCase();
            rates = rates.filter((r) => r.key === code);
          }

          if (rates.length === 0) {
            return {
              content: [
                {
                  type: 'text' as const,
                  text: `No Bank of Israel rate found for "${args.currency}". Known codes include USD, EUR, GBP, JPY, CHF, CAD, AUD.`,
                },
              ],
            };
          }

          const text = rates
            .map((r) =>
              JSON.stringify({
                currency: r.key,
                ilsPerUnit: +(r.currentExchangeRate / r.unit).toFixed(4),
                unit: r.unit,
                lastUpdate: r.lastUpdate,
                source: 'Bank of Israel',
              }),
            )
            .join('\n');

          return { content: [{ type: 'text' as const, text }] };
        } catch (error: any) {
          return {
            content: [
              {
                type: 'text' as const,
                text: `Error fetching Bank of Israel rates: ${error.message}`,
              },
            ],
            isError: true,
          };
        }
      },
    };
  }
}
