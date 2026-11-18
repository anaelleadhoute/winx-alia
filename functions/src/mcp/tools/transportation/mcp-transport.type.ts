import { Language } from '../../../models/User';

export type McpTransportInfo = {
  id: string;
  category: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  details: Record<Language, string[]>;
  tips: Record<Language, string[]>;
  website?: string;
  phone?: string;
};
