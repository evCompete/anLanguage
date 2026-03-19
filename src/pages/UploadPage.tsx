import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import { useLanguages } from '../hooks/useLanguages';
import { createEntry, updateEntry } from '../services/firestore';
import { uploadAudioFile, uploadVideoFile } from '../services/storage';
import { createLanguage } from '../services/languages';
import { slugify } from '../utils/slugify';
import { DEFAULT_LANGUAGE_SLUG } from '../types';
import type { Entry, EntryType } from '../types';

function parseTagsInput(value: string): string[] {
  return value
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function UploadPage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { languages, refetch: refetchLanguages } = useLanguages();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<EntryType>('text');
  const [languageSlug, setLanguageSlug] = useState(DEFAULT_LANGUAGE_SLUG);
  const [newLanguageName, setNewLanguageName] = useState('');
  const [showNewLanguageInput, setShowNewLanguageInput] = useState(false);
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleAddLanguage() {
    if (!newLanguageName.trim()) return;
    setError(null);
    try {
      await createLanguage(newLanguageName.trim());
      await refetchLanguages();
      const slug = slugify(newLanguageName.trim());
      setLanguageSlug(slug);
      setNewLanguageName('');
      setShowNewLanguageInput(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create language');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;

    if ((type === 'audio' || type === 'video') && mediaFiles.length === 0) {
      setError(`Please select at least one ${type} file.`);
      return;
    }

    setError(null);
    setSubmitting(true);
    const effectiveLanguage = showNewLanguageInput && newLanguageName.trim()
      ? slugify(newLanguageName.trim())
      : languageSlug;

    try {
      const slug = slugify(title) || `entry-${Date.now()}`;
      const tags = parseTagsInput(tagsInput);

      const entryData: Omit<Entry, 'id' | 'createdAt' | 'updatedAt'> = {
        title: title.trim(),
        content: content.trim(),
        type,
        tags,
        mediaUrls: [],
        slug,
        language: effectiveLanguage,
        createdBy: user.uid,
      } as Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>;

      const id = await createEntry(entryData);

      if (type === 'audio' || type === 'video') {
        const mediaUrls: string[] = [];
        for (const file of mediaFiles) {
          const url =
            type === 'audio'
              ? await uploadAudioFile(id, file)
              : await uploadVideoFile(id, file);
          mediaUrls.push(url);
        }
        if (mediaUrls.length > 0) {
          await updateEntry(id, { mediaUrls });
        }
      }

      const lang = effectiveLanguage;
      navigate(`/page/${lang}/${slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create entry');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="upload-page">
      <h1>Upload Entry</h1>

      <form onSubmit={handleSubmit} className="upload-form">
        <div className="upload-field">
          <label htmlFor="upload-title">Title *</label>
          <input
            id="upload-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Entry title"
            disabled={submitting}
          />
        </div>

        <div className="upload-field">
          <label htmlFor="upload-type">Type *</label>
          <select
            id="upload-type"
            value={type}
            onChange={(e) => setType(e.target.value as EntryType)}
            disabled={submitting}
          >
            <option value="text">Text</option>
            <option value="audio">Audio</option>
            <option value="video">Video</option>
          </select>
        </div>

        <div className="upload-field">
          <label htmlFor="upload-language">Language *</label>
          {showNewLanguageInput ? (
            <div className="upload-new-language">
              <input
                id="upload-language"
                type="text"
                value={newLanguageName}
                onChange={(e) => setNewLanguageName(e.target.value)}
                placeholder="e.g. Lakota"
                disabled={submitting}
              />
              <div className="upload-new-language-actions">
                <button
                  type="button"
                  onClick={handleAddLanguage}
                  disabled={submitting || !newLanguageName.trim()}
                >
                  Add language
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewLanguageInput(false);
                    setNewLanguageName('');
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="upload-language-select">
              <select
                id="upload-language"
                value={languageSlug}
                onChange={(e) => setLanguageSlug(e.target.value)}
                disabled={submitting}
              >
                {languages.map((lang) => (
                  <option key={lang.id} value={lang.slug}>
                    {lang.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="upload-add-language"
                onClick={() => setShowNewLanguageInput(true)}
                disabled={submitting}
              >
                + Add new language
              </button>
            </div>
          )}
        </div>

        <div className="upload-field">
          <label htmlFor="upload-tags">Tags</label>
          <input
            id="upload-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Comma-separated tags, e.g. greeting, vocabulary"
            disabled={submitting}
          />
        </div>

        <div className="upload-field">
          <label htmlFor="upload-content">
            {type === 'text' ? 'Content *' : 'Transcript / Notes'}
          </label>
            <textarea
              id="upload-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                type === 'text'
                  ? 'Markdown supported'
                  : 'Optional transcript or notes for audio/video'
              }
              rows={8}
              required={type === 'text'}
              disabled={submitting}
            />
        </div>

        {(type === 'audio' || type === 'video') && (
          <div className="upload-field">
            <label htmlFor="upload-media">
              {type === 'audio' ? 'Audio file(s)' : 'Video file(s)'} *
            </label>
            <input
              id="upload-media"
              type="file"
              accept={type === 'audio' ? 'audio/*' : 'video/*'}
              multiple
              onChange={(e) => setMediaFiles(Array.from(e.target.files ?? []))}
              disabled={submitting}
            />
            {mediaFiles.length > 0 && (
              <p className="upload-files-count">
                {mediaFiles.length} file(s) selected
              </p>
            )}
          </div>
        )}

        {error && <p className="upload-error">{error}</p>}

        <div className="upload-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create entry'}
          </button>
        </div>
      </form>
    </div>
  );
}
