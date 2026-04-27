import { Link } from 'react-router-dom';
import type { Entry } from '../types';
import { useLanguages } from '../hooks/useLanguages';
import { ENTRY_TYPE_LABELS } from '../utils/entryLabels';
import { languageSlugForPath } from '../utils/entryLanguagePath';
import { getLanguageDisplayName } from '../utils/searchFilters';

interface EntryCardProps {
  entry: Entry;
}

export function EntryCard({ entry }: EntryCardProps) {
  const { languages } = useLanguages();
  const typeLabel = ENTRY_TYPE_LABELS[entry.type];
  const pathLang = languageSlugForPath(entry.language);
  const lang = (entry.language ?? '').trim();

  return (
    <article className="entry-card">
      <Link to={`/page/${pathLang}/${entry.slug}`} className="entry-card-link">
        <h3>{entry.title}</h3>
        <span className="entry-card-type" data-type={entry.type}>
          {typeLabel}
        </span>
        <span className="entry-card-lang" title="Language">
          {getLanguageDisplayName(lang, languages)}
        </span>
        {entry.tags?.length > 0 && (
          <ul className="entry-card-tags">
            {entry.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </Link>
    </article>
  );
}
