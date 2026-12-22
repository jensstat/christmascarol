import { getAudio, getStave, loadStave, toc } from '../../content';
import { flatten } from '../reader/flatten';
import { captionAt, captions } from './captions';
import { shotsFor } from './shots';

await Promise.all(toc.map((s) => loadStave(s.number)));
const lines = import.meta.glob<number[][]>('../../content/lines/stave-*.json', {
  eager: true,
  import: 'default',
});

describe('tekstene under bildene', () => {
  it('deler ikke etter Mr., og lar korte utrop stå sammen', () => {
    expect(captions('“Mr. Scrooge!” said Bob; “I’ll give you Mr. Scrooge!”')).toHaveLength(1);
    expect(captions('“Bah!” said Scrooge. “Humbug!”')).toEqual(['“Bah!” said Scrooge. “Humbug!”']);
  });

  it('anslår biten ut fra lengden når tidspunktene mangler', () => {
    expect(captionAt(['aaaa', 'bbbb'], undefined, 0, 0.2)).toBe(0);
    expect(captionAt(['aaaa', 'bbbb'], undefined, 0, 1)).toBe(1);
    expect(captionAt(['a', 'b', 'c'], [1, 5, 9], 6, 0)).toBe(1);
  });

  describe.each(toc)('stave $number', ({ number }) => {
    const paragraphs = flatten(getStave(number)!);
    const audio = getAudio(number)!;

    it('har med hvert ord, i biter som får plass', () => {
      for (const p of paragraphs) {
        const parts = captions(p.text);
        expect(parts.join(' ')).toBe(p.text.replace(/\s+/g, ' ').trim());
        for (const part of parts) expect(part.length, part).toBeLessThanOrEqual(145);
      }
    });

    it('har ett tidspunkt per bit, i rekkefølge og innenfor avsnittet', () => {
      const starts = lines[`../../content/lines/stave-${number}.json`]!;
      expect(starts).toHaveLength(paragraphs.length);
      paragraphs.forEach((p, i) => {
        const s = starts[i]!;
        expect(s, p.id).toHaveLength(captions(p.text).length);
        expect(s, p.id).toEqual([...s].sort((a, b) => a - b));
        expect(s[0], p.id).toBeGreaterThanOrEqual(audio.starts[i]!);
        expect(s.at(-1), p.id).toBeLessThanOrEqual(audio.starts[i + 1] ?? audio.duration);
      });
    });

    it('viser alle bildene, uten hull og ikke for lenge om gangen', () => {
      const shots = shotsFor(getStave(number)!, audio);
      const all = getStave(number)!.sections.flatMap((s) => s.illustrations ?? []);
      expect(new Set(shots.map((s) => s.ill.file)).size).toBe(all.length);
      expect(new Set(shots.map((s) => s.key)).size).toBe(shots.length);
      shots.forEach((s, i) => {
        expect(s.end - s.start).toBeLessThan(80);
        if (i > 0) expect(s.start).toBeCloseTo(shots[i - 1]!.end, 3);
      });
      expect(shots.at(-1)!.end).toBeCloseTo(audio.duration, 3);
    });
  });
});
