import { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Icon } from '../../components/Icon';
import { getStave, toc } from '../../content';
import { useStaves } from '../../content/useStave';
import { cleanQuery, findMatches, MIN_QUERY } from '../../lib/search';
import { hitHref, searchBook } from './searchBook';
import './search.css';

/** Treffene i et avsnitt som tekstområder, også når et treff går over et ordliste-ord. */
function rangesIn(paragraph: Element, query: string): Range[] {
  const nodes: { node: Text; start: number }[] = [];
  let text = '';
  const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    nodes.push({ node, start: text.length });
    text += node.data;
  }
  const locate = (pos: number, end: boolean) => {
    const n = nodes.findLast((x) => (end ? x.start < pos : x.start <= pos))!;
    return [n.node, pos - n.start] as const;
  };
  return findMatches(text, query).map(([s, e]) => {
    const range = document.createRange();
    range.setStart(...locate(s, false));
    range.setEnd(...locate(e, true));
    return range;
  });
}

/**
 * Når man kommer fra søket (?q=…): markerer treffene i teksten og lar leseren hoppe mellom dem, også
 * videre til neste stave. Markeringen bruker CSS Custom Highlight, så teksten i DOM-en ikke endres.
 */
export function SearchBar({ stave }: { stave: number }) {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const active = cleanQuery(query).length >= MIN_QUERY;
  useStaves(active ? toc.map((s) => s.number) : []);
  const ready = toc.every((s) => getStave(s.number));
  const { hash } = useLocation();
  const navigate = useNavigate();
  const id = decodeURIComponent(hash.slice(1));
  const hits = useMemo(() => (active && ready ? searchBook(query) : []), [active, ready, query]);
  const current = hits.findIndex((h) => h.stave === stave && h.id === id);

  useEffect(() => {
    if (!active || typeof Highlight === 'undefined' || !CSS.highlights) return;
    const all = [...document.querySelectorAll('.reader .para[id]')];
    const here = all.filter((p) => p.id === id);
    CSS.highlights.set('search', new Highlight(...all.flatMap((p) => rangesIn(p, query))));
    CSS.highlights.set('search-current', new Highlight(...here.flatMap((p) => rangesIn(p, query))));
    return () => {
      CSS.highlights.delete('search');
      CSS.highlights.delete('search-current');
    };
  }, [active, query, id, stave]);

  if (!active || hits.length === 0) return null;
  // Har man bladd seg bort fra treffene, går «neste» til det første.
  const go = (step: number) => {
    const next = current < 0 ? 0 : (current + step + hits.length) % hits.length;
    void navigate(hitHref(hits[next]!, query));
  };
  return (
    <div className="search-bar" role="region" aria-label="Search results">
      <Link to={`/search?q=${encodeURIComponent(query)}`}>“{query}”</Link>
      <span role="status">{current < 0 ? `${hits.length} places` : `${current + 1} of ${hits.length}`}</span>
      <button type="button" aria-label="Previous match" onClick={() => go(-1)}>
        <Icon name="up" />
      </button>
      <button type="button" aria-label="Next match" onClick={() => go(1)}>
        <Icon name="down" />
      </button>
      <button
        type="button"
        aria-label="Close search"
        onClick={() => {
          params.delete('q');
          setParams(params, { replace: true, preventScrollReset: true });
        }}
      >
        <Icon name="cross" />
      </button>
    </div>
  );
}
