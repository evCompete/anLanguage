import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import * as functions from 'firebase-functions/v1';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineString } from 'firebase-functions/params';

initializeApp();
const db = getFirestore();

/** New signups get this role unless FIRST_ADMIN_EMAIL matches (then they become admin). Contributor is never the default: only an admin may promote a user via setUserRole. */
const defaultNewUserRole = defineString('DEFAULT_NEW_USER_ROLE', {
  default: 'viewer',
  description: 'viewer | contributor | admin — applied on first signup (use viewer; contributor only via admin)',
});

/** If set, this exact email (case-insensitive) always gets admin on signup. */
const firstAdminEmail = defineString('FIRST_ADMIN_EMAIL', {
  default: '',
  description: 'Optional bootstrap: this email becomes admin on first signup',
});

type UserRole = 'admin' | 'contributor' | 'viewer';

function parseRole(value: string): UserRole {
  if (value === 'admin' || value === 'contributor' || value === 'viewer') {
    return value;
  }
  return 'viewer';
}

function resolveRoleOnSignup(email: string | undefined): UserRole {
  const em = (email ?? '').toLowerCase().trim();
  const adminEm = firstAdminEmail.value().toLowerCase().trim();
  if (adminEm.length > 0 && em === adminEm) {
    return 'admin';
  }
  const fromParam = parseRole(defaultNewUserRole.value());
  // Contributor is never assigned on signup, even if DEFAULT_NEW_USER_ROLE is misconfigured.
  if (fromParam === 'contributor') {
    return 'viewer';
  }
  return fromParam;
}

/**
 * When a Firebase Auth user is created, create Firestore users/{uid}.
 * Storage rules read this document; clients cannot write it (see firestore.rules).
 */
export const onAuthUserDocumentCreate = functions.auth.user().onCreate(async (user) => {
  if (!user.uid) {
    return;
  }

  const role = resolveRoleOnSignup(user.email);
  const ref = db.collection('users').doc(user.uid);

  const snap = await ref.get();
  if (snap.exists) {
    return;
  }

  await ref.set({
    email: user.email ?? null,
    role,
    createdAt: FieldValue.serverTimestamp(),
  });
});

/**
 * Admins only: set another user's role (viewer / contributor / admin).
 * Call from the app with httpsCallable after you add a thin client helper.
 */
export const setUserRole = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in required.');
  }

  const callerSnap = await db.collection('users').doc(request.auth.uid).get();
  if (!callerSnap.exists || callerSnap.data()?.role !== 'admin') {
    throw new HttpsError('permission-denied', 'Admins only.');
  }

  const { targetUid, role } = request.data as { targetUid?: unknown; role?: unknown };
  if (typeof targetUid !== 'string' || targetUid.length === 0) {
    throw new HttpsError('invalid-argument', 'targetUid is required.');
  }
  if (role !== 'viewer' && role !== 'contributor' && role !== 'admin') {
    throw new HttpsError('invalid-argument', 'role must be viewer, contributor, or admin.');
  }

  await db.collection('users').doc(targetUid).set(
    {
      role,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: request.auth.uid,
    },
    { merge: true },
  );

  return { ok: true };
});
