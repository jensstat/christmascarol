import { formatErrors, validateContent } from './validate';

const raw = import.meta.glob<string>(['./*.json', './staves/*.json'], {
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
            summary: 'S',
            notes: ['n'],
            discuss: 'd',
            paragraphs: ['Hard as {flint|flint}.'],
          },
        ],
        quiz: [{ question: 'Q', options: ['x', 'y'], answer: 1, explanation: 'e' }],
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

  it('finner quizsvar som ikke finnes', () => {
    const s = stave({ quiz: [{ question: 'Q', options: ['x', 'y'], answer: 2, explanation: 'e' }] });
    const errors = validateContent({ 'glossary.json': glossary, 'staves/stave-1.json': s });
    expect(errors.map((e) => e.message).join()).toMatch(/answer peker på et svaralternativ som ikke finnes/);
    expect(s.split('\n')[errors[0]!.line - 1]).toContain('"answer": 2');
  });

  it('finner tomme seksjoner', () => {
    const s = stave({
      sections: [{ id: 'a', title: 'A', summary: 'S', notes: ['n'], discuss: 'd', paragraphs: [] }],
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
