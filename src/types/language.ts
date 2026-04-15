export interface Language {
  id: string;
  name: string;
  slug: string; // URL-safe identifier, e.g. "aaniiih-nakoda"
}

export const DEFAULT_LANGUAGE_SLUG = 'aaniiih-nakoda';
export const DEFAULT_LANGUAGE_NAME = 'Aaniiih Nakoda';
