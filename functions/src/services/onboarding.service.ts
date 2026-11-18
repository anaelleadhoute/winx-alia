import { DB_COLLECTIONS_IDS } from '../environement';
import {
  Language,
  User,
  UserFlags,
} from '../models/User';

import {
  getPhone,
  getTutorialAudioNotePath,
  getUserTotalSentMessages,
} from './utils';
import {
  getRelanceMessage,
} from '../templates/messages.templates';

import {
  getOnboardingStep2Template,
  isOnboardingStep1Response,
  onboardingTemplates,
  userWantsAudioTutorial,
} from '../models/meta-templates';
import { getWhatsAppMessagingService } from './whatsapp-messaging.service';
import { getFirestoreService } from './firestore.service';


export class OnboardingService {

  private whatsappMessagingService = getWhatsAppMessagingService();
  private firestore = getFirestoreService();

  async onboardRecentUsers(timeframe = 23, messageThreshold = 3) {
    // time 23 hours ago in ms
    const timeAgo = Date.now() - timeframe * 60 * 60 * 1000;
    const users = (
      await this.firestore.db.collection(DB_COLLECTIONS_IDS.users).where('createdAt', '>', timeAgo).get()
    ).docs.map((doc) => doc.data()) as User[];
    if (users && users.length) {
      const usersToTarget = users.filter(
        (user) => getUserTotalSentMessages(user) < messageThreshold,
      );
      if (usersToTarget) {
        const ratio = (usersToTarget.length / users.length) * 100;
        let [sent, errors] = [0, 0];
        let languageMap: any = {
          [Language.FRENCH]: 0,
          [Language.RUSSIAN]: 0,
          [Language.US]: 0,
        };
        for (let user of usersToTarget) {
          try {
            await this.processUserRelance(user, languageMap);
            sent++;
          } catch (error) {
            errors++;
          }
        }
        const adminMessage = `
    - Ratio de users inactifs après 23 heures: *${ratio}%*
    - Envoi par langue: ${JSON.stringify(languageMap)}`;

        await this.whatsappMessagingService.notifyAdmins(adminMessage);
      } else {
        await this.whatsappMessagingService.notifyAdmins(
          `Pas de users non inactifs dans les dernières 24 heures`,
        );
      }
      return;
    }
  }


  async processUserRelance(user: User, languageMap: any) {
    const template = getRelanceMessage(user.language)!;
    await this.whatsappMessagingService.sendMessage(getPhone(user.phone), template);

    user.flags = user.flags || ([] as UserFlags[]);
    user.flags.push({ id: UserFlags.RELANCE_23_HOURS, date: Date.now() });

    user.messages.push({ role: 'assistant', content: template });
    languageMap[user.language]++;

    await this.firestore.upsertUser(user.phone, user);
  }


  async onboardUser(
    { phone, language }: User,
    btnClicked?: string,
  ) {
    if (btnClicked) {
      // step 1: user picks audio or written tuto
      if (isOnboardingStep1Response(btnClicked!, language)) {
        await this.firestore.upsertUser(phone, { shouldOnboard: false });

        // send explanations: audio note or written
        if (userWantsAudioTutorial(btnClicked!, language)) {
          const flag = getTutorialAudioNotePath(language);
          const url = await this.firestore.getAudioNotePublicURL(flag);
          return this.whatsappMessagingService.sendAudioNote(phone, url);
        } else {
          // by writing
          const template = getOnboardingStep2Template(language);
          return this.whatsappMessagingService.sendTemplate(getPhone(phone), template, language);
        }
      }
    } else {
      const template = onboardingTemplates[language];
      return this.whatsappMessagingService.sendTemplate(getPhone(phone), template, language);
    }
  }



}

