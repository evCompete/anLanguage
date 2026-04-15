import { useState, useEffect } from 'react';
import type { UserListEntry } from '../types';
import { listUserProfiles } from '../services/usersDirectory';

export function useAllUsers(isAdmin: boolean): {
  users: UserListEntry[];
  loading: boolean;
  error: Error | null;
} {
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [loading, setLoading] = useState(() => isAdmin);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      const id = requestAnimationFrame(() => {
        setUsers([]);
        setLoading(false);
        setError(null);
      });
      return () => cancelAnimationFrame(id);
    }

    let cancelled = false;

    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await listUserProfiles();
        if (!cancelled) {
          setUsers(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error(String(err)));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  return { users, loading, error };
}
