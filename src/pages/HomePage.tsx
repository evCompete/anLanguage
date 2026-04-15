import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useEntries } from '../hooks/useEntries';
import { useLanguages } from '../hooks/useLanguages';
import { DEFAULT_LANGUAGE_SLUG } from '../types';
import { ENTRY_TYPE_LABELS } from '../utils/entryLabels';

function getLanguageDisplayName(slug: string, languages: { slug: string; name: string }[]): string {
  const lang = languages.find((l) => l.slug === slug);
  return lang?.name ?? slug.replace(/-/g, ' ');
}

export function HomePage() {
  const { entries, loading, error } = useEntries();
  const { languages } = useLanguages();
  const [languageFilter, setLanguageFilter] = useState('');

  const filteredEntries = !languageFilter
    ? entries
    : entries.filter((e) => (e.language ?? DEFAULT_LANGUAGE_SLUG) === languageFilter);

  if (loading) {
    return (
      <div className="home-loading">
        <p>Loading entries...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-error">
        <p>Failed to load entries: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="home-page">
      <h1>Aaniiih Nakoda Language Repository</h1>
      <p className="home-intro">
        Welcome to the wiki repository for the Aaniiih Nakoda language. Browse entries, search, and explore.
      </p>

      {languages.length > 1 && (
        <div className="home-filters">
          <label htmlFor="home-language">Language</label>
          <select
            id="home-language"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
          >
            <option value="">All languages</option>
            {languages.map((lang) => (
              <option key={lang.id} value={lang.slug}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {filteredEntries.length === 0 ? (
        <p className="home-empty">No entries yet. Check back soon or sign in to contribute.</p>
      ) : (
        <ul className="entry-list">
          {filteredEntries.map((entry) => {
            const lang = entry.language ?? DEFAULT_LANGUAGE_SLUG;
            return (
              <li key={entry.id} className="entry-list-item">
                <div className="entry-list-top">
                  <Link to={`/page/${lang}/${entry.slug}`} className="entry-list-link">
                    {entry.type === 'image' && entry.mediaUrls[0] && (
                      <span className="entry-list-thumb" aria-hidden>
                        <img src={entry.mediaUrls[0]} alt="" loading="lazy" />
                      </span>
                    )}
                    <span className="entry-list-main">
                      <span className="entry-type-badge" data-type={entry.type}>
                        {ENTRY_TYPE_LABELS[entry.type]}
                      </span>
                      <strong className="entry-list-title">{entry.title}</strong>
                    </span>
                  </Link>
                  <span className="entry-language-badge" title="Language">
                    {getLanguageDisplayName(lang, languages)}
                  </span>
                </div>
                {entry.tags.length > 0 && (
                  <div className="entry-tags">
                    {entry.tags.map((tag) => (
                      <span key={tag} className="entry-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
