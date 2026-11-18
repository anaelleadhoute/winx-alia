import { Contact, WaContact } from './contact';

export interface MetaWebhookEvent {
  object: string;
  entry: Entry[];
}

export interface Entry {
  id: string;
  changes: Change[];
}

export interface Change {
  value: ChangeValue;
  field: string;
}

export interface ChangeValue {
  messaging_product: string;
  metadata: Metadata;
  contacts: Contact[];
  messages: WaMessage[];
}

export interface Metadata {
  display_phone_number: string;
  phone_number_id: string;
}

export interface WaMessage {
  from: string;
  id: string;
  timestamp: string;
  type: MessageType;
  text?: TextMessage;
  audio?: MediaMessage;
  image?: MediaMessageWithCaption;
  document?: DocumentMessage;
  [key: string]: any; // To handle unexpected fields
}

interface DocumentMessage {
  id: string;
  mime_type?: string;
  filename?: string;
  caption?: string;
}

export type MessageType =
  | 'text'
  | 'image'
  | 'audio'
  | 'video'
  | 'document'
  | 'sticker'
  | 'contacts'
  | 'interactive';

interface TextMessage {
  body: string;
}

interface MediaMessage {
  id: string;
}

interface MediaMessageWithCaption extends MediaMessage {
  caption?: string;
}

export interface WaContactMessage {
  from: string;
  id: string;
  timestamp: string;
  type: 'contacts';
  contacts: WaContact[];
}

export interface WaProfile {
  profile: {
    name: string;
  };
  wa_id: string;
}
