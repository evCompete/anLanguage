export type EntryType = 'text' | 'audio' | 'video';

export interface Entry {
  id: string;
  title: string;
  content: string;
  type: EntryType;
  tags: string[];
  mediaUrls: string[];
  slug: string;
  language: string; // Language slug, e.g. "aaniih-nakoda"
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface EntryCreateInput {
  title: string;
  content: string;
  type: EntryType;
  tags: string[];
  mediaUrls?: string[];
  language: string;
  createdBy: string;
}

export interface EntryUpdateInput extends Partial<Omit<EntryCreateInput, 'createdBy'>> {}
