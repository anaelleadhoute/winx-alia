import { buttonsTexts, isLanguageTemplateResponse, meta_templates } from '../models/meta-templates';
import { UserSubscription } from '../models/Subscription';
import { Language, User, UserFlags, userHasFlag } from '../models/User';
import { templates } from '../templates/messages.templates';

import { getMessagesForPregeneratedLinks } from './prompts';
import { saveStat } from './stats.service';

import { generateUID, getPhone } from './utils';
import { WaMessage } from '../models/meta-messages';
import { ContactService } from './contacts.service';
import { WaContact } from '../models/contact';
import { OnboardingService } from './onboarding.service';
import { isPrechargedMessage, preChargedMessages } from '../models/pre-charged-messages';
import { getWhatsAppMessagingService } from './whatsapp-messaging.service';
import { getFirestoreService } from './firestore.service';
import { CommandType, getCommandService } from './commands.service';
import { getDocumentGenerator } from './document-generator.service';
import { getPdfService } from './pdf.service';
import { PdfJobPayload } from '../models/pdf-job';


class WebhookHandlerService {

  private waMessagingService = getWhatsAppMessagingService();
  private firestore = getFirestoreService();
  private commandService = getCommandService();
  private documentGenerator = getDocumentGenerator();

  async handleOnboardingFlow(user: User, message: any) {
    const buttonClicked = message.button?.text?.replace(/\s/g, '')?.trim();
    const onboardingService = new OnboardingService();
    await onboardingService.onboardUser(user, buttonClicked);
  }

  async handleUserMessage(
    user: User,
    message: WaMessage,
    phone: string,
    intent: string | undefined,
  ) {

    if (message.type === 'text' && !!message.text) {
      if (intent && this.commandService.isValidCommand(intent as CommandType)) {
        await this.commandService.handleMetaBotCommands(intent, user);
      } else {
        await this.waMessagingService.handleMetaTextRequest(intent!, user, phone);
      }
    }

    if (message.type === 'image' && !!message.image) {
      const { id } = message.image;
      let imageURL = await this.waMessagingService.getMetaMediaURL(id);
      if (imageURL) {
        await this.waMessagingService.handleMetaImage(imageURL, user, intent?.trim());
      }
    }

    if (message.type === 'audio' && !!message.audio) {
      let audioURL = await this.waMessagingService.getMetaMediaURL(message.audio.id);
      if (audioURL) {
        await this.waMessagingService.handleMetaAudio(audioURL, user);
      }
    }

    if (message.type === 'document' && message.document) {
      const { id, mime_type, filename, caption } = message.document;
      const isPdf = mime_type === 'application/pdf' || filename?.toLowerCase().endsWith('.pdf');
      if (isPdf) {
        const payload: PdfJobPayload = {
          type: 'pdf',
          userId: phone,
          mediaId: id,
          mimeType: mime_type ?? 'application/pdf',
          filename,
          languageHint: 'he',
          userLanguage: user.language ?? Language.FRENCH,
          caption: caption ?? intent,
        };
        await this.waMessagingService.sendMessage(phone, 'Reçu ✅ je traite le PDF, ça peut prendre quelques secondes.');
        await getPdfService().processPdfJob(payload);
        return;
      }
    }

    if (message.type === 'interactive') {
      await this.handleInteractiveMessage(user, message, phone);
      return;
    }

    if (message.type === 'contacts') {
      const contactService = new ContactService();
      const contact = message.contacts[0] as WaContact;
      const contactDto = await contactService.createContact(contact);
      await contactService.sendContactToAdmins(contactDto);
      await this.waMessagingService.sendMessage(phone, '👍🏻');
      return;
    }
  }

  async handleInteractiveMessage(
    user: User,
    message: WaMessage,
    phone: string,
  ) {
    const {
      profession,
      location,
      screen_0_Titre_du_document_0,
      screen_0_Dtails_importants_1,
    } = JSON.parse(message.interactive.nfm_reply.response_json);

    if (screen_0_Titre_du_document_0 && screen_0_Dtails_importants_1) {
      const response = await this.documentGenerator.generateDocument(
        screen_0_Titre_du_document_0,
        screen_0_Dtails_importants_1,
      );
      await this.waMessagingService.sendMessage(phone, response);
      await this.firestore.upsertUser(user.phone, {
        messages: [
          ...(user.messages || []),
          {
            role: 'user',
            content: `Génère un document intitulé: ${screen_0_Titre_du_document_0} avec les détails suivants: ${screen_0_Dtails_importants_1}`,
          },
          { role: 'assistant', content: response },
        ],
      });
    } else {
      const contactService = new ContactService();
      let { result, length } = await contactService.getListingsByIdAndLocation(
        profession,
        location,
      );
      result =
        result.length > 0
          ? result
          : `_Aucun professionnel trouvé_, \nun humain des équipes d'Alia a été notifié.\nLa liste sera à jour sous 24h`;
      await this.waMessagingService.sendMessage(phone, result);

      const listingType = await contactService.getListingCategoryById(profession);

      if (listingType && listingType.friendlyName) {
        const notification = `business search: ${listingType.friendlyName
          } in ${location || 'Tout Israel'},\nresults: ${length},\nuser: wa.me/${getPhone(
            user.phone,
          )}`;

        await this.waMessagingService.notifyAdmins(notification);

        const id = generateUID();

        await this.firestore.saveListingSearch({
          userId: user.phone,
          profession,
          location: location || 'Tout Israel',
          results: length,
          id,
        });
      }
    }
  }

  async handleNewUserFlow(
    contacts: WaContact[],
    message: WaMessage,
    phone: string,
  ) {
    const text = message.text?.body;

    const onboardingService = new OnboardingService();

    if (text && isPrechargedMessage(text) !== -1) {
      const index = isPrechargedMessage(text);

      const { language } = preChargedMessages[index];

      const user = new User(
        {
          name: contacts[0]?.profile?.name,
          language,
          phone: `whatsapp:+${phone}`,
        },
        UserSubscription.trial,
        language,
      );

      await this.waMessagingService.sendMessage(phone, getMessagesForPregeneratedLinks(language)!);

      await this.firestore.upsertUser(user.phone, user);

      await this.waMessagingService.alertAdmins(user);
    } else {
      // button clicked
      const buttonClicked = message.button?.text?.replace(/\s/g, '').trim().toLowerCase();
      if (buttonClicked) {
        // step 1: picks language
        if (isLanguageTemplateResponse(buttonClicked)) {
          let language = Language.US;
          if (buttonClicked.includes(buttonsTexts.russian)) {
            language = Language.RUSSIAN;
          } else if (buttonClicked.includes(buttonsTexts.french)) {
            language = Language.FRENCH;
          }
          // shouldEnboard: true
          const newUser = await this.waMessagingService.createNewMetaUser(
            phone,
            UserSubscription.trial,
            contacts[0]?.profile?.name,
            language,
          );

          await onboardingService.onboardUser(newUser);
        }
      } else {
        // basic template is defined as french on meta side.
        await this.waMessagingService.sendTemplate(phone, meta_templates.pick_language, Language.FRENCH);
      }
    }
    await saveStat('users');
  }

  async sendNoMoreCreditAlert(user: User) {
    await this.waMessagingService.sendMessage(user.phone, templates.noMoreCredit(user.language)!);

    if (!userHasFlag(user, UserFlags.NO_MORE_CREDIT)) {
      return this.firestore.updateUserFlag(user, UserFlags.NO_MORE_CREDIT);
    }

    return;
  }

}

export function getWebhookHandlerService() {
  return new WebhookHandlerService();
}
