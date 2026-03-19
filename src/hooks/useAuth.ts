import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { subscribeToAuthState } from '../services/auth';

export function useAuth(): { user: User | null; loading: boolean } {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((authUser) => {
      setUser(authUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { user, loading };
}
