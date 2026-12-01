/**
 * Pure helpers for the restaurant-tables tool: city names, date/time formats, and turning
 * Ontopo's availability answer into a short list of free times per restaurant.
 */

/** Cities and areas Ontopo lists: [marketplace id, geocode]. */
export const CITIES: Record<string, [string, string]> = {
  'tel-aviv': ['29421469', 'telavivjaffa'],
  jerusalem: ['29384685', 'jerusalem'],
  haifa: ['11243454', 'haifa'],
  herzliya: ['62204663', 'herzeliya'],
  raanana: ['71499188', 'raanana'],
  'ramat-gan': ['87918421', 'rag-giv-area'],
  netanya: ['19467447', 'netanya_area'],
  ashdod: ['93786391', 'ashdod'],
  'beer-sheva': ['83166822', 'beer_sheva'],
  eilat: ['71154151', 'eilat_area'],
  modiin: ['49473533', 'modiin_area'],
  rehovot: ['58943955', 'rehovot'],
  'rishon-lezion': ['39514882', 'rishon_lezion'],
  'petah-tikva': ['74902764', 'petah_tikva_area'],
  holon: ['60235869', 'holon-batyam-area'],
  'kfar-saba': ['45164735', 'kfarsaba'],
  'hod-hasharon': ['77097784', 'hod_hasharon'],
  'ramat-hasharon': ['64031461', 'ramat_hasharon'],
  caesarea: ['86032396', 'caesarea_area'],
  'ness-ziona': ['47865336', 'ness_ziona'],
  'kiryat-ono': ['29033809', 'kiryat_ono_area'],
  north: ['45577648', 'the_north'],
  south: ['65424368', 'south'],
  center: ['41581793', 'merkaz'],
  sharon: ['75635900', 'hasharon'],
};

const ALIASES: Record<string, string> = {
  telaviv: 'tel-aviv', telavivyafo: 'tel-aviv', jaffa: 'tel-aviv', yafo: 'tel-aviv', tlv: 'tel-aviv',
  givatayim: 'ramat-gan', batyam: 'holon', herzeliya: 'herzliya', natanya: 'netanya',
  beersheba: 'beer-sheva', bersheva: 'beer-sheva', hadera: 'caesarea', rishon: 'rishon-lezion',
  petachtikva: 'petah-tikva', modiinmaccabimreut: 'modiin', kfarsava: 'kfar-saba',
};

const squash = (s: string) =>
  (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');

/** "Tel Aviv", "tel-aviv", "Tel-Aviv Yafo", "Nétanya" → the key in CITIES, or undefined. */
export function resolveCity(input: string): string | undefined {
  const s = squash(input);
  if (!s) return undefined;
  if (ALIASES[s]) return ALIASES[s];
  return Object.keys(CITIES).find((k) => squash(k) === s);
}

/** "2026-12-05" → "20261205"; undefined when it is not a real date. */
export function apiDate(date: string): string | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((date || '').trim());
  if (!m) return undefined;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return undefined;
  return `${m[1]}${m[2]}${m[3]}`;
}

/** "20:30" or "8:30" → "2030"; undefined when it is not a time. */
export function apiTime(time: string): string | undefined {
  const m = /^(\d{1,2}):(\d{2})$/.exec((time || '').trim());
  if (!m || +m[1] > 23 || +m[2] > 59) return undefined;
  return `${m[1].padStart(2, '0')}${m[2]}`;
}

const minutes = (hhmm: string) => +hhmm.slice(0, 2) * 60 + +hhmm.slice(2);
const pretty = (hhmm: string) => `${hhmm.slice(0, 2)}:${hhmm.slice(2)}`;

export interface Table {
  name: string;
  /** Free times that can be booked online, closest to the requested time, in clock order. */
  times: string[];
  bookingUrl: string;
}

/**
 * Restaurants with at least one time bookable online ("seat"; waiting-list and phone-only
 * options are left out), each with up to `perVenue` times nearest to the requested one.
 */
export function freeTables(response: any, wantedTime: string, limit = 8, perVenue = 4): Table[] {
  const posts: any[] = Array.isArray(response?.posts) ? response.posts : [];
  const want = minutes(wantedTime);
  const tables: Table[] = [];
  for (const p of posts) {
    const name = String(p?.post?.venue_name || '').trim();
    const page = p?.post?.page_slug;
    if (!name || !page) continue;
    const times = new Set<string>();
    for (const area of p?.availability?.areas || []) {
      for (const o of area?.options || []) {
        if (o?.method === 'seat' && /^\d{4}$/.test(o?.time || '')) times.add(o.time);
      }
    }
    if (!times.size) continue;
    const nearest = [...times]
      .sort((a, b) => Math.abs(minutes(a) - want) - Math.abs(minutes(b) - want))
      .slice(0, perVenue)
      .sort();
    tables.push({ name, times: nearest.map(pretty), bookingUrl: `https://ontopo.com/en/il/page/${page}` });
    if (tables.length >= limit) break;
  }
  return tables;
}
