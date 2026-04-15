import { useState, useEffect } from 'react';
import type { Entry } from '../types';
import { getEntriesCreatedBy } from '../services/firestore';

export function useMyEntries(uid: string | undefined): {
  entries: Entry[];
  loading: boolean;
  error: Error | null;
} {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(() => Boolean(uid));
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) {
      const id = requestAnimationFrame(() => {
        setEntries([]);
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
        const data = await getEntriesCreatedBy(uid);
        if (!cancelled) {
          setEntries(data);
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
  }, [uid]);

  return { entries, loading, error };
}
