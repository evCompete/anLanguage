import { createContext, useCallback } from 'react';
import type { User } from 'firebase/auth';
import { signIn, signOut } from '../services/auth';
import { useAuth } from '../hooks/useAuth';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  isContributor: boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { user, loading } = useAuth();

  const handleSignIn = useCallback(async (email: string, password: string) => {
    await signIn(email, password);
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut();
  }, []);

  const isContributor = !!user;

  const value: AuthContextValue = {
    user,
    loading,
    signIn: handleSignIn,
    signOut: handleSignOut,
    isContributor,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
