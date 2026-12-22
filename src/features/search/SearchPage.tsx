import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { usePageTitle } from '../../app/usePageTitle';
import { getStave, paragraphId, toc } from '../../content';
import { glossary } from '../../content/glossary';
import { useStaves } from '../../content/useStave';
import { termKeys } from '../../lib/markup';
import { cleanQuery, findMatches, MIN_QUERY, snippet } from '../../lib/search';
import { hitHref, searchBook } from './searchBook';
import './search.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

/** Første sted i boka der ordet er brukt. */
function firstUse(key: string): string | undefined {
  for (const { number } of toc)
    for (const s of getStave(number)?.sections ?? []) {
      const i = s.paragraphs.findIndex((p) => termKeys(p).includes(key));
      if (i >= 0) return `/stave/${number}#${paragraphId(s.id, i)}`;
    }
  return undefined;
}

export function SearchPage() {
  usePageTitle('Search');
  useStaves(toc.map((s) => s.number));
  const ready = toc.every((s) => getStave(s.number));
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const active = cleanQuery(query).length >= MIN_QUERY;

  const hits = useMemo(() => (ready && active ? searchBook(query) : []), [ready, active, query]);
  const words = useMemo(
    () =>
      ready && active
        ? Object.entries(glossary)
            .filter(([, e]) => [e.term, e.no].some((t) => findMatches(t, query).length > 0))
            .map(([key, entry]) => ({ key, entry, to: firstUse(key) }))
        : [],
    [ready, active, query],
  );
  const staves = toc.filter((s) => hits.some((h) => h.stave === s.number));
  const summary = !active
    ? ''
    : hits.length === 0
      ? `“${query.trim()}” is not in the text.`
      : `${hits.length} ${hits.length === 1 ? 'paragraph' : 'paragraphs'} with “${query.trim()}”`;

  return (
    <main id="main" className="page search" aria-busy={!ready}>
      <h1>Search</h1>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="q">A word or a line from the book, in English, or a Norwegian word</label>
        <input
          id="q"
          type="search"
          value={query}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
        />
      </form>
      <p className="summary" role="status">
        {ready ? summary : ''}
      </p>

      {words.length > 0 && (
        <section aria-labelledby="words">
          <h2 id="words">Words</h2>
          <dl className="words">
            {words.map(({ key, entry, to }) => (
              <div key={key}>
                <dt>
                  {to ? <Link to={to}>{entry.term}</Link> : entry.term} <span lang="no">{entry.no}</span>
                </dt>
                <dd>{entry.definition}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {staves.map((s) => (
        <section key={s.number} aria-labelledby={`stave-${s.number}`}>
          <h2 id={`stave-${s.number}`}>
            Stave {ROMAN[s.number - 1]}: {s.title}
          </h2>
          <ul className="hits">
            {hits
              .filter((h) => h.stave === s.number)
              .map((h) => (
                <li key={h.id}>
                  <Link to={hitHref(h, query.trim())}>
                    {snippet(h.text, query).map((part, i) =>
                      part.hit ? <mark key={i}>{part.text}</mark> : <span key={i}>{part.text}</span>,
                    )}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
