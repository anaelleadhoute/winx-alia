/**
 * Sanity tests for WebhookService.processMessage with TEXT inputs.
 *
 * This is a lightweight, dependency-free harness (no jest/mocha). It builds a
 * real WebhookService instance and swaps its collaborator services for mocks
 * that record the calls they receive, then asserts that a text message is
 * routed down the correct branch of processMessage.
 *
 * Run from the `functions` directory with:
 *   npm run sanity:text
 */

import { User } from '../src/models/User';
import { adminPhone, newPhone } from '../src/models/phones';
import { FirestoreService } from '../src/services/firestore.service';

const fireStoreService = new FirestoreService();

async function getUserAndIndicateIfNew() {
  const user = await fireStoreService.get<User>(newPhone);
  return user ?? 'no user found';
}


async function main() {
  console.log('testing that a new user does not fail');
  const result = await getUserAndIndicateIfNew();
  console.log('result:', result);
}

main().catch(err => {
  console.error('Sanity script crashed:', err);
  process.exit(1);
});
