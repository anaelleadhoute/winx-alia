import { Language, User } from '../models/User';

const functions = require('firebase-functions');

const TRIAL_DAYS = 8;

export const TRIAL_DAYS_IN_MS = TRIAL_DAYS * 24 * 60 * 60 * 1000;

export function log(log: string) {
  functions.logger.log(log);
}

/**
 * Checks if the majority of the text is in Hebrew
 * @param text
 */
export function isHebrewText(text: string) {
  let hebrewCount = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    // Hebrew character Unicode range
    if (code >= 0x0590 && code <= 0x05ff) {
      hebrewCount++;
    }
  }
  // Check if Hebrew characters are the majority
  return hebrewCount > text.length / 2;
}

export function formatPhone(phone: string): string {
  return phone.replace(/[|&;$%@"<>(),. ]/g, '');
}

export function cutInChunks(str: string, size = 4090): string[] {
  let arr = str?.split(' ');
  let result = [];
  let subStr = arr[0];
  for (let i = 1; i < arr.length; i++) {
    let word = arr[i];
    if (subStr.length + word.length + 1 <= size) {
      subStr = subStr + ' ' + word;
    } else {
      result.push(subStr);
      subStr = word;
    }
  }
  if (subStr.length) {
    result.push(subStr);
  }
  return result;
}

export function getPhone(userId: string): string {
  return userId.replace('whatsapp:', '').replace(/\s/g, '');
}

export function generateUID() {
  return crypto.randomUUID();
}

export function userShouldPay(user: User): boolean {
  const oneMonthInMS = getDaysInMS(TRIAL_DAYS);
  const timeNow = new Date().getTime();
  return (
    (user.planName === 'trial' || !user.planName) &&
    user.createdAt + oneMonthInMS <= timeNow
  );
}

export function getUserTotalSentMessages(user: User): number {
  return Object.keys(user.usage).reduce((acc, key) => {
    acc += user.usage[key].images;
    acc += user.usage[key].voice;
    acc += user.usage[key].text;
    return acc;
  }, 0);
}


export const MS_IN_A_DAY = 24 * 60 * 60 * 1000;

export function getDaysInMS(days: number): number {
  return days * MS_IN_A_DAY;
}

export function getTutorialAudioNotePath(language: Language): string {
  return `tuto_${language.toUpperCase()}.mp3`;
}

export function cleanObject<T = any>(data: any): T {
  // Strip `null`/`undefined` (Firestore rejects `undefined`, and with
  // `merge: true` a `null` would overwrite an existing field). Keep valid
  // falsy values like `false`, `0` and `''` (e.g. `shouldOnboard: false`,
  // which previously got dropped, leaving users stuck looping in onboarding).
  Object.keys(data).forEach((key) => {
    if (data[key] === null || data[key] === undefined) {
      delete data[key];
    }
  });
  return data;
}

export function getTemplateLanguage(language: Language): Language.FRENCH | Language.RUSSIAN | 'en' {
  if (!language || language === Language.US) return 'en';

  return language;
}

export function noAwait(operations: Promise<any>[]) {
  operations.forEach(op => op.catch(err => log(err)));
}