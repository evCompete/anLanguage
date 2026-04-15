import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useEntries } from '../hooks/useEntries';
import { useLanguages } from '../hooks/useLanguages';
import { DEFAULT_LANGUAGE_SLUG } from '../types';
import type { Entry } from '../types';
import { ENTRY_TYPE_LABELS } from '../utils/entryLabels';

function getLanguageDisplayName(slug: string, languages: { slug: string; name: string }[]): string {
  const lang = languages.find((l) => l.slug === slug);
  return lang?.name ?? slug.replace(/-/g, ' ');
}

function filterEntries(
  entries: Entry[],
  query: string,
  typeFilter: string,
  tagFilter: string,
  languageFilter: string
): Entry[] {
  const q = query.toLowerCase().trim();
  return entries.filter((entry) => {
    const matchesQuery =
      !q ||
      entry.title.toLowerCase().includes(q) ||
      (entry.content ?? '').toLowerCase().includes(q) ||
      entry.tags.some((t) => t.toLowerCase().includes(q));
    const matchesType = !typeFilter || entry.type === typeFilter;
    const matchesTag = !tagFilter || entry.tags.includes(tagFilter);
    const entryLang = entry.language ?? DEFAULT_LANGUAGE_SLUG;
    const matchesLanguage = !languageFilter || entryLang === languageFilter;
    return matchesQuery && matchesType && matchesTag && matchesLanguage;
  });
}

export function SearchPage() {
  const { entries, loading, error } = useEntries();
  const { languages } = useLanguages();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');

  const allTags = Array.from(new Set(entries.flatMap((e) => e.tags))).sort();

  const filtered = filterEntries(entries, query, typeFilter, tagFilter, languageFilter);

  if (loading) {
    return (
      <div className="search-loading">
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="search-error">
        <p>Failed to load entries: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="search-page">
      <h1>Search</h1>

      <div className="search-filters">
        <div className="search-input-group">
          <label htmlFor="search-query">Search</label>
          <input
            id="search-query"
            type="search"
            placeholder="Search titles, content, tags..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="search-input-group">
          <label htmlFor="search-type">Type</label>
          <select
            id="search-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="text">Text</option>
            <option value="audio">Audio</option>
            <option value="video">Video</option>
            <option value="image">Image</option>
          </select>
        </div>
        <div className="search-input-group">
          <label htmlFor="search-tag">Tag</label>
          <select
            id="search-tag"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
          >
            <option value="">All</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
        <div className="search-input-group">
          <label htmlFor="search-language">Language</label>
          <select
            id="search-language"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
          >
            <option value="">All</option>
            {languages.map((lang) => (
              <option key={lang.id} value={lang.slug}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="search-results">
        <p className="search-results-count">
          {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
        </p>
        <ul className="entry-list">
          {filtered.map((entry) => {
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
      </div>
    </div>
  );
}
