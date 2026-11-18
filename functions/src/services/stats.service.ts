import { FieldValue } from 'firebase-admin/firestore';
import { getFirestoreService } from '../services/firestore.service';


const { db } = getFirestoreService();

export type StatEventType =
  | 'voice'
  | 'text'
  | 'image'
  | 'purchase'
  | 'reset'
  | 'users'
  | 'stop'
  | 'paid-customers';

export function saveStat(event: StatEventType) {
  return db
    .collection('stats')
    .doc('totals')
    .update({ [event]: FieldValue.increment(1) });
}
