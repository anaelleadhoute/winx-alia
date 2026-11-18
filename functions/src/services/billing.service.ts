import { UserSubscription } from '../models/Subscription';
import { Language, User } from '../models/User';

import { isShabbath } from './shabbath.service';
import { saveStat } from './stats.service';
import { adminPhone, benPhone } from '../models/phones';
import { getPhone } from './utils';
import { getWhatsAppMessagingService } from './whatsapp-messaging.service';
import { getFirestoreService } from './firestore.service';
import { templates } from '../templates/messages.templates';

type PaymentRequest = {
  phone: string;
  amount: string;
  email: string;
  invoice: string;
  name: string;
};

export class BillingService {
  private whatsappMessagingService = getWhatsAppMessagingService();
  private firestore = getFirestoreService();

  async billUser(body: PaymentRequest) {
    let { phone, amount, email, invoice, name } = body;
    phone = `whatsapp:${phone!}`;
    let user = await this.firestore.get<User>(phone);
    if (!user) {
      user = new User(
        { phone, name, email },
        UserSubscription.unlimited,
        Language.FRENCH,
      );
      await this.firestore.upsertUser(user.phone, user);
    }

    await saveStat('paid-customers');
    if (user.planName === UserSubscription.trial || !user.planName) {
      await this.firestore.upsertUser(phone, {
        planName: UserSubscription.unlimited,
        paymentTime: new Date().getTime(),
      });

      const adminMessage =
        `_B"H_\n` +
        `🎉 *New Customer*\n` +
        `━━━━━━━━━━━━━━\n` +
        `👤 *Name:* ${name}\n` +
        `📧 *Email:* ${email}\n` +
        `📱 *Phone:* ${phone}\n` +
        `💰 *Amount:* ${amount}\n` +
        `🕯️ *Shabbath:* ${isShabbath() ? 'Yes' : 'No'}\n` +
        `━━━━━━━━━━━━━━\n` +
        `🧾 *Invoice:*\n${invoice}`;


      return Promise.all([
        this.whatsappMessagingService.sendMessage(getPhone(user.phone), templates.postPurchase(invoice, user.language)),
        this.whatsappMessagingService.sendMessage(getPhone(adminPhone), adminMessage),
        this.whatsappMessagingService.sendMessage(getPhone(benPhone), adminMessage),
      ])
    }
  }
}



export function getBillingService() {
  return new BillingService();
}
