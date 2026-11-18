import { Language } from './User';

export interface PdfJobPayload {
  type: 'pdf';
  userId: string;       // full WhatsApp phone, e.g. "+9725xxxxxxx"
  mediaId: string;      // WhatsApp media ID (used to fetch download URL)
  mimeType: string;
  filename?: string;
  languageHint?: string; // BCP-47 hint for OCR, e.g. "he"
  userLanguage: Language;
  caption?: string;     // text the user sent alongside the document
}
