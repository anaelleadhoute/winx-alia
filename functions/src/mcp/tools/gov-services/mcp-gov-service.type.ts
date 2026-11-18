import { Language } from '../../../models/User';

export type McpGovService = {
  id: string;
  category: string;
  serviceName: Record<Language, string>;
  ministry: Record<Language, string>;
  description: Record<Language, string>;
  requiredDocs: Record<Language, string[]>;
  appointmentRequired: boolean;
  appointmentLink?: string;
  avgWaitTime?: Record<Language, string>;
  tips: Record<Language, string[]>;
  address?: Record<Language, string>;
  phone?: string;
  website?: string;
};
