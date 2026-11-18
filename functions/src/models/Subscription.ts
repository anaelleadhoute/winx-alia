export enum UserSubscription {
  trial = 'trial',
  unlimited = 'unlimited',
  yearly = 'yearly_unlimited',
}

export const usageByPlan = {
  [UserSubscription.trial]: { text: 15, images: 3, voices: 0, price: 0 },
  [UserSubscription.unlimited]: {
    price: 29.99,
    productId: 'prod_QGabdTflwEEVAE',
    paymentLink: 'https://buy.stripe.com/8wM5lI5ZDaRwbsIcMY',
  },
  [UserSubscription.yearly]: {
    price: 299.99,
    productId: 'prod_QGac4jx5Y7CQ2l',
    paymentLink: 'https://buy.stripe.com/8wMbK6gEh6Bg9kAeV7',
  },
};
