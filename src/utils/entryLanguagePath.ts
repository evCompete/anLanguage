import { UNSPECIFIED_LANGUAGE_ROUTE } from '../types';

/** URL path segment for wiki/edit links: real slug, or `_` when language is unset. */
export function languageSlugForPath(language: string | undefined): string {
  const t = (language ?? '').trim();
  return t ? t : UNSPECIFIED_LANGUAGE_ROUTE;
}
