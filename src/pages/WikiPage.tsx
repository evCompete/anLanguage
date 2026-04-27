import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useAuthContext } from '../hooks/useAuthContext';
import { useEntryBySlug } from '../hooks/useEntryBySlug';
import { useLanguages } from '../hooks/useLanguages';
import { getLanguageDisplayName } from '../utils/searchFilters';

function WikiFigureImage({ url, alt }: { url: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <p className="wiki-image-fallback" role="alert">
        This image could not be loaded. The file may be missing or the link may be invalid.
      </p>
    );
  }
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function WikiPage() {
  const { language, slug } = useParams<{ language: string; slug: string }>();
  const { canManageEntry, profileReady } = useAuthContext();
  const { languages } = useLanguages();
  const { entry, loading, error } = useEntryBySlug(slug ?? '', language ?? undefined);

  if (loading) {
    return (
      <div className="wiki-loading">
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="wiki-error">
        <p>{error ? error.message : 'Entry not found.'}</p>
        <Link to="/">Back to home</Link>
      </div>
    );
  }

  return (
    <article className="wiki-page">
      <header className="wiki-header">
        <div className="wiki-meta">
          <span className="entry-type-badge" data-type={entry.type}>
            {entry.type}
          </span>
          <span className="wiki-language" title="Language">
            {getLanguageDisplayName(entry.language ?? '', languages)}
          </span>
          {profileReady && canManageEntry(entry.createdBy) && language && slug && (
            <Link className="wiki-edit-link" to={`/admin/edit/${language}/${slug}`}>
              Edit entry
            </Link>
          )}
        </div>
        <h1>{entry.title}</h1>
        {entry.tags.length > 0 && (
          <div className="wiki-tags">
            {entry.tags.map((tag) => (
              <span key={tag} className="entry-tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className="wiki-content">
        {entry.type === 'text' && entry.content && (
          <div className="wiki-markdown">
            <ReactMarkdown>{entry.content}</ReactMarkdown>
          </div>
        )}

        {entry.type === 'audio' && entry.mediaUrls?.length && (
          <div className="wiki-media wiki-audio">
            {entry.mediaUrls.map((url, i) => (
              <figure key={i}>
                <audio controls src={url}>
                  Your browser does not support the audio element.
                </audio>
              </figure>
            ))}
          </div>
        )}

        {entry.type === 'video' && entry.mediaUrls?.length && (
          <div className="wiki-media wiki-video">
            {entry.mediaUrls.map((url, i) => (
              <figure key={i}>
                <video controls src={url}>
                  Your browser does not support the video element.
                </video>
              </figure>
            ))}
          </div>
        )}

        {entry.type === 'image' && entry.mediaUrls.length > 0 && (
          <div className="wiki-media wiki-images">
            {entry.mediaUrls.map((url, i) => (
              <figure key={url}>
                <WikiFigureImage
                  url={url}
                  alt={entry.title ? `${entry.title} (${i + 1})` : `Image ${i + 1}`}
                />
              </figure>
            ))}
          </div>
        )}

        {entry.type === 'image' && entry.mediaUrls.length === 0 && (
          <p className="wiki-image-missing" role="status">
            No image files are linked to this entry yet. If you just uploaded, try editing the entry to confirm files
            were saved.
          </p>
        )}

        {entry.type !== 'text' && entry.content && (
          <div className="wiki-markdown wiki-transcript">
            <h3>{entry.type === 'image' ? 'Caption / Notes' : 'Transcript / Notes'}</h3>
            <ReactMarkdown
              components={
                entry.type === 'image'
                  ? {
                      // Gallery images come from mediaUrls; avoid duplicate/broken markdown images in caption.
                      img: () => null,
                    }
                  : undefined
              }
            >
              {entry.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </article>
  );
}
