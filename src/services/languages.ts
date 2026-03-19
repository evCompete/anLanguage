import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type { Language } from '../types';
import { slugify } from '../utils/slugify';
import { DEFAULT_LANGUAGE_SLUG, DEFAULT_LANGUAGE_NAME } from '../types';

const LANGUAGES_COLLECTION = 'languages';

function getLanguagesCollection() {
  return collection(db, LANGUAGES_COLLECTION);
}

export async function getLanguages(): Promise<Language[]> {
  const q = query(getLanguagesCollection(), orderBy('name', 'asc'));
  const snapshot = await getDocs(q);
  const languages = snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Language[];

  // Always include default language if not in collection (for first-time setup)
  const hasDefault = languages.some((l) => l.slug === DEFAULT_LANGUAGE_SLUG);
  if (!hasDefault) {
    return [
      {
        id: '__default__',
        name: DEFAULT_LANGUAGE_NAME,
        slug: DEFAULT_LANGUAGE_SLUG,
      },
      ...languages,
    ];
  }
  return languages;
}

export async function createLanguage(name: string): Promise<string> {
  const slug = slugify(name);
  const q = query(getLanguagesCollection(), where('slug', '==', slug));
  const existing = await getDocs(q);
  if (!existing.empty) {
    throw new Error(`A language with slug "${slug}" already exists.`);
  }

  const ref = await addDoc(getLanguagesCollection(), {
    name: name.trim(),
    slug,
    createdAt: Timestamp.now(),
  });
  return ref.id;
}
