import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';

function getEnv(): string {
  return import.meta.env.VITE_FIREBASE_ENV ?? 'staging';
}

export async function uploadAudioFile(entryId: string, file: File): Promise<string> {
  const env = getEnv();
  const path = `${env}/audio/${entryId}/${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function uploadVideoFile(entryId: string, file: File): Promise<string> {
  const env = getEnv();
  const path = `${env}/video/${entryId}/${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}
