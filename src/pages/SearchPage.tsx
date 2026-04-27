import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EntrySearchResults } from '../components/EntrySearchResults';
import { useEntries } from '../hooks/useEntries';
import { useLanguages } from '../hooks/useLanguages';
import { filterEntries } from '../utils/searchFilters';

function quickSearchHref(query: string): string {
  const trimmed = query.trim();
  return trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search';
}

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const { entries, loading, error } = useEntries();
  const { languages } = useLanguages();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');

  useEffect(() => {
    queueMicrotask(() => {
      const q = searchParams.get('q');
      if (q !== null) {
        setQuery(q);
      }
    });
  }, [searchParams]);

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
      <p className="search-page-nav">
        <Link to={quickSearchHref(query)}>Quick search</Link>
      </p>
      <h1>Advanced search</h1>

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
        <EntrySearchResults entries={filtered} languages={languages} />
      </div>
    </div>
  );
}
