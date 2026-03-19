export interface Language {
  id: string;
  name: string;
  slug: string; // URL-safe identifier, e.g. "aaniih-nakoda"
}

export const DEFAULT_LANGUAGE_SLUG = 'aaniih-nakoda';
export const DEFAULT_LANGUAGE_NAME = 'Aaniih Nakoda';
