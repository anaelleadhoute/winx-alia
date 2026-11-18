export type Embassador = {
  id: string;
  name: string;
  phone: string;
  createdAt: Date;
  clicks: EmbassadorClient[];
};

export type EmbassadorClient = {
  userId: string;
  time: number;
};
