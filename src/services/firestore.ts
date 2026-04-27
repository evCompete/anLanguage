import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  type Firestore,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type { Entry } from '../types';
import { UNSPECIFIED_LANGUAGE_ROUTE } from '../types';
import { mapFirestoreEntry } from '../utils/mapFirestoreEntry';

const ENTRIES_COLLECTION = 'entries';

function getEntriesCollection(firestore?: Firestore) {
  return collection(firestore ?? db, ENTRIES_COLLECTION);
}

export async function getEntryBySlug(slug: string, language?: string): Promise<Entry | null> {
  const constraints = [where('slug', '==', slug)];
  const lang = language?.trim();
  if (lang && lang !== UNSPECIFIED_LANGUAGE_ROUTE) {
    constraints.push(where('language', '==', lang));
  }
  const q = query(getEntriesCollection(), ...constraints);
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const docSnap = snapshot.docs[0];
  return mapFirestoreEntry(docSnap.id, docSnap.data());
}

export async function getEntries(): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapFirestoreEntry(d.id, d.data()));
}

export async function getEntriesByLanguage(language: string): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    where('language', '==', language),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapFirestoreEntry(d.id, d.data()));
}

export async function createEntry(entry: Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  if (!entry.language?.trim()) {
    throw new Error('Language is required.');
  }
  const ref = await addDoc(getEntriesCollection(), {
    ...entry,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return ref.id;
}

export async function updateEntry(id: string, updates: Partial<Omit<Entry, 'id' | 'createdAt'>>): Promise<void> {
  if (updates.language !== undefined && !updates.language.trim()) {
    throw new Error('Language is required.');
  }
  const ref = doc(db, ENTRIES_COLLECTION, id);
  await updateDoc(ref, {
    ...updates,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteEntry(id: string): Promise<void> {
  await deleteDoc(doc(db, ENTRIES_COLLECTION, id));
}

export async function getEntriesByTag(tag: string): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    where('tags', 'array-contains', tag)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapFirestoreEntry(d.id, d.data()));
}

export async function getEntriesByType(type: Entry['type']): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    where('type', '==', type)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapFirestoreEntry(d.id, d.data()));
}

export async function getEntriesCreatedBy(uid: string): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    where('createdBy', '==', uid),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapFirestoreEntry(d.id, d.data()));
}
