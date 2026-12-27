import { formatErrors, validateContent } from './validate';

const raw = import.meta.glob<string>(['./*.json', './staves/*.json', './audio/*.json', './help/*.json'], {
  eager: true,
  query: '?raw',
  import: 'default',
});
const files = Object.fromEntries(Object.entries(raw).map(([p, t]) => [`src/content/${p.slice(2)}`, t]));

describe('innholdet', () => {
  it('er gyldig', () => {
    const errors = validateContent(files);
    expect(errors, '\n' + formatErrors(errors)).toEqual([]);
  });
});

describe('validateContent', () => {
  const glossary = JSON.stringify(
    { flint: { term: 'flint', no: 'flint', definition: 'd', context: 'c' } },
    null,
    2,
  );
  const stave = (patch: Record<string, unknown> = {}) =>
    JSON.stringify(
      {
        number: 1,
        title: 'T',
        lede: 'L',
        sections: [
          {
            id: 'a',
            title: 'A',
            notes: ['n'],
            paragraphs: ['Hard as {flint|flint}.'],
          },
        ],
        ...patch,
      },
      null,
      2,
    );

  it('godtar gyldig innhold', () => {
    expect(validateContent({ 'glossary.json': glossary, 'staves/stave-1.json': stave() })).toEqual([]);
  });

  it('finner ukjente ordliste-nøkler, med linjenummer', () => {
    const s = stave().replace('{flint|flint}', '{steel|steel}');
    const errors = validateContent({ 'glossary.json': glossary, 'staves/stave-1.json': s });
    const missing = errors.find((e) => e.message.includes('«steel»'));
    expect(missing?.file).toBe('staves/stave-1.json');
    expect(s.split('\n')[missing!.line - 1]).toContain('{steel|steel}');
  });

  it('finner lydbok-tider som ikke passer med avsnittene', () => {
    const audio = (starts: number[]) =>
      JSON.stringify({
        number: 1,
        reader: 'R',
        source: 'https://example.org/a',
        src: 'https://example.org/a.mp3',
        duration: 10,
        title: 0,
        starts,
      });
    const base = { 'glossary.json': glossary, 'staves/stave-1.json': stave() };
    expect(validateContent({ ...base, 'audio/stave-1.json': audio([1]) })).toEqual([]);
    const messages = (starts: number[]) =>
      validateContent({ ...base, 'audio/stave-1.json': audio(starts) }).map((e) => e.message);
    expect(messages([1, 2])).toContainEqual(expect.stringContaining('starts har 2 tider, men staven har 1'));
    expect(messages([12])).toContainEqual(expect.stringContaining('etter slutten'));
  });

  it('finner avsnitt som mangler i den norske hjelpen, og avsnitt som ikke finnes', () => {
    const base = { 'glossary.json': glossary, 'staves/stave-1.json': stave() };
    const messages = (...ids: string[]) =>
      validateContent({
        ...base,
        'help/stave-1.json': JSON.stringify({
          number: 1,
          paragraphs: Object.fromEntries(ids.map((id) => [id, { no: 'Hard som flint.' }])),
        }),
      }).map((e) => e.message);
    expect(messages('a-1')).toEqual([]);
    expect(messages('a-2')).toEqual([
      'avsnittet «a-2» finnes ikke i stave 1',
      'avsnittet «a-1» mangler norsk oversettelse',
    ]);
  });

  it('finner tomme seksjoner', () => {
    const s = stave({
      sections: [{ id: 'a', title: 'A', notes: ['n'], paragraphs: [] }],
    });
    const messages = validateContent({ 'glossary.json': glossary, 'staves/stave-1.json': s }).map(
      (e) => e.message,
    );
    expect(messages).toContainEqual(expect.stringContaining('minst ett avsnitt'));
  });

  it('finner ødelagt markup', () => {
    const s = stave().replace('{flint|flint}', '{flint|flint} and {flint flint}');
    const messages = validateContent({ 'glossary.json': glossary, 'staves/stave-1.json': s }).map(
      (e) => e.message,
    );
    expect(messages).toEqual(['ødelagt ordliste-markup: {flint flint}']);
  });

  it('melder ugyldig JSON', () => {
    expect(validateContent({ 'staves/stave-1.json': '{ nope' })[0]?.message).toMatch(/ugyldig JSON/);
  });
});
