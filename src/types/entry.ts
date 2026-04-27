export type EntryType = 'text' | 'audio' | 'video' | 'image';

export interface Entry {
  id: string;
  title: string;
  content: string;
  type: EntryType;
  tags: string[];
  mediaUrls: string[];
  slug: string;
  language: string; // Language slug (e.g. "aaniiih", "nakoda"); empty if unset in legacy data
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

export type EntryUpdateInput = Partial<Omit<EntryCreateInput, 'createdBy'>>;
