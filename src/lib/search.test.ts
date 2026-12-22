import { findMatches, snippet } from './search';

const hits = (text: string, q: string) => findMatches(text, q).map(([s, e]) => text.slice(s, e));

describe('søk', () => {
  it('ser bort fra store bokstaver, aksenter og typen anførselstegn', () => {
    expect(hits('“I don’t know,” said Scrooge.', "DON'T know")).toEqual(['don’t know']);
    expect(hits('like Laocoön himself', 'laocoon')).toEqual(['Laocoön']);
  });

  it('treffer bare der et ord begynner', () => {
    expect(hits('The heart of the art', 'art')).toEqual(['art']);
    expect(hits('ghosts and a ghost', 'ghost')).toEqual(['ghost', 'ghost']);
  });

  it('søker ikke på ett tegn', () => {
    expect(hits('a b c', 'a')).toEqual([]);
  });

  it('lager et utdrag uten å kutte ord', () => {
    const text = `${'word '.repeat(60)}humbug ${'word '.repeat(60)}`;
    const parts = snippet(text, 'humbug', 20);
    expect(parts.map((p) => p.text).join('')).toBe('… word word word humbug word word word word …');
    expect(parts.filter((p) => p.hit).map((p) => p.text)).toEqual(['humbug']);
  });
});
