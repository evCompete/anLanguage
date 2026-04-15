/** Matches Firestore `users/{uid}.role` (set by backend / Console). */
export type UserRole = 'admin' | 'contributor' | 'viewer';

/** Public directory row for admins (from `users` collection). */
export interface UserListEntry {
  id: string;
  email: string | null;
  role: UserRole;
  createdAt: string;
}
