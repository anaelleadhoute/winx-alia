import { Entry, MessageType } from '../models/meta-messages';
import { DB_COLLECTIONS_IDS } from '../environement';
import { adminPhone, isAdminPhone } from '../models/phones';
import { getFirestoreService } from '../services/firestore.service';
import { getWhatsAppMessagingService } from '../services/whatsapp-messaging.service';
// NOTE: Do NOT import getWebhookService here - it creates a circular dependency
// webhook.service → test-env → webhook.service

export class TestEnv {
  private readonly mockWebhookPrefix = 'mock-webhook:';

  private firestore = getFirestoreService();
  private waMessagingService = getWhatsAppMessagingService();


  shouldSaveMock(phone: string, messageType: MessageType) {
    const saveTypes: MessageType[] = ['audio', 'image'];
    return isAdminPhone(phone) && saveTypes.includes(messageType);
  }

  saveMock(mockWebhook: Entry[], type: MessageType) {
    const docPath = `${this.mockWebhookPrefix}${type}`;

    return this.firestore.db
      .collection(DB_COLLECTIONS_IDS.mockEnvironment)
      .doc(docPath)
      .set({ mock: mockWebhook });
  }

  async test() {
    const mockCollectionQuery = await this.firestore.db
      .collection(DB_COLLECTIONS_IDS.mockEnvironment)
      .get();

    const mockedWebhooks = mockCollectionQuery.docs
      .map((doc) => ({ data: doc.data() as { mock: Entry[] }, id: doc.id }))
      .map(({ data: { mock }, id }) => {
        return {
          mockType: id.replace(this.mockWebhookPrefix, ''),
          // save entry as Array
          entry: mock,
          object: 'whatsapp_business_account',
        };
      });

    let resultLogs: { success: string[]; failure: string[] } = {
      success: [],
      failure: [],
    };

    for (let { object, entry, mockType } of mockedWebhooks) {
      try {
        // Lazy import to avoid circular dependency
        const { getWebhookService } = require('../services/webhook.service');
        const webhookService = getWebhookService();
        const times = await webhookService.handleWhatsAppWebhook({ object, entry });
        resultLogs.success.push(mockType);
        console.log(mockType, times);
      } catch (e: any) {
        console.log(JSON.stringify(e));
        resultLogs.failure.push(mockType);
      }
    }


    await this.waMessagingService.sendMessage(adminPhone, JSON.stringify(resultLogs));

    return resultLogs;
  }

}


export function getTestEnvService() {
  return new TestEnv();
}
