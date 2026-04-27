import { useState, useEffect, useCallback } from 'react';
import type { UserListEntry } from '../types';
import { listUserProfiles } from '../services/usersDirectory';

export function useAllUsers(isAdmin: boolean): {
  users: UserListEntry[];
  loading: boolean;
  error: Error | null;
  refetch: () => void;
} {
  const [users, setUsers] = useState<UserListEntry[]>([]);
  const [loading, setLoading] = useState(() => isAdmin);
  const [error, setError] = useState<Error | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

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
  }, [isAdmin, refreshKey]);

  return { users, loading, error, refetch };
}
