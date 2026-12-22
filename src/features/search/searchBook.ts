import { getStave, paragraphId, toc } from '../../content';
import { plainText } from '../../lib/markup';
import { findMatches } from '../../lib/search';

export interface Hit {
  stave: number;
  id: string;
  sectionTitle: string;
  text: string;
}

/** Avsnittene med treff, i lesorden. Stavene må være lastet (useStaves). */
export function searchBook(query: string): Hit[] {
  return toc.flatMap(({ number }) =>
    (getStave(number)?.sections ?? []).flatMap((s) =>
      s.paragraphs.flatMap((p, i) => {
        const text = plainText(p);
        return findMatches(text, query).length > 0
          ? [{ stave: number, id: paragraphId(s.id, i), sectionTitle: s.title, text }]
          : [];
      }),
    ),
  );
}

export function hitHref(hit: Hit, query: string): string {
  return `/stave/${hit.stave}?q=${encodeURIComponent(query)}#${hit.id}`;
}
