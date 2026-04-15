import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase';
import type { EntryType } from '../types';

function getEnv(): string {
  return import.meta.env.VITE_FIREBASE_ENV ?? 'staging';
}

function storagePathFromDownloadUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname !== 'firebasestorage.googleapis.com') return null;
    const bucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined;
    if (!bucket || !u.pathname.includes(`/b/${bucket}/o/`)) return null;
    const match = u.pathname.match(/\/o\/(.+)/);
    if (!match) return null;
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

function isDeletableMediaPath(path: string): boolean {
  const env = getEnv();
  return (
    path.startsWith(`${env}/audio/`) ||
    path.startsWith(`${env}/video/`) ||
    path.startsWith(`${env}/image/`)
  );
}

async function deleteObjectAtPath(path: string): Promise<void> {
  const storageRef = ref(storage, path);
  try {
    await deleteObject(storageRef);
  } catch (err: unknown) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code: string }).code)
        : '';
    if (code === 'storage/object-not-found') return;
    throw err;
  }
}

/** Deletes one file from Storage using its download URL. No-op for non-bucket or non-media paths. */
export async function deleteFileByDownloadUrl(url: string): Promise<void> {
  const path = storagePathFromDownloadUrl(url);
  if (!path || !isDeletableMediaPath(path)) return;
  await deleteObjectAtPath(path);
}

/** Deletes Storage objects for the given download URLs (e.g. after removing them from an entry). */
export async function deleteFilesByDownloadUrls(urls: string[]): Promise<void> {
  const unique = [...new Set(urls.filter(Boolean))];
  await Promise.all(unique.map((url) => deleteFileByDownloadUrl(url)));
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

export async function uploadImageFile(entryId: string, file: File): Promise<string> {
  const env = getEnv();
  const path = `${env}/image/${entryId}/${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/** Uploads files for audio, video, or image entry types. */
export async function uploadMediaForEntry(
  type: EntryType,
  entryId: string,
  files: File[]
): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files) {
    if (type === 'audio') {
      urls.push(await uploadAudioFile(entryId, file));
    } else if (type === 'video') {
      urls.push(await uploadVideoFile(entryId, file));
    } else if (type === 'image') {
      urls.push(await uploadImageFile(entryId, file));
    }
  }
  return urls;
}
