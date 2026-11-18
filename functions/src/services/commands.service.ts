import { meta_templates } from '../models/meta-templates';
import { customerSupportPhone } from '../models/phones';
import {
  initUserConversation,
  Language,
  User,
  userSpeaksFrench,
  userSpeaksLanguage,
} from '../models/User';
import { templates } from '../templates/messages.templates';
import { getSwitchLanguageMessage } from './prompts';
import { formatPhone, getPhone } from './utils';
import { UserSubscription } from '../models/Subscription';
import { getFirestoreService } from './firestore.service';
import { getWhatsAppMessagingService } from './whatsapp-messaging.service';


export const Commands = {
  repertoire: '/repertoire',
  reset: '/reset',
  stats: '/stats',
  stop: '/stop',
  meth: '/meth',
  emeth: '/emeth',
  tuto: '/tutoriel',
  extendTrial: '/extend-trial',
  makeUserUnlimited: '/unlimited',
  getUser: '/getuser',
  resetAll: '/resetall',
  relance: '/make-relance',
  support: '/support',
  retarget: '/retarget-users',
  deleteMe: '/delete-me',
  switchLanguage: '/switch-language',
  blockUser: '/block-user',
  generateDocument: '/document',
  menu: '/menu',
  trial: '/trial',
} as const;

export type CommandType = typeof Commands[keyof typeof Commands];

class CommandService {
  private firestore = getFirestoreService();
  private waMessagingService = getWhatsAppMessagingService();

  extractPhoneFromCommand(command: string): string | null {
    const members = command.trim().split(':');
    let phone = members[members.length - 1];

    if (phone.charAt(0) !== '+') {
      return null;
    }
    return `whatsapp:${phone}`;
  }

  isValidCommand(command: CommandType): boolean {
    const startsWithSlash = command.trim().charAt(0) === '/';
    const cleanCommand = this.extractCommandFromString(command);

    const commandValues = Object.values(Commands) as any[];

    return startsWithSlash && commandValues.includes(cleanCommand);
  }

  extractCommandFromString(input: string): string | null {
    const match = input.match(/^(\/[^:]+)/);
    return match ? match[1].trim() : null;
  }

  async handleMetaBotCommands(command: string, user: User) {
    const phoneInCommand = this.extractPhoneFromCommand(command);
    const cleanedCommand = this.extractCommandFromString(command);

    switch (cleanedCommand) {
      case Commands.menu:
        return this.sendMenu(user.phone);

      case Commands.generateDocument:
        return this.generateDocument(user.phone);

      case Commands.support:
        return this.sendSupport(user.phone);

      case Commands.repertoire:
        return this.sendRepertoire(user.phone);

      case Commands.reset:
        return this.resetUser(phoneInCommand!, user.phone);

      case Commands.stats:
        return this.getStats(user.phone);

      case Commands.makeUserUnlimited:
        return this.makeUserUnlimited(phoneInCommand!, user.phone);

      case Commands.getUser:
        return this.getUser(phoneInCommand!, user.phone);

      case Commands.deleteMe:
        return this.deleteSelf(phoneInCommand!, user.phone);

      case Commands.switchLanguage:
        return this.switchLanguage(phoneInCommand!, user.phone);

      case Commands.blockUser:
        return this.blockUser(phoneInCommand!, user.phone);

      case Commands.trial:
        return this.makeUserTrial(phoneInCommand!, user.phone);

      case Commands.extendTrial:
        return this.extendTrial(phoneInCommand!, user.phone);

      default:
        // Handle unknown commands
        break;
    }
  }

  private generateDocument(phone: string) {
    return this.waMessagingService.sendFlow(phone, meta_templates.generate_document_fr);
  }

  private sendMenu(phone: string) {
    // Note: user.language is undefined here - needs to be fetched or passed as parameter
    return this.waMessagingService.sendTemplate(phone, meta_templates.menu_fr, Language.FRENCH);
  }

  private sendSupport(phone: string) {
    return this.waMessagingService.sendMessage(
      phone,
      `Please contact Support on WhatsApp: wa.me/${getPhone(
        customerSupportPhone,
      )}`,
    );
  }

  private sendRepertoire(phone: string) {
    return this.waMessagingService.sendFlow(phone, meta_templates.find_listing);
  }

  private sendSupportPhone(phone: string) {
    return this.waMessagingService.sendMessage(
      phone,
      `Please contact Support on WhatsApp: wa.me/${getPhone(
        customerSupportPhone,
      )}`,
    );
  }

  private async makeUserUnlimited(phone: string, senderPhone: string) {
    if (phone) {
      await this.firestore.db
        .collection('users')
        .doc(formatPhone(phone))
        .update({ planName: 'unlimited' });
      await this.waMessagingService.sendMessage(
        senderPhone,
        'L\'utilisateur a été mis à jour avec un plan illimité',
      );
    } else {
      await this.waMessagingService.sendMessage(
        senderPhone,
        'Le numéro de téléphone n\'est pas valide /unlimited:+97254...',
      );
    }

    return;
  }

  private async getUser(phone: string, senderPhone: string) {
    if (phone) {
      const data = await this.firestore.get<User>(phone!);

      const totals = Object.values(data?.usage ?? {}).reduce(
        (acc, month) => ({
          text: acc.text + (month?.text ?? 0),
          images: acc.images + (month?.images ?? 0),
          voice: acc.voice + (month?.voice ?? 0),
        }),
        { text: 0, images: 0, voice: 0 },
      );

      const memberSince = data?.createdAt
        ? new Date(data.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : '—';

      await this.waMessagingService.sendMessage(
        senderPhone,
        `👤 *${data?.name ?? 'Unknown'}*\n` +
          `🏷️ _${data?.planName ?? '—'}_\n` +
          `━━━━━━━━━━━━━━\n` +
          `📅 *Member since:* ${memberSince}\n` +
          `📱 *Phone:* ${data?.phone ?? '—'}\n` +
          `━━━━━━━━━━━━━━\n` +
          `💬 *Texts:* ${totals.text}\n` +
          `🖼️ *Images:* ${totals.images}\n` +
          `🎙️ *Voice:* ${totals.voice}`,
      );
    } else {
      await this.waMessagingService.sendMessage(
        senderPhone,
        'le numéro de téléphone n\'est pas valide frero, fait: /getUser:+9725...',
      );
    }
    return;
  }

  private async extendTrial(phone: string, senderPhone: string) {
    if (phone) {
      await this.firestore.db
        .collection('users')
        .doc(formatPhone(phone))
        .update({ createdAt: Date.now() });

      await this.waMessagingService.sendMessage(
        senderPhone,
        'Periode dessai rallonge',
      );
    } else {
      await this.waMessagingService.sendMessage(
        senderPhone,
        'Le numéro de téléphone n\'est pas valide /unlimited:+97254...',
      );
    }

    return;
  }

  private async deleteSelf(phone: string, senderPhone: string) {
    try {
      await this.firestore.deleteUser(phone!);
      await this.waMessagingService.sendMessage(senderPhone, 'L\'utilisateur a été supprimé');
    } catch (e) {
      await this.waMessagingService.sendMessage(
        senderPhone,
        'Erreur lors de la suppression de l\'utilisateur',
      );
    }
    return;
  }

  private async switchLanguage(phone: string, senderPhone: string) {
    let user = await this.firestore.get<User>(phone!);
    if (user) {
      const language =
        user.language === Language.FRENCH
          ? Language.RUSSIAN
          : Language.FRENCH;
      await this.firestore.upsertUser(user.phone, {
        messages: initUserConversation(language),
        language,
      });
      // we let the user know that his language has been changed
      await this.waMessagingService.sendMessage(
        getPhone(user.phone),
        getSwitchLanguageMessage(language)!,
      );
      await this.waMessagingService.sendMessage(
        senderPhone,
        `La langue de l'utilisateur a été changée en ${language}`,
      );
    }
    return;
  }

  private async makeUserTrial(phone: string, senderPhone: string) {
    if (phone) {
      await this.firestore.upsertUser(phone!, { planName: UserSubscription.trial });
    }
    await this.waMessagingService.sendMessage(
      senderPhone,
      `L'utilisateur a été mis à jour avec un plan d'essai`,
    );

    return;
  }

  private async blockUser(phone: string, senderPhone: string) {
    return Promise.all([
      this.firestore.upsertUser(`whatsapp:${phone}`!, { blocked: true }),
      this.waMessagingService.sendMessage(senderPhone, 'L\'utilisateur a été bloqué'),
    ]);
  }

  private async getStats(phone: string) {
    const data = await this.firestore.getStats();
    return this.waMessagingService.sendMessage(phone, templates.stats(data));
  }

  private async resetUser(phone: string, senderPhone: string) {
    const user = await this.firestore.get<User>(phone!);
    if (!user) {
      await this.waMessagingService.sendMessage(
        senderPhone,
        'Utilisateur introuvable',
      );
      return;
    }
    await this.firestore.resetHistory(user);
    let message = '';
    if (userSpeaksFrench(user.language)) {
      message = '_C\'est fait, parles moi_';
    } else if (userSpeaksLanguage(user.language, Language.RUSSIAN)) {
      message = '_Готово, говори со мной_';
    } else if (userSpeaksLanguage(user.language, Language.US)) {
      message = '_Done, talk to me_';
    }
    await this.waMessagingService.sendMessage(senderPhone, message);
  }


}


export function getCommandService() {
  return new CommandService();
}
