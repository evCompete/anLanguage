import { useEffect, useMemo, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { signIn, signOut, signUp } from '../services/auth';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types';
import { AuthContext } from './auth-context';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { user, loading } = useAuth();
  const [role, setRole] = useState<UserRole | null>(null);
  /** Once Firestore profile has been read for `user.uid` (or cleared on sign-out). */
  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      return;
    }

    const uid = user.uid;
    const ref = doc(db, 'users', uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        const r = snap.exists() ? (snap.data().role as UserRole | undefined) : undefined;
        setRole(r ?? null);
        setProfileUserId(uid);
      },
      () => {
        setRole(null);
        setProfileUserId(uid);
      }
    );
    return () => {
      unsub();
      setRole(null);
      setProfileUserId(null);
    };
  }, [user]);

  const profileReady = user == null || (profileUserId !== null && profileUserId === user.uid);

  async function handleSignIn(email: string, password: string) {
    await signIn(email, password);
  }

  async function handleSignUp(email: string, password: string) {
    await signUp(email, password);
  }

  async function handleSignOut() {
    await signOut();
  }

  const isAdmin = role === 'admin';
  const canUploadEntry = Boolean(
    profileReady && user && role && (role === 'admin' || role === 'contributor')
  );

  const canManageEntry = useMemo(
    () => (createdBy: string) => {
      if (!user || !profileReady || !role) return false;
      if (role === 'admin') return true;
      if (role === 'contributor') return createdBy === user.uid;
      return false;
    },
    [user, profileReady, role]
  );

  const value = {
    user,
    loading,
    role,
    profileReady,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    isContributor: !!user,
    canUploadEntry,
    isAdmin,
    canManageEntry,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
