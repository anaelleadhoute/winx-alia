import { cleanObject, generateUID } from '../services/utils';

export interface WaContact {
  name: {
    formatted_name: string; // The full name as displayed
    first_name?: string;
    last_name?: string;
    middle_name?: string;
    suffix?: string;
    prefix?: string;
  };
  profile: {
    name: string; // The name as it appears on the user's profile
  };
  phones?: {
    phone: string; // The actual phone number string
    type?: string; // e.g., "CELL", "WORK", "HOME"
    wa_id?: string; // The WhatsApp ID (if this number is on WA)
  }[];
  emails?: {
    email: string;
    type?: string; // e.g., "WORK"
  }[];
  org?: {
    company?: string;
    department?: string;
    title?: string;
  };
  addresses?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
    country_code?: string;
    type?: string; // e.g., "HOME", "WORK"
  }[];
  urls?: {
    url: string;
    type?: string;
  }[];
  birthday?: string; // YYYY-MM-DD format
}

// this is the contact object we'll keep on the database.

export class Contact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string[];
  url?: string;
  validatedByAliaTeam: boolean;
  numberOfClicks: number;
  categoryId: string;
  description?: string;

  constructor(
    { name, phones, emails, addresses, urls }: WaContact,
    categoryId: string,
  ) {
    this.id = generateUID();
    this.name = this.getName(name);
    this.phone = phones?.[0].phone!;
    this.email = emails?.[0].email;
    this.city = addresses?.map(({ city }) => city!).filter((v) => !!v) || [];
    this.url = urls?.[0].url;
    this.validatedByAliaTeam = false;
    this.numberOfClicks = 0;
    this.categoryId = categoryId;
  }

  private getName(name: WaContact['name']) {
    return name.formatted_name || `${name.first_name} ${name.last_name}`;
  }

  // returns the clean data. does JSON.parse(Json.stringfy) because firebase does not accept object that are class instances
  toDto(): Contact {
    const cleanedObject = cleanObject(this);
    return JSON.parse(JSON.stringify(cleanedObject));
  }
}

export type ContactQuery = {
  profession: string;
  location: string;
  userId?: string;
  results?: number;
  id: string;
};

export type ContactCategory = {
  id: string;
  command: string;
  friendlyName: string;
  parentCategory: string;
};
