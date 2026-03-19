import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useEntryBySlug } from '../hooks/useEntryBySlug';

export function WikiPage() {
  const { language, slug } = useParams<{ language: string; slug: string }>();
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
            {entry.language?.replace(/-/g, ' ') ?? 'Aaniih Nakoda'}
          </span>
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

        {entry.type !== 'text' && entry.content && (
          <div className="wiki-markdown wiki-transcript">
            <h3>Transcript / Notes</h3>
            <ReactMarkdown>{entry.content}</ReactMarkdown>
          </div>
        )}
      </div>
    </article>
  );
}
