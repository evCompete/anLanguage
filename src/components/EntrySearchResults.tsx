import { Link } from 'react-router-dom';
import type { Entry, Language } from '../types';
import { ENTRY_TYPE_LABELS } from '../utils/entryLabels';
import { languageSlugForPath } from '../utils/entryLanguagePath';
import { getLanguageDisplayName } from '../utils/searchFilters';

type EntrySearchResultsProps = {
  entries: Entry[];
  languages: Language[];
};

export function EntrySearchResults({ entries, languages }: EntrySearchResultsProps) {
  return (
    <ul className="entry-list">
      {entries.map((entry) => {
        const lang = (entry.language ?? '').trim();
        const pathLang = languageSlugForPath(entry.language);
        const thumb =
          entry.type === 'image' && entry.mediaUrls[0] ? (
            <span className="entry-list-thumb" aria-hidden>
              <img src={entry.mediaUrls[0]} alt="" loading="lazy" />
            </span>
          ) : null;
        const main = (
          <span className="entry-list-main">
            <span className="entry-type-badge" data-type={entry.type}>
              {ENTRY_TYPE_LABELS[entry.type]}
            </span>
            <strong className="entry-list-title">{entry.title}</strong>
          </span>
        );
        return (
          <li key={entry.id} className="entry-list-item">
            <div className="entry-list-top">
              <Link to={`/page/${pathLang}/${entry.slug}`} className="entry-list-link">
                {thumb}
                {main}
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
  );
}
