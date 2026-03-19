import { useState, useEffect } from 'react';
import type { Language } from '../types';
import { getLanguages } from '../services/languages';

export function useLanguages(): {
  languages: Language[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
} {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getLanguages();
      setLanguages(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  return { languages, loading, error, refetch: fetch };
}
