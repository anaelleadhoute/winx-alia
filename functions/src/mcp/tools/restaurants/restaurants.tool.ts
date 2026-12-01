import axios from 'axios';
import { McpTool } from '../..';
import { Language } from '../../../models/User';
import { apiDate, apiTime, CITIES, freeTables, resolveCity } from './ontopo';

const BASE = 'https://ontopo.com/api';
const TIMEOUT_MS = 8000;

// What Alia is told when the check can't be done: she falls back to web search and a link.
const FALLBACK =
  "Could not check tables right now. Search the web instead, suggest 2-3 restaurants, and give each one's own online booking page.";

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] });

let token: { value: string; at: number } | undefined;

async function anonymousToken(): Promise<string> {
  if (token && Date.now() - token.at < 10 * 60 * 1000) return token.value;
  const { data } = await axios.post(`${BASE}/loginAnonymously`, undefined, { timeout: TIMEOUT_MS });
  if (!data?.jwt_token) throw new Error('no token');
  token = { value: data.jwt_token, at: Date.now() };
  return token.value;
}

/**
 * Restaurants with a free table, from Ontopo (a booking site many Israeli restaurants use).
 * Read-only: it shows free times and each restaurant's booking page; the user books there.
 *
 * It uses the same requests as Ontopo's website, with no agreement with Ontopo: it can stop
 * working at any time, so every failure returns FALLBACK instead of an error.
 */
export class RestaurantsTool {
  language!: Language;

  constructor(language: Language) {
    this.language = language;
  }

  getTool(): McpTool {
    return {
      name: 'restaurantTables',
      description:
        'Restaurants that have a free table on a given date and time, for a number of people, in an Israeli city, with the free times and the page where the user books. Use it when the user wants to eat out or reserve a table. It only covers restaurants that take bookings on Ontopo, and it cannot book.',
      inputSchema: {
        type: 'object',
        properties: {
          city: { type: 'string', description: `City or area. One of: ${Object.keys(CITIES).join(', ')}` },
          date: { type: 'string', description: 'Date as YYYY-MM-DD' },
          time: { type: 'string', description: 'Time as HH:MM, 24-hour, Israel time' },
          people: { type: 'number', description: 'Number of people' },
          kosher: { type: 'boolean', description: 'true to list only kosher restaurants' },
        },
        required: ['city', 'date', 'time', 'people'],
      },
      handler: async (args: { city?: string; date?: string; time?: string; people?: number; kosher?: boolean }) => {
        const city = resolveCity(args.city || '');
        if (!city) {
          return text(`City not covered. Covered: ${Object.keys(CITIES).join(', ')}. Otherwise search the web.`);
        }
        const date = apiDate(args.date || '');
        const time = apiTime(args.time || '');
        const people = Math.round(Number(args.people));
        if (!date || !time || !(people >= 1 && people <= 20)) {
          return text('Need a date (YYYY-MM-DD), a time (HH:MM) and a number of people between 1 and 20.');
        }
        try {
          const headers = { token: await anonymousToken() };
          const [marketplace, geocode] = CITIES[city];
          const search = await axios.post(
            `${BASE}/search_token`,
            {
              marketplace_id: marketplace,
              criteria: { date, time, size: String(people) },
              locale: 'en',
              traits: ['reservation'],
              analytics: { distributor_id: 'il', platform: 'web' },
              geocodes: [geocode],
              ...(args.kosher ? { primary: ['kosher'] } : {}),
            },
            { headers, timeout: TIMEOUT_MS },
          );
          const searchId = search.data?.search_id;
          if (!searchId) return text(FALLBACK);
          const results = await axios.post(`${BASE}/search_request`, { search_id: searchId }, { headers, timeout: TIMEOUT_MS });
          const tables = freeTables(results.data, time);
          if (!tables.length) {
            return text(
              `No restaurant on Ontopo shows a free table in ${city} on ${args.date} around ${args.time} for ${people}${args.kosher ? ' (kosher)' : ''}. Offer another time or day, or search the web for restaurants that take bookings elsewhere.`,
            );
          }
          return text(
            `Free tables in ${city} on ${args.date} around ${args.time} for ${people}${args.kosher ? ' (kosher only)' : ''}, from Ontopo:\n` +
              tables.map((t) => `- ${t.name}: ${t.times.join(', ')} | book: ${t.bookingUrl}`).join('\n') +
              '\nGive 2-3 of these with their times and booking link. Availability can change: the user books on the link. You know only the name and times: do not describe the food or prices unless you check.',
          );
        } catch (err: any) {
          token = undefined;
          console.error('[restaurants] Ontopo check failed:', err?.response?.status || err?.message);
          return text(FALLBACK);
        }
      },
    };
  }
}
