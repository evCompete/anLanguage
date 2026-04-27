import { Link, useSearchParams } from 'react-router-dom';
import { EntrySearchResults } from '../components/EntrySearchResults';
import { useEntries } from '../hooks/useEntries';
import { useLanguages } from '../hooks/useLanguages';
import { filterEntries } from '../utils/searchFilters';

function advancedSearchHref(query: string): string {
  const trimmed = query.trim();
  return trimmed
    ? `/search/advanced?q=${encodeURIComponent(trimmed)}`
    : '/search/advanced';
}

export function QuickSearchPage() {
  const [searchParams] = useSearchParams();
  const qRaw = searchParams.get('q') ?? '';
  const q = qRaw.trim();

  const { entries, loading, error } = useEntries();
  const { languages } = useLanguages();

  const filtered = q ? filterEntries(entries, qRaw, '', '', '') : [];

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
    <div className="search-page search-page-quick">
      <h1>Search</h1>

      {!q ? (
        <p className="search-quick-hint">Use the search box in the header to find entries.</p>
      ) : (
        <>
          <p className="search-page-nav">
            <Link to={advancedSearchHref(qRaw)}>Advanced search</Link>
          </p>
          <div className="search-results">
            <p className="search-results-count">
              {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
            </p>
            <EntrySearchResults entries={filtered} languages={languages} />
          </div>
        </>
      )}
    </div>
  );
}
