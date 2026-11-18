export const endpoints = {
  gpt: 'gpt',
  reset: 'reset',
  getHistory: 'get-history',
  createImage: 'create-image',
  switchAgent: 'switch-agent',
  createUser: '/create-user',
  business: {
    postPurchase: 'post-purchase',
  },
};

export const DB_COLLECTIONS_IDS = {
  users: 'users',
  stats: 'stats',
  listings: 'listings',
  marketing: 'marketing-states',
  listingSearches: 'listings-searches',
  businessCategories: 'business-categories',
  ambassadors: 'ambassadors',
  mockEnvironment: 'mock-environment',
  categorizedConversations: 'categorized-conversations',
};

export const CONSOLE_API = {
  listings: '/listings',
  listingCategories: '/listing-categories',
  upsertListing: '/upsert-listing',
  deleteListing: '/delete-listing',
  categorizedConversations: '/categorized-conversations',
};
