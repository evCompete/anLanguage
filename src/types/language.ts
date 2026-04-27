export interface Language {
  id: string;
  name: string;
  slug: string; // URL-safe identifier, e.g. "aaniiih", "nakoda"
}

/** Virtual rows merged into `getLanguages()` when missing from Firestore (first-time / empty collection). */
export const SEED_LANGUAGES: readonly { name: string; slug: string }[] = [
  { name: 'Aaniiih', slug: 'aaniiih' },
  { name: 'Nakoda', slug: 'nakoda' },
];

/** URL segment when an entry has no language in Firestore; resolves via slug-only lookup. */
export const UNSPECIFIED_LANGUAGE_ROUTE = '_';
