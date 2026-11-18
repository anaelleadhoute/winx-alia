import { Language } from '../../../models/User';

export type McpBenefit = {
  id: string;
  category: string;
  benefitName: Record<Language, string>;
  description: Record<Language, string>;
  eligibility: Record<Language, string[]>;
  amount: Record<Language, string>;
  duration: Record<Language, string>;
  howToApply: Record<Language, string[]>;
  tips: Record<Language, string[]>;
  website?: string;
  phone?: string;
};
