import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFunctions, type Functions } from 'firebase/functions';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

function requireEnv(name: keyof ImportMetaEnv): string {
  const v = import.meta.env[name];
  if (typeof v !== 'string' || v.trim() === '') {
    throw new Error(
      `Missing ${String(name)}. Vite only injects variables at build time. ` +
        'For Firebase Hosting (staging project), run `npm run build:staging` and ensure `.env.staging` or `.env.staging.local` has the Web app config from Firebase Console → Project settings → Your apps. ' +
        'Using plain `npm run build` loads `.env.production`, which is often empty until production is configured.'
    );
  }
  return v.trim();
}

const firebaseConfig = {
  apiKey: requireEnv('VITE_FIREBASE_API_KEY'),
  authDomain: requireEnv('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: requireEnv('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: requireEnv('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: requireEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: requireEnv('VITE_FIREBASE_APP_ID'),
};

export const app: FirebaseApp = initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export const storage: FirebaseStorage = getStorage(app);

/** Callable functions region must match deployment (see Firebase Console → Functions). */
const functionsRegion =
  (import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION as string | undefined)?.trim() || 'us-central1';
export const functions: Functions = getFunctions(app, functionsRegion);

export const env = (import.meta.env.VITE_FIREBASE_ENV as string) || 'staging';
