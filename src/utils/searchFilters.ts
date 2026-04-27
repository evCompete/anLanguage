import type { Entry } from '../types';

export function getLanguageDisplayName(
  slug: string,
  languages: { slug: string; name: string }[]
): string {
  const trimmed = slug.trim();
  if (!trimmed) return 'Unspecified';
  const lang = languages.find((l) => l.slug === trimmed);
  return lang?.name ?? trimmed.replace(/-/g, ' ');
}

export function filterEntries(
  entries: Entry[],
  query: string,
  typeFilter: string,
  tagFilter: string,
  languageFilter: string
): Entry[] {
  const q = query.toLowerCase().trim();
  return entries.filter((entry) => {
    const matchesQuery =
      !q ||
      entry.title.toLowerCase().includes(q) ||
      (entry.content ?? '').toLowerCase().includes(q) ||
      entry.tags.some((t) => t.toLowerCase().includes(q));
    const matchesType = !typeFilter || entry.type === typeFilter;
    const matchesTag = !tagFilter || entry.tags.includes(tagFilter);
    const entryLang = (entry.language ?? '').trim();
    const matchesLanguage = !languageFilter || entryLang === languageFilter;
    return matchesQuery && matchesType && matchesTag && matchesLanguage;
  });
}
