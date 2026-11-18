import { cleanObject, generateUID } from './utils';
import { DB_COLLECTIONS_IDS } from '../environement';
import { customerSupportPhone } from '../models/phones';
import { Contact, ContactCategory, WaContact } from '../models/contact';
import { getFirestoreService } from './firestore.service';
import { getWhatsAppMessagingService } from './whatsapp-messaging.service';

export class ContactService {
  private firestore = getFirestoreService();
  private waMessagingService = getWhatsAppMessagingService();

  async createContact(contact: WaContact): Promise<Contact> {
    const dto = new Contact(contact, '').toDto();

    await this.firestore.db.collection(DB_COLLECTIONS_IDS.listings).doc(dto.id).set(cleanObject(dto));

    return dto;
  }

  async updateContact(contact: Partial<Contact>) {
    return this.firestore.db
      .collection(DB_COLLECTIONS_IDS.listings)
      .doc(contact.id!)
      .update(cleanObject(contact));
  }

  async deleteContact(contactId: string) {
    return this.firestore.db.collection(DB_COLLECTIONS_IDS.listings).doc(contactId).delete();
  }

  async getContacts(): Promise<Contact[]> {
    const ref = this.firestore.db.collection(DB_COLLECTIONS_IDS.listings);
    const snap = await ref.get();

    return snap.docs.map((doc) => doc.data() as Contact);
  }

  async getListingCategories(): Promise<Contact[]> {
    return (
      await this.firestore.db.collection(DB_COLLECTIONS_IDS.businessCategories).get()
    ).docs.map((doc) => doc.data() as Contact);

  }

  async getContact(contactId: string): Promise<Contact> {
    const ref = this.firestore.db.collection(DB_COLLECTIONS_IDS.listings).doc(contactId);
    return (await ref.get()).data() as Contact;
  }

  async sendContactToAdmins(contact: Contact): Promise<void> {
    const text = `https://wa.me/${contact.phone}?text=Salut ${contact.name}, je travail pour Alia.

  Un de nos utilisateur nous a recommendé votre contact, je voudrais juste valider quelques infos avec vous c'est ok ?`;

    const message = `New contact: ${contact.name} 
 ${contact.phone}
 ${contact.city}
${contact.email}, 

Link:
${encodeURI(text)}`;

    return this.waMessagingService.sendMessage(customerSupportPhone, message);
  }


  async getListingsById(id: string): Promise<Contact[]> {
    const ref = await this.firestore.db
      .collection(DB_COLLECTIONS_IDS.listings)
      .where('categoryId', '==', id)
      .get();

    return ref.docs.map((doc) => doc.data()) as Contact[];
  }

  async getListingCategoryById(id: string): Promise<ContactCategory> {
    return (
      await this.firestore.db.collection(DB_COLLECTIONS_IDS.businessCategories).doc(id).get()
    ).data() as ContactCategory;
  }

  async getListingsByIdAndLocation(
    id: string,
    location?: string,
  ): Promise<{ result: string; length: number }> {
    const listings = await this.getListingsById(id);

    let result = '';

    const allIsrael = location === 'Tout Israel' || !location;

    const filteredList = allIsrael
      ? listings
      : listings.filter((listing) => (listing.city || ['']).includes(location));

    filteredList.forEach((listing) => {
      result += `*${listing.name}*\n${listing.description || ''}\nContact WhatsApp: wa.me/${listing.phone}\n\n`;
    });

    return { result, length: filteredList.length };
  }
}
