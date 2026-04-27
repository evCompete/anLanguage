import { httpsCallable } from 'firebase/functions';
import { functions } from '../config/firebase';
import type { UserRole } from '../types';

const setUserRoleCallable = httpsCallable<
  { targetUid: string; role: UserRole },
  { ok: boolean }
>(functions, 'setUserRole');

export async function setUserRoleRemote(targetUid: string, role: UserRole): Promise<void> {
  const result = await setUserRoleCallable({ targetUid, role });
  if (!result.data?.ok) {
    throw new Error('Role update did not complete.');
  }
}
