import axios from 'axios';
import * as zlib from 'zlib';
import { McpTool } from '../..';
import { Language } from '../../../models/User';

// Shufersal price-transparency portal (government-mandated public data, 2014 Food Act).
const PORTAL = 'https://prices.shufersal.co.il/FileObject/UpdateCategory';

// A representative Shufersal store per city -> the portal's store id.
const CITY_STORE: Record<string, { id: number; name: string }> = {
  'tel aviv': { id: 1, name: "Tel Aviv - Ben Yehuda" },
  'tel-aviv': { id: 1, name: "Tel Aviv - Ben Yehuda" },
  jerusalem: { id: 2, name: 'Jerusalem - Agron' },
  haifa: { id: 4, name: 'Haifa - Carmel' },
  netanya: { id: 9, name: 'Netanya - Weizmann' },
  rehovot: { id: 20, name: 'Rehovot - Herzl' },
  ashdod: { id: 24, name: 'Ashdod - HaNeviim' },
  raanana: { id: 27, name: 'Raanana - Ahuza' },
  'ramat gan': { id: 30, name: 'Ramat Gan - Krinitzi' },
  'kfar saba': { id: 36, name: 'Kfar Saba - Rothschild' },
  'beer sheva': { id: 40, name: 'Beer Sheva - Omer' },
};
const DEFAULT_STORE = CITY_STORE['tel aviv'];

function field(item: string, tag: string): string {
  const m = item.match(new RegExp(`<${tag}>(.*?)</${tag}>`));
  return m ? m[1].trim() : '';
}

// Cache each store's downloaded price file briefly, so repeated searches in one
// conversation don't re-download the (multi-second) file every time.
const fileCache = new Map<number, { xml: string; at: number }>();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

// Keep only meaningful search words: drop punctuation, sizes, and % tokens so an
// over-specific query like "קוטג' 5% 200 גרם" still matches a "קוטג'" product.
const STOP_WORDS = new Set(['גרם', 'גר', 'ג', 'מל', 'ליטר', 'ל', 'קג', 'יח']);
function keyWords(query: string): string[] {
  return query
    .replace(/["'.,%]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w && !/^\d+$/.test(w) && !STOP_WORDS.has(w));
}

/**
 * Live supermarket prices from Shufersal's public price-transparency portal.
 * Downloads the store's full price file on demand, unzips and searches it — no stored data.
 */
export class SupermarketTool {
  language!: Language;

  constructor(language: Language) {
    this.language = language;
  }

  getTool(): McpTool {
    return {
      name: 'supermarketPrices',
      description:
        "Live product prices at Shufersal supermarkets, from Israel's official price-transparency data. " +
        "Use a SHORT 1-2 word Hebrew product name only (e.g. חלב, קוטג', ביצים, לחם) — do NOT include brand, size, or percentage, and do not retry with longer queries. " +
        'Use it for "how much is X at the supermarket?". Returns the cheapest matching products at a store.',
      inputSchema: {
        type: 'object',
        properties: {
          product: {
            type: 'string',
            description: 'Product to search, preferably in Hebrew (e.g. חלב for milk).',
          },
          city: {
            type: 'string',
            description:
              'City of the Shufersal store, e.g. Netanya, Tel Aviv, Jerusalem, Haifa. Defaults to Tel Aviv.',
          },
        },
        required: ['product'],
      },
      handler: async (args: { product?: string; city?: string }) => {
        try {
          if (!args.product) {
            return {
              content: [{ type: 'text' as const, text: 'Please provide a product to search.' }],
            };
          }
          const key = (args.city || '').trim().toLowerCase();
          const store = CITY_STORE[key] || DEFAULT_STORE;

          // 1. Get the store's price file, from cache if fresh.
          let xml: string;
          const cached = fileCache.get(store.id);
          if (cached && Date.now() - cached.at < CACHE_TTL) {
            xml = cached.xml;
          } else {
            const listing = await axios.get<string>(`${PORTAL}?catID=2&storeId=${store.id}`, {
              timeout: 25000,
              responseType: 'text',
            });
            const urlMatch = listing.data.match(/https:\/\/pricesprodpublic[^"]+/);
            if (!urlMatch) {
              return {
                content: [
                  { type: 'text' as const, text: `No price file available right now for ${store.name}.` },
                ],
              };
            }
            const fileUrl = urlMatch[0].replace(/&amp;/g, '&');
            const gz = await axios.get<ArrayBuffer>(fileUrl, {
              timeout: 60000,
              responseType: 'arraybuffer',
            });
            xml = zlib.gunzipSync(Buffer.from(gz.data)).toString('utf-8');
            fileCache.set(store.id, { xml, at: Date.now() });
          }

          // 2. Search items by name, using word matching so over-specific queries still hit.
          const query = args.product.trim();
          const words = keyWords(query);
          const items = xml.match(/<Item>[\s\S]*?<\/Item>/g) || [];

          const scored = items
            .map((it) => {
              const name = field(it, 'ItemName');
              const hits = words.filter((w) => name.includes(w)).length;
              return { it, name, hits };
            })
            .filter((x) => (words.length ? x.hits > 0 : true));

          // Prefer items matching the most query words.
          const maxHits = scored.reduce((m, x) => Math.max(m, x.hits), 0);
          const matches = scored
            .filter((x) => x.hits === maxHits)
            .map((x) => ({
              name: x.name,
              price: parseFloat(field(x.it, 'ItemPrice')) || null,
              unitPrice: field(x.it, 'UnitOfMeasurePrice'),
              manufacturer: field(x.it, 'ManufacturerName'),
            }))
            .filter((x) => x.price !== null)
            .sort((a, b) => (a.price! - b.price!))
            .slice(0, 8);

          if (matches.length === 0) {
            return {
              content: [
                {
                  type: 'text' as const,
                  text: `No products matching "${query}" found at Shufersal ${store.name}. Try the Hebrew name of the product.`,
                },
              ],
            };
          }

          return {
            content: [
              {
                type: 'text' as const,
                text: JSON.stringify({
                  store: `Shufersal ${store.name}`,
                  query,
                  results: matches,
                  note: 'Prices in ILS, from the official price-transparency file (updated daily).',
                }),
              },
            ],
          };
        } catch (error: any) {
          return {
            content: [
              { type: 'text' as const, text: `Error fetching supermarket prices: ${error.message}` },
            ],
            isError: true,
          };
        }
      },
    };
  }
}
