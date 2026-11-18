import axios from 'axios';
import { McpTool } from '../..';
import { Language } from '../../../models/User';

// Major Israeli cities -> GeoNames ids used by the Hebcal API.
const CITY_GEONAMES: Record<string, number> = {
  jerusalem: 281184,
  'tel aviv': 293397,
  'tel-aviv': 293397,
  haifa: 294801,
  netanya: 294071,
  'beer sheva': 295530,
  'beersheba': 295530,
  ashdod: 295629,
  ashkelon: 295620,
  'rishon lezion': 293703,
  'petah tikva': 293918,
  raanana: 293690,
  herzliya: 294946,
  'bnei brak': 295432,
  eilat: 295277,
  tiberias: 293322,
  'ramat gan': 294751,
};

const DEFAULT_GEONAME = CITY_GEONAMES['jerusalem'];

/**
 * Live Jewish calendar data (Shabbat candle-lighting/havdalah times, holidays, parasha)
 * from the Hebcal API. Connected tool: it calls hebcal.com on each request.
 */
export class HebcalTool {
  language!: Language;

  constructor(language: Language) {
    this.language = language;
  }

  getTool(): McpTool {
    return {
      name: 'jewishCalendar',
      description:
        'Live Jewish calendar for Israel: Shabbat candle-lighting and havdalah times, the weekly Torah portion, and upcoming Jewish holidays, from Hebcal. Use it for questions like "when does Shabbat start in Netanya?" or "when is the next holiday?".',
      inputSchema: {
        type: 'object',
        properties: {
          city: {
            type: 'string',
            description:
              'Israeli city for Shabbat/holiday times, e.g. Jerusalem, Tel Aviv, Netanya, Haifa. Defaults to Jerusalem.',
          },
        },
      },
      handler: async (args: { city?: string }) => {
        try {
          const key = (args.city || '').trim().toLowerCase();
          const geonameid = CITY_GEONAMES[key] || DEFAULT_GEONAME;
          const cityUsed =
            CITY_GEONAMES[key] !== undefined ? args.city : 'Jerusalem (default)';

          const { data } = await axios.get(
            'https://www.hebcal.com/shabbat',
            {
              params: { cfg: 'json', geonameid, M: 'on', b: 18 },
              timeout: 10000,
            },
          );

          const items = (data.items || [])
            .filter((i: any) =>
              ['candles', 'havdalah', 'parashat', 'holiday'].includes(i.category),
            )
            .map((i: any) => ({
              type: i.category,
              title: i.title,
              date: i.date,
              hebrew: i.hebrew,
            }));

          return {
            content: [
              {
                type: 'text' as const,
                text: JSON.stringify({
                  location: data.location?.title || cityUsed,
                  items,
                  source: 'Hebcal',
                }),
              },
            ],
          };
        } catch (error: any) {
          return {
            content: [
              {
                type: 'text' as const,
                text: `Error fetching Jewish calendar data: ${error.message}`,
              },
            ],
            isError: true,
          };
        }
      },
    };
  }
}
