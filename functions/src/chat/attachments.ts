/**
 * Photos, documents and voice notes a user sends. Photos and PDFs are handed to the model with
 * the message; a voice note is turned into text first and then treated like a typed message.
 * Nothing here is stored: the file goes to OpenAI for this one answer and is dropped.
 */
import { toFile } from 'openai';
import { getOpenAiInstance } from '../services/openai.service';

export type AttachmentKind = 'image' | 'pdf' | 'audio';

export interface Attachment {
  kind: AttachmentKind;
  mime: string;
  data: Buffer;
  filename?: string;
}

/** Largest file accepted, per kind (WhatsApp's own limits are 5 MB for images, 16 MB for audio). */
export const MAX_BYTES: Record<AttachmentKind, number> = {
  image: 6 * 1024 * 1024,
  pdf: 10 * 1024 * 1024,
  audio: 16 * 1024 * 1024,
};

const BY_EXTENSION: Record<string, [AttachmentKind, string]> = {
  jpg: ['image', 'image/jpeg'], jpeg: ['image', 'image/jpeg'], png: ['image', 'image/png'],
  webp: ['image', 'image/webp'], gif: ['image', 'image/gif'],
  pdf: ['pdf', 'application/pdf'],
  ogg: ['audio', 'audio/ogg'], opus: ['audio', 'audio/ogg'], mp3: ['audio', 'audio/mpeg'],
  m4a: ['audio', 'audio/mp4'], mp4: ['audio', 'audio/mp4'], wav: ['audio', 'audio/wav'],
  aac: ['audio', 'audio/aac'], amr: ['audio', 'audio/amr'], webm: ['audio', 'audio/webm'],
};

/** What kind of file this is, from its MIME type ("image/jpeg; codecs=…") or its name. */
export function kindOf(mime?: string, filename?: string): { kind: AttachmentKind; mime: string } | undefined {
  const m = (mime || '').split(';')[0].trim().toLowerCase();
  if (/^image\/(jpeg|png|webp|gif)$/.test(m)) return { kind: 'image', mime: m };
  if (m === 'application/pdf') return { kind: 'pdf', mime: m };
  if (m.startsWith('audio/')) return { kind: 'audio', mime: m };
  const ext = (filename || '').toLowerCase().split('.').pop() || '';
  const found = BY_EXTENSION[ext];
  return found ? { kind: found[0], mime: found[1] } : undefined;
}

/** Why a file can't be used, as a short reason; undefined when it is fine. */
export function refusal(a: Attachment): 'too_big' | 'empty' | undefined {
  if (!a.data?.length) return 'empty';
  if (a.data.length > MAX_BYTES[a.kind]) return 'too_big';
  return undefined;
}

/** The parts of the user's message as the model receives them: the text, then each photo or PDF. */
export function contentParts(text: string, attachments: Attachment[]): any[] {
  const parts: any[] = [{ type: 'input_text', text }];
  for (const a of attachments) {
    const dataUrl = `data:${a.mime};base64,${a.data.toString('base64')}`;
    if (a.kind === 'image') parts.push({ type: 'input_image', image_url: dataUrl, detail: 'auto' });
    if (a.kind === 'pdf') parts.push({ type: 'input_file', filename: a.filename || 'document.pdf', file_data: dataUrl });
  }
  return parts;
}

/** What is kept in the conversation history in place of the file itself. */
export function historyText(text: string, attachments: Attachment[]): string {
  const sent = attachments
    .filter((a) => a.kind !== 'audio')
    .map((a) => (a.kind === 'image' ? '[photo]' : '[PDF document]'))
    .join(' ');
  return [sent, text].filter(Boolean).join(' ');
}

const AUDIO_EXT: Record<string, string> = {
  'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/wav': 'wav', 'audio/x-wav': 'wav',
  'audio/aac': 'aac', 'audio/amr': 'amr', 'audio/webm': 'webm',
};

/** A voice note → what was said, in the language it was said in. */
export async function transcribe(a: Attachment): Promise<string> {
  const name = a.filename || `voice.${AUDIO_EXT[a.mime] || 'ogg'}`;
  const result = await getOpenAiInstance()
    .getClient()
    .audio.transcriptions.create({ file: await toFile(a.data, name, { type: a.mime }), model: 'gpt-4o-mini-transcribe' });
  return (result.text || '').trim();
}

/**
 * Splits "<path> <message>" as typed after /photo or /voice in the terminal chat. The path may
 * be quoted, or have its spaces escaped with a backslash (what dragging a file into the Terminal
 * window types).
 */
export function splitPath(input: string): { path: string; rest: string } {
  const s = input.trim();
  const quote = s[0] === '"' || s[0] === "'" ? s[0] : '';
  if (quote) {
    const end = s.indexOf(quote, 1);
    return end < 0 ? { path: s.slice(1), rest: '' } : { path: s.slice(1, end), rest: s.slice(end + 1).trim() };
  }
  let path = '';
  let i = 0;
  for (; i < s.length; i++) {
    if (s[i] === '\\' && i + 1 < s.length) path += s[++i];
    else if (s[i] === ' ') break;
    else path += s[i];
  }
  return { path, rest: s.slice(i).trim() };
}
