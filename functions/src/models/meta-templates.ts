import { text } from 'node:stream/consumers';
import { Language } from './User';

export const meta_templates = {
  menu: 'menu2',
  pick_language: 'pick_language_4',
  find_listing: 'find_listing_3',
  create_business: 'create_business',
  menu_fr: 'menu_fr',
  generate_document_fr: 'document_generation_fr',
};

export const buttonsTexts = {
  findProfessional: 'Trouver un professionnel',
  support: 'Support',
  reset: 'Reset (si Alia délire)',
  russian: 'русский',
  french: 'fr',
  english: 'us',
};

export function isLanguageTemplateResponse(payload: string): boolean {
  return [buttonsTexts.russian, buttonsTexts.french, buttonsTexts.english].filter(text => payload.includes(text)).length > 0;;
}

export const onboardingTexts = {
  [Language.FRENCH]: { writing: 'écrit', vocal: 'vocale' },
  [Language.RUSSIAN]: {
    writing: 'текстовом',
    vocal: 'сообщение',
  },
  [Language.US]: { writing: 'writing', vocal: 'voice' },
};

export const onboardingTemplates = {
  [Language.FRENCH]: 'onboarding_1_fr',
  [Language.RUSSIAN]: 'onboarding_ru_1',
  [Language.US]: 'how_it_works',
};

export const onboardingStep2Templates = {
  [Language.FRENCH]: 'onboarding_2_fr',
  [Language.RUSSIAN]: 'onboarding_ru_2',
  [Language.US]: 'onboarding_2_en',
};

export function userWantsAudioTutorial(
  btnClicked: string,
  language: Language,
): boolean {
  const audioNotesTxts = onboardingTexts[language];
  return btnClicked.includes(audioNotesTxts.vocal);
}

export function getOnboardingStep2Template(language: Language): string {
  return onboardingStep2Templates[language];
}


export function userWantWritingTutorial(
  btnClicked: string,
  language: Language,
): boolean {
  const onboardingTxts = onboardingTexts[language];
  return btnClicked.includes(onboardingTxts.writing);
}

export function isOnboardingStep1Response(
  btnClicked: string,
  language: Language,
): boolean {
  return (
    userWantWritingTutorial(btnClicked, language) ||
    userWantsAudioTutorial(btnClicked, language)
  );
}
