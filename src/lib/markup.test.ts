import { malformedMarkup, parseMarkup, plainText, termKeys } from './markup';

describe('parseMarkup', () => {
  it('gjør ordliste-markup om til term-tokens', () => {
    expect(parseMarkup('as dead as a {door-nail|door-nail}.')).toEqual([
      { type: 'text', text: 'as dead as a ' },
      { type: 'term', key: 'door-nail', text: 'door-nail' },
      { type: 'text', text: '.' },
    ]);
  });

  it('tolker fet tekst', () => {
    expect(parseMarkup('**Listing:** words')).toEqual([
      { type: 'strong', text: 'Listing:' },
      { type: 'text', text: ' words' },
    ]);
  });

  it('lar HTML stå som ren tekst', () => {
    const tokens = parseMarkup('<img src=x onerror=alert(1)> {flint|flint}');
    expect(tokens[0]).toEqual({ type: 'text', text: '<img src=x onerror=alert(1)> ' });
  });

  it('håndterer tom tekst og tekst uten markup', () => {
    expect(parseMarkup('')).toEqual([]);
    expect(parseMarkup('Bah! Humbug!')).toEqual([{ type: 'text', text: 'Bah! Humbug!' }]);
  });

  it('tolker ord ved start og slutt, og flere etter hverandre', () => {
    expect(parseMarkup('{a|A}{b|B}')).toEqual([
      { type: 'term', key: 'a', text: 'A' },
      { type: 'term', key: 'b', text: 'B' },
    ]);
  });
});

describe('hjelpefunksjoner', () => {
  it('plainText fjerner markup', () => {
    expect(plainText('a {rime|frosty rime} and **bold**')).toBe('a frosty rime and bold');
  });

  it('termKeys lister nøklene', () => {
    expect(termKeys('{a|x} and {b-c|y}')).toEqual(['a', 'b-c']);
  });

  it('malformedMarkup finner ødelagt markup', () => {
    expect(malformedMarkup('{door-nail door-nail} ok')).toEqual(['{door-nail door-nail}']);
    expect(malformedMarkup('{flint|flint')).toEqual(['{flint|flint']);
    expect(malformedMarkup('{flint|flint} fine')).toEqual([]);
  });
});
