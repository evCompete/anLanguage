import { Link } from 'react-router-dom';
import type { Entry } from '../types';
import { DEFAULT_LANGUAGE_SLUG } from '../types';
import { ENTRY_TYPE_LABELS } from '../utils/entryLabels';

interface EntryCardProps {
  entry: Entry;
}

export function EntryCard({ entry }: EntryCardProps) {
  const typeLabel = ENTRY_TYPE_LABELS[entry.type];
  const lang = entry.language ?? DEFAULT_LANGUAGE_SLUG;

  return (
    <article className="entry-card">
      <Link to={`/page/${lang}/${entry.slug}`} className="entry-card-link">
        <h3>{entry.title}</h3>
        <span className="entry-card-type" data-type={entry.type}>
          {typeLabel}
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
