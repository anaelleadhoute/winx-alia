import { McpTool } from '../..';
import { Language } from '../../../models/User';
import { mcpContactsList } from './contact-list';

interface Contact {
  name: string;
  phone: string;
  address?: string;
  description?: string;
  city?: string[];
  url?: string;
  category?: string;
  categoryName?: string;
  verified?: boolean;
}

const NATIONWIDE = 'Tout Israel';
const MAX_RESULTS = 10;

// Lowercase and strip accents so "Esthetique" matches "esthétique"
const normalize = (s?: string) =>
  (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

export class ContactTool {
  language!: Language;

  constructor(language: Language) {
    this.language = language;
  }

  getTool(): McpTool {
    const contacts = mcpContactsList as unknown as Contact[];
    const categories = [
      ...new Set(contacts.flatMap((c) => [c.categoryName, c.category]).filter(Boolean)),
    ] as string[];
    const cities = [...new Set(contacts.flatMap((c) => c.city || []))];

    return {
      name: 'contactFinder',
      description:
        "Finds trusted local professionals from Alia's own directory (doctors, lawyers, accountants, plumbers, electricians, movers, beauticians, babysitters...) by profession and city. Use it whenever the user looks for someone to call. Only give contacts returned by this tool.",
      inputSchema: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            description: `Profession searched, in French as in the directory. Known values: ${categories.join(', ')}`,
          },
          city: {
            type: 'string',
            description: `City where the user needs the professional. Known values: ${cities.join(', ')}`,
          },
        },
      },
      handler: async (args: { category?: string; city?: string }) => {
        try {
          const category = normalize(args.category);
          const city = normalize(args.city);

          const matchesCategory = (c: Contact) =>
            !category ||
            [c.categoryName, c.category, c.description, c.name].some((field) => {
              const value = normalize(field);
              return !!value && (value.includes(category) || category.includes(value));
            });

          const matchesCity = (c: Contact) =>
            !city ||
            (c.city || []).some((cc) => {
              const value = normalize(cc);
              return value === normalize(NATIONWIDE) || value.includes(city) || city.includes(value);
            });

          const byCategory = contacts.filter(matchesCategory);
          const byCategoryAndCity = byCategory.filter(matchesCity);

          let note = '';
          let results = byCategoryAndCity;
          if (results.length === 0 && byCategory.length > 0) {
            note = `No contact found in ${args.city}. Contacts for this profession in other cities:\n`;
            results = byCategory;
          }

          if (results.length === 0) {
            return {
              content: [
                {
                  type: 'text' as const,
                  text: 'No contact found in the directory for this request.',
                },
              ],
            };
          }

          const text = results
            .slice(0, MAX_RESULTS)
            .map((c) =>
              JSON.stringify({
                name: c.name,
                phone: c.phone?.trim(),
                profession: c.category || c.categoryName,
                description: c.description || undefined,
                cities: c.city,
                address: c.address || undefined,
                website: c.url || undefined,
                verified: c.verified || undefined,
              }),
            )
            .join('\n');

          return {
            content: [{ type: 'text' as const, text: note + text }],
          };
        } catch (error: any) {
          return {
            content: [
              {
                type: 'text' as const,
                text: `Error fetching contacts: ${error.message}`,
              },
            ],
            isError: true,
          };
        }
      },
    };
  }
}
