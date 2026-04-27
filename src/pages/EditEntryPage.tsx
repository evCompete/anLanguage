import { useState, useEffect, useRef, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import { useEntryBySlug } from '../hooks/useEntryBySlug';
import { useLanguages } from '../hooks/useLanguages';
import { deleteEntry, updateEntry } from '../services/firestore';
import { createLanguage } from '../services/languages';
import { deleteFilesByDownloadUrls, uploadMediaForEntry } from '../services/storage';
import { UNSPECIFIED_LANGUAGE_ROUTE } from '../types';
import { entryUsesMediaUploads, mediaAcceptForType } from '../utils/entryMedia';
import { languageSlugForPath } from '../utils/entryLanguagePath';
import { slugify } from '../utils/slugify';
import './upload-page.css';

function parseTagsInput(value: string): string[] {
  return value
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function EditEntryPage() {
  const { language, slug } = useParams<{ language: string; slug: string }>();
  const { user, isAdmin, canManageEntry, profileReady } = useAuthContext();
  const navigate = useNavigate();
  const { languages, refetch: refetchLanguages } = useLanguages();
  const { entry, loading, error } = useEntryBySlug(slug ?? '', language);

  const [title, setTitle] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [languageSlug, setLanguageSlug] = useState('');
  const [newLanguageName, setNewLanguageName] = useState('');
  const [showNewLanguageInput, setShowNewLanguageInput] = useState(false);
  const [currentMediaUrls, setCurrentMediaUrls] = useState<string[]>([]);
  const [newMediaFiles, setNewMediaFiles] = useState<File[]>([]);
  const [formReady, setFormReady] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  /** URLs present when the form was last synced from the server (or after a full successful save). */
  const baselineMediaUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    setFormReady(false);
    setShowNewLanguageInput(false);
    setNewLanguageName('');
  }, [language, slug]);

  useEffect(() => {
    if (!entry || formReady) return;
    if (slug && entry.slug !== slug) return;
    const routeLang = language ?? '';
    if (
      routeLang &&
      routeLang !== UNSPECIFIED_LANGUAGE_ROUTE &&
      (entry.language ?? '').trim() !== routeLang
    ) {
      return;
    }
    setTitle(entry.title);
    setTagsInput(entry.tags.join(', '));
    setContent(entry.content ?? '');
    setLanguageSlug((entry.language ?? '').trim());
    const urls = [...(entry.mediaUrls ?? [])];
    setCurrentMediaUrls(urls);
    baselineMediaUrlsRef.current = urls;
    setNewMediaFiles([]);
    setFormReady(true);
  }, [entry, formReady, slug, language]);

  async function handleAddLanguage() {
    if (!isAdmin) return;
    if (!newLanguageName.trim()) return;
    setSubmitError(null);
    try {
      await createLanguage(newLanguageName.trim());
      await refetchLanguages();
      const nextSlug = slugify(newLanguageName.trim());
      setLanguageSlug(nextSlug);
      setNewLanguageName('');
      setShowNewLanguageInput(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create language');
    }
  }

  function removeMediaUrl(url: string) {
    setCurrentMediaUrls((prev) => prev.filter((u) => u !== url));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user || !entry) return;

    if (showNewLanguageInput) {
      if (!isAdmin) {
        setSubmitError('Only admins can add new languages.');
        return;
      }
      if (!newLanguageName.trim()) {
        setSubmitError('Enter a language name or cancel.');
        return;
      }
    } else if (!languageSlug.trim()) {
      setSubmitError('Please select a language.');
      return;
    }

    const type = entry.type;
    if (entryUsesMediaUploads(type) && currentMediaUrls.length === 0 && newMediaFiles.length === 0) {
      setSubmitError(`Add at least one ${type} file or keep an existing one.`);
      return;
    }

    setSubmitError(null);
    setSubmitting(true);

    const effectiveLanguage =
      showNewLanguageInput && newLanguageName.trim()
        ? slugify(newLanguageName.trim())
        : languageSlug.trim();

    try {
      let mediaUrls = [...currentMediaUrls];
      if (entryUsesMediaUploads(type) && newMediaFiles.length > 0) {
        const uploaded = await uploadMediaForEntry(type, entry.id, newMediaFiles);
        mediaUrls = [...mediaUrls, ...uploaded];
      }

      const removedUrls = entryUsesMediaUploads(type)
        ? baselineMediaUrlsRef.current.filter((u) => !mediaUrls.includes(u))
        : [];

      await updateEntry(entry.id, {
        title: title.trim(),
        tags: parseTagsInput(tagsInput),
        content: content.trim(),
        language: effectiveLanguage,
        ...(entryUsesMediaUploads(type) ? { mediaUrls } : {}),
      });

      if (removedUrls.length > 0) {
        await deleteFilesByDownloadUrls(removedUrls);
      }

      if (entryUsesMediaUploads(type)) {
        baselineMediaUrlsRef.current = mediaUrls;
      }

      const pathLang = languageSlugForPath(effectiveLanguage);
      navigate(`/page/${pathLang}/${entry.slug}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to update entry');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteEntry() {
    if (!user || !entry || !canManageEntry(entry.createdBy)) return;
    const confirmed = window.confirm(
      `Permanently delete "${entry.title}"? This removes the wiki entry and deletes any media files in storage.`
    );
    if (!confirmed) return;

    setDeleting(true);
    setSubmitError(null);
    try {
      const urls = [...(entry.mediaUrls ?? [])];
      if (urls.length > 0) {
        await deleteFilesByDownloadUrls(urls);
      }
      await deleteEntry(entry.id);
      navigate('/');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to delete entry');
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="upload-page">
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="upload-page">
        <p>{error ? error.message : 'Entry not found.'}</p>
        <Link to="/">Back to home</Link>
      </div>
    );
  }

  if (!profileReady) {
    return (
      <div className="upload-page">
        <p>Loading...</p>
      </div>
    );
  }

  if (!canManageEntry(entry.createdBy)) {
    return (
      <div className="upload-page">
        <h1>Access denied</h1>
        <p>Only admins can edit or delete any entry. Contributors can only manage entries they created.</p>
        <Link to="/">Back to home</Link>
      </div>
    );
  }

  const type = entry.type;
  const showMedia = entryUsesMediaUploads(type);
  const viewPathLang = language ?? UNSPECIFIED_LANGUAGE_ROUTE;
  const storedLang = (entry.language ?? '').trim();
  const hasLegacyLanguageOption =
    Boolean(storedLang) && !languages.some((l) => l.slug === storedLang);

  return (
    <div className="upload-page">
      <h1>Edit entry</h1>
      <p className="upload-edit-hint">
        Type: <strong>{type}</strong>
        {' · '}
        <Link to={`/page/${viewPathLang}/${slug}`}>View entry</Link>
      </p>

      <form onSubmit={handleSubmit} className="upload-form">
        <div className="upload-field">
          <label htmlFor="edit-title">Title *</label>
          <input
            id="edit-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            disabled={submitting || deleting}
          />
        </div>

        <div className="upload-field">
          <label htmlFor="edit-language">Language *</label>
          {showNewLanguageInput ? (
            <div className="upload-new-language">
              <input
                id="edit-language"
                type="text"
                value={newLanguageName}
                onChange={(e) => setNewLanguageName(e.target.value)}
                placeholder="e.g. Lakota"
                disabled={submitting || deleting}
              />
              <div className="upload-new-language-actions">
                <button
                  type="button"
                  onClick={handleAddLanguage}
                  disabled={submitting || deleting || !newLanguageName.trim()}
                >
                  Add language
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewLanguageInput(false);
                    setNewLanguageName('');
                  }}
                  disabled={submitting || deleting}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="upload-language-select">
              <select
                id="edit-language"
                value={languageSlug}
                onChange={(e) => setLanguageSlug(e.target.value)}
                disabled={submitting || deleting}
                required
              >
                <option value="" disabled>
                  Select a language…
                </option>
                {hasLegacyLanguageOption && (
                  <option value={storedLang}>{storedLang.replace(/-/g, ' ')} (saved)</option>
                )}
                {languages.map((lang) => (
                  <option key={lang.id} value={lang.slug}>
                    {lang.name}
                  </option>
                ))}
              </select>
              {isAdmin && (
                <button
                  type="button"
                  className="upload-add-language"
                  onClick={() => setShowNewLanguageInput(true)}
                  disabled={submitting || deleting}
                >
                  + Add new language
                </button>
              )}
            </div>
          )}
        </div>

        <div className="upload-field">
          <label htmlFor="edit-tags">Tags</label>
          <input
            id="edit-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Comma-separated tags"
            disabled={submitting || deleting}
          />
        </div>

        <div className="upload-field">
          <label htmlFor="edit-content">
            {type === 'text' ? 'Content *' : 'Caption / Transcript / Notes'}
          </label>
          <textarea
            id="edit-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            required={type === 'text'}
            disabled={submitting || deleting}
          />
        </div>

        {showMedia && (
          <>
            {currentMediaUrls.length > 0 && (
              <div className="upload-field">
                <span className="upload-field-label-text">Current files</span>
                <ul className="upload-current-media">
                  {currentMediaUrls.map((url) => (
                    <li key={url}>
                      {type === 'image' ? (
                        <img src={url} alt="" className="upload-thumb" />
                      ) : (
                        <span className="upload-url-preview">{url}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeMediaUrl(url)}
                        disabled={submitting || deleting}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="upload-field">
              <label htmlFor="edit-new-media">Add more files</label>
              <input
                id="edit-new-media"
                type="file"
                accept={mediaAcceptForType(type)}
                multiple
                onChange={(e) => setNewMediaFiles(Array.from(e.target.files ?? []))}
                disabled={submitting || deleting}
              />
              {newMediaFiles.length > 0 && (
                <p className="upload-files-count">{newMediaFiles.length} new file(s) selected</p>
              )}
            </div>
          </>
        )}

        <div className="upload-actions">
          <button type="submit" disabled={submitting || deleting}>
            {submitting ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      {submitError && <p className="upload-error">{submitError}</p>}

      <div className="upload-delete-section" aria-labelledby="delete-entry-heading">
        <h2 id="delete-entry-heading" className="upload-delete-heading">
          Delete entry
        </h2>
        <p className="upload-delete-hint">
          Removes this Firestore document and deletes all media files for this entry from storage. Admins may delete any
          entry; contributors may delete only entries they uploaded.
        </p>
        <button
          type="button"
          className="upload-delete-button"
          onClick={handleDeleteEntry}
          disabled={submitting || deleting}
        >
          {deleting ? 'Deleting…' : 'Delete entry permanently'}
        </button>
      </div>
    </div>
  );
}
