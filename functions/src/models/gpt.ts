import { MediaType } from './User';

interface GPTChatResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  usage: Usage;
  choices: Choice[];
}

interface Choice {
  message: Message;
  finish_reason: 'top' | 'length' | 'content_filter' | 'null';
  index: number;
}

export type Message = {
  role: 'assistant' | 'user';
  content: string;
  time?: number;
  important?: boolean;
  mediaContent?: boolean;
  mediaType?: MediaType;
};

interface Usage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export type UserDocument = {
  id: string;
  title: string;
  description: string;
  timeOnDocument: string;
  category: string;
  tags: string[];
  sentAt: number;
  emitter: string;
  url: string;
  content: string;
};
