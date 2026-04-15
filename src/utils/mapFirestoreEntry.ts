import type { DocumentData } from 'firebase/firestore';
import type { Entry, EntryType } from '../types';
import { DEFAULT_LANGUAGE_SLUG } from '../types';

function coerceEntryType(value: unknown): EntryType {
  if (value === 'text' || value === 'audio' || value === 'video' || value === 'image') {
    return value;
  }
  return 'text';
}

function serializeTime(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') return value;
  return '';
}

/**
 * Maps a Firestore document to Entry with stable arrays and strings (avoids missing/invalid mediaUrls).
 */
export function mapFirestoreEntry(id: string, data: DocumentData): Entry {
  const rawUrls = data.mediaUrls;
  const mediaUrls = Array.isArray(rawUrls)
    ? rawUrls.filter((u: unknown): u is string => typeof u === 'string' && u.length > 0)
    : [];

  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    content: typeof data.content === 'string' ? data.content : '',
    type: coerceEntryType(data.type),
    tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : [],
    mediaUrls,
    slug: typeof data.slug === 'string' ? data.slug : '',
    language: typeof data.language === 'string' ? data.language : DEFAULT_LANGUAGE_SLUG,
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : '',
    createdAt: serializeTime(data.createdAt) as unknown as Entry['createdAt'],
    updatedAt: serializeTime(data.updatedAt) as unknown as Entry['updatedAt'],
  };
}
