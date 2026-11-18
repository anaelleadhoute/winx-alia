import { ChangeValue, MetaWebhookEvent, WaMessage } from '../models/meta-messages';
import { UserSubscription } from '../models/Subscription';
import { getPhone, noAwait, userShouldPay } from './utils';
import { getWhatsAppMessagingService } from './whatsapp-messaging.service';
import { getWebhookHandlerService } from './webhook-handlers.service';
import { getFirestoreService } from './firestore.service';
import { initUserConversation, shouldResetHistory, User } from '../models/User';
import { getConversationArchiver } from './conversation-archiver.service';
import { customerSupportPhone } from '../models/phones';

export class WebhookService {
  private waMessagingService = getWhatsAppMessagingService();
  private webhookHandlerService = getWebhookHandlerService();
  private firestore = getFirestoreService();
  private conversationArchiverService = getConversationArchiver();

  async handleWhatsAppWebhook({ object, entry }: MetaWebhookEvent): Promise<any> {
    if (object !== 'whatsapp_business_account') {
      return { status: 'ignored' };
    }

    const allMessages: Array<{ message: WaMessage; contacts: any[] }> = [];

    // Collect all messages
    for (const changes of entry) {
      for (const change of changes.changes) {
        if (!change.value?.messages) continue;

        const { contacts, messages } = change.value as ChangeValue;

        for (const message of messages) {
          allMessages.push({ message, contacts: contacts || [] });
        }
      }
    }

    if (allMessages.length === 0) {
      return { status: 'no_messages' };
    }

    // Process all messages in parallel
    const results = await Promise.allSettled(
      allMessages.map(({ message, contacts }) =>
        this.processMessage(message, contacts),
      ),
    );

    // Log results
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    return {
      status: 'completed',
      total: allMessages.length,
      successful,
      failed,
    };
  }

  async processMessage(message: WaMessage, contacts: any[]): Promise<void> {
    const phone = message.from.replace(/\s/g, '').replace('.', '');

    // Start recurring typing indicator
    const stopTyping = this.startRecurringTypingIndicator(message.id);

    try {
      const userId = `whatsapp:+${phone}`;

      // Fetch user
      let user = await this.firestore.get<User>(userId);

      // Handle new user
      if (!user) {
        await this.webhookHandlerService.handleNewUserFlow(contacts, message, phone);
        return;
      }

      // Handle blocked user
      if (user.blocked) {
        await this.waMessagingService.sendMessage(phone, '_Oups technical error_');
        return;
      }

      // Handle payment required
      if (userShouldPay(user)) {
        await Promise.all([
          this.webhookHandlerService.sendNoMoreCreditAlert(user),
          this.firestore.upsertUser(user.phone, {
            firstPaymentDueAlertTime: Date.now(),
          }),
        ]);
        return;
      }

      // Handle onboarding
      if (user.shouldOnboard) {
        await this.webhookHandlerService.handleOnboardingFlow(user, message);
        return;
      }

      let messageCopy = [...user.messages];

      const resetHistory = shouldResetHistory(user.messages);

      if (resetHistory) {
        user.messages = initUserConversation(user.language!);
      }

      user = this.prepareUserUpdates(user, contacts);

      // Handle message based on type (text/image/audio)
      await this.webhookHandlerService.handleUserMessage(user, message, phone, message.text?.body);

      if (resetHistory) {
        await this.conversationArchiverService.archiveConversation(messageCopy, user.phone);
      }

    } catch (error) {
      console.error('Error processing message:', message.id, error);

      // Send error message to user
      noAwait([
        this.waMessagingService.sendMessage(
          phone,
          `_Sorry, something went wrong. Please contact support: ${getPhone(
            customerSupportPhone,
          )}._`
        ),
      ]);

      throw error;
    } finally {
      // Always stop typing indicator when done
      stopTyping();
    }
  }

  // Helper: Start recurring typing indicator
  private startRecurringTypingIndicator(messageId: string): () => void {
    let intervalId: NodeJS.Timeout | null = null;
    let stopped = false;

    // Send first typing indicator immediately
    this.waMessagingService.setTypingIndicator(messageId).catch(() => { });

    // Refresh typing indicator every 25 seconds (before 30s timeout)
    intervalId = setInterval(() => {
      if (!stopped) {
        this.waMessagingService.setTypingIndicator(messageId).catch(() => { });
      }
    }, 28500);

    // Return cleanup function
    return () => {
      stopped = true;
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };
  }

  // Helper: Prepare user data updates
  private prepareUserUpdates(user: User, contacts: any[]): User {
    user.lastSeen = Date.now();

    if (!user.planName) {
      user.planName = UserSubscription.trial;
    }

    if (!user.promptVersion) {
      user.promptVersion = '1.0';
      user.messages = initUserConversation(user.language);
    }

    if (shouldResetHistory(user.messages)) {
      user.messages = initUserConversation(user.language!);
    }

    const profileName = contacts?.[0]?.name;
    if (profileName && profileName !== user.name) {
      user.name = profileName;
    }

    return user;
  }

}

export function getWebhookService() {
  return new WebhookService();
}
