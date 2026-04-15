import { useState, useEffect } from 'react';
import type { Entry } from '../types';
import { getEntryBySlug } from '../services/firestore';

export function useEntryBySlug(
  slug: string,
  language?: string
): { entry: Entry | null; loading: boolean; error: Error | null } {
  const [entry, setEntry] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!slug) {
      const id = requestAnimationFrame(() => {
        setEntry(null);
        setLoading(false);
        setError(null);
      });
      return () => cancelAnimationFrame(id);
    }

    let cancelled = false;

    getEntryBySlug(slug, language)
      .then((data) => {
        if (!cancelled) setEntry(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, language]);

  return { entry, loading, error };
}
