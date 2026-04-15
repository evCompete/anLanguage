import type { EntryType } from '../types';

export function entryUsesMediaUploads(type: EntryType): boolean {
  return type === 'audio' || type === 'video' || type === 'image';
}

export function mediaAcceptForType(type: EntryType): string {
  if (type === 'audio') return 'audio/*';
  if (type === 'video') return 'video/*';
  if (type === 'image') return 'image/*';
  return '';
}

export function mediaFieldLabel(type: EntryType): string {
  if (type === 'audio') return 'Audio file(s)';
  if (type === 'video') return 'Video file(s)';
  if (type === 'image') return 'Image file(s)';
  return 'Media file(s)';
}
