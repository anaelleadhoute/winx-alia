/**
 * Super-Pharm prices, from the price file every Israeli chain must publish (price-transparency rules).
 * The file of branch "אתר סחר" holds the online shop's prices. Super-Pharm's terms forbid programs that
 * copy its website, so we never read the site itself: the user opens the product link and orders there.
 */
import axios from 'axios';
import * as zlib from 'zlib';
import { McpTool } from '../..';
import { Language } from '../../../models/User';

const PORTAL = 'https://prices.super-pharm.co.il';
const ONLINE_SHOP = 'סופר-פארם אתר סחר';
const CACHE_TTL = 6 * 60 * 60 * 1000; // the file changes once a day

export interface Item {
  code: string;
  name: string;
  price: number;
  lastSale: string;
}

const decode = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, '&');
const field = (item: string, tag: string) => decode(new RegExp(`<${tag}>([^<]*)</${tag}>`).exec(item)?.[1] || '').replace(/\s+/g, ' ').trim();

export function parseItems(xml: string): Item[] {
  return (xml.match(/<Item>[\s\S]*?<\/Item>/g) || [])
    .map((i) => {
      const [name, details] = [field(i, 'ItemName'), field(i, 'ManufactureItemDescription')];
      return {
        code: field(i, 'ItemCode'),
        name: details && details !== name ? `${name} (${details})` : name,
        price: Number(field(i, 'ItemPrice')),
        lastSale: field(i, 'LastSaleDateTime'),
      };
    })
    .filter((i) => /^\d{5,14}$/.test(i.code) && i.name && i.price > 0);
}

/** Products containing the most words of the query, those sold most recently first. */
export function searchItems(items: Item[], query: string, limit = 10): Item[] {
  const words = query.replace(/["'.,%()]/g, ' ').split(/\s+/).filter((w) => w.length > 1).map((w) => w.toLowerCase());
  if (!words.length) return [];
  const scored = items.map((item) => ({ item, hits: words.filter((w) => item.name.toLowerCase().includes(w)).length }));
  const best = scored.reduce((m, s) => Math.max(m, s.hits), 0);
  return scored
    .filter((s) => best > 0 && s.hits === best)
    .map((s) => s.item)
    .sort((a, b) => b.lastSale.localeCompare(a.lastSale))
    .slice(0, limit);
}

let cache: { items: Item[]; at: number } | undefined;

async function onlineShopItems(): Promise<Item[]> {
  if (cache && Date.now() - cache.at < CACHE_TTL) return cache.items;
  const listing = await axios.get<string>(PORTAL, {
    params: { 'Category-equals': 'PriceFull', 'BranchName-equals': ONLINE_SHOP },
    timeout: 15000,
    responseType: 'text',
  });
  const path = /\/Download\/PriceFull[^"]+/.exec(listing.data)?.[0].replace(/&amp;/g, '&');
  if (!path) throw new Error('no price file listed');
  const cookie = (listing.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const file = await axios.get<ArrayBuffer>(PORTAL + path, {
    timeout: 30000,
    responseType: 'arraybuffer',
    headers: cookie ? { Cookie: cookie } : {},
  });
  const items = parseItems(zlib.gunzipSync(Buffer.from(file.data)).toString('utf-8'));
  if (!items.length) throw new Error('empty price file');
  cache = { items, at: Date.now() };
  return items;
}

export class SuperPharmTool {
  constructor(public language: Language) {}

  getTool(): McpTool {
    return {
      name: 'superPharmPrices',
      description:
        "Prices at Super-Pharm's online shop (cosmetics, hygiene, baby care, diapers, formula, vitamins), from its official price file, with a link to each product. " +
        'Search with 1 to 3 Hebrew words, e.g. קרם הגנה לתינוק. It cannot order: the user orders on the Super-Pharm site.',
      inputSchema: {
        type: 'object',
        properties: { product: { type: 'string', description: 'Product in Hebrew, with the brand only if the user named one' } },
        required: ['product'],
      },
      handler: async (args: { product?: string }) => {
        try {
          const found = searchItems(await onlineShopItems(), String(args?.product || ''));
          if (!found.length) return { content: [{ type: 'text' as const, text: 'Nothing found. Try a shorter or different Hebrew word.' }] };
          const results = found.map((i) => ({ name: i.name, price: `${i.price.toFixed(2)} ₪`, link: `https://shop.super-pharm.co.il/search?q=${i.code}` }));
          const note =
            'Regular online prices, updated daily, before promotions; stock is not known. Show the 2 that fit best, translated, with price and link copied exactly. For a medicine, tell the user to ask the pharmacist.';
          return { content: [{ type: 'text' as const, text: JSON.stringify({ results, note }) }] };
        } catch (err: any) {
          console.error('[superpharm] price file failed:', err?.message || err);
          return { content: [{ type: 'text' as const, text: 'Super-Pharm prices are not available right now. Give https://shop.super-pharm.co.il instead.' }] };
        }
      },
    };
  }
}
