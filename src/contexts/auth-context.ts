import { createContext } from 'react';
import type { User } from 'firebase/auth';
import type { UserRole } from '../types';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** Firestore `users/{uid}.role`; null if missing or signed out */
  role: UserRole | null;
  /** True after the user profile doc has been read (or there is no signed-in user). */
  profileReady: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** @deprecated Use canUploadEntry — kept for gradual migration; means "signed in" */
  isContributor: boolean;
  /** Admin or contributor (may create/upload per Firestore rules). */
  canUploadEntry: boolean;
  isAdmin: boolean;
  /** Admin may edit/delete any entry; contributors only entries they created. */
  canManageEntry: (createdBy: string) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
