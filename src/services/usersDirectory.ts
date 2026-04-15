import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import type { UserListEntry, UserRole } from '../types';

const USERS_COLLECTION = 'users';

function serializeTime(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') return value;
  return '';
}

function coerceRole(value: unknown): UserRole {
  if (value === 'admin' || value === 'contributor' || value === 'viewer') {
    return value;
  }
  return 'viewer';
}

/** Lists all Firestore user profiles. Call only when the signed-in user is an admin (see Firestore rules). */
export async function listUserProfiles(): Promise<UserListEntry[]> {
  const snapshot = await getDocs(collection(db, USERS_COLLECTION));
  const rows: UserListEntry[] = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      email: typeof data.email === 'string' ? data.email : null,
      role: coerceRole(data.role),
      createdAt: serializeTime(data.createdAt),
    };
  });
  rows.sort((a, b) => (a.email ?? a.id).localeCompare(b.email ?? b.id, undefined, { sensitivity: 'base' }));
  return rows;
}
