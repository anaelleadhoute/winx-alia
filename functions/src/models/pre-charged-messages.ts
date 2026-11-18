import { Language } from './User';

export const preChargedMessages = [
  {
    message: 'Привет Алия, скажи мне, что ты можешь сделать?',
    language: Language.RUSSIAN,
  },
  {
    message: 'Hey Salut Alia, présente toi et dis moi ce que tu sais faire.',
    language: Language.FRENCH,
  },
  { message: 'Hey Alia, show me what you can do', language: Language.US },
];


export function isPrechargedMessage(message: string): number {
  return preChargedMessages.findIndex((preChargedMessage) =>
    message.includes(preChargedMessage.message),
  );
}
