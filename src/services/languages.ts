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
import { SEED_LANGUAGES } from '../types';
import { slugify } from '../utils/slugify';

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

  const existingSlugs = new Set(languages.map((l) => l.slug));
  const seeds: Language[] = [];
  for (const seed of SEED_LANGUAGES) {
    if (!existingSlugs.has(seed.slug)) {
      seeds.push({
        id: `__seed_${seed.slug}__`,
        name: seed.name,
        slug: seed.slug,
      });
    }
  }

  return [...seeds, ...languages];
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
