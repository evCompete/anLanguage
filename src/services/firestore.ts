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
import { DEFAULT_LANGUAGE_SLUG } from '../types';

const ENTRIES_COLLECTION = 'entries';

function getEntriesCollection(firestore?: Firestore) {
  return collection(firestore ?? db, ENTRIES_COLLECTION);
}

export async function getEntryBySlug(slug: string, language?: string): Promise<Entry | null> {
  const constraints = [where('slug', '==', slug)];
  if (language) constraints.push(where('language', '==', language));
  const q = query(getEntriesCollection(), ...constraints);
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const data = snapshot.docs[0].data();
  return {
    id: snapshot.docs[0].id,
    ...data,
    language: data.language ?? DEFAULT_LANGUAGE_SLUG,
    createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? data.updatedAt,
  } as Entry;
}

export async function getEntries(): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      language: data.language ?? DEFAULT_LANGUAGE_SLUG,
      createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt,
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? data.updatedAt,
    } as Entry;
  });
}

export async function getEntriesByLanguage(language: string): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    where('language', '==', language),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      language: data.language ?? DEFAULT_LANGUAGE_SLUG,
      createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt,
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? data.updatedAt,
    } as Entry;
  });
}

export async function createEntry(entry: Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const ref = await addDoc(getEntriesCollection(), {
    ...entry,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return ref.id;
}

export async function updateEntry(id: string, updates: Partial<Omit<Entry, 'id' | 'createdAt'>>): Promise<void> {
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
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      language: data.language ?? DEFAULT_LANGUAGE_SLUG,
      createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt,
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? data.updatedAt,
    } as Entry;
  });
}

export async function getEntriesByType(type: Entry['type']): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    where('type', '==', type)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      language: data.language ?? DEFAULT_LANGUAGE_SLUG,
      createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt,
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? data.updatedAt,
    } as Entry;
  });
}

export async function getEntriesCreatedBy(uid: string): Promise<Entry[]> {
  const q = query(
    getEntriesCollection(),
    where('createdBy', '==', uid),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      language: data.language ?? DEFAULT_LANGUAGE_SLUG,
      createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt,
      updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? data.updatedAt,
    } as Entry;
  });
}
