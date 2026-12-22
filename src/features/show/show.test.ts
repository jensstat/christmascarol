import { existsSync } from 'node:fs';
import { getAudio, getStave, loadStave, toc } from '../../content';
import { STORYTELLERS } from '../../content/artists';
import { flatten } from '../reader/flatten';
import { captionAt, captions } from './captions';
import { BELLS, bellTimes } from '../fire/bells';
import focus from './focus.json';
import { pointsIn, shotsFor } from './shots';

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

    it('lar filmklippene gå én gang, og lar ikke et stillestående klipp fylle resten', () => {
      for (const s of shotsFor(getStave(number)!, audio)) {
        if (!s.ill.film) continue;
        expect(existsSync(`public/films/${s.ill.film}`), s.ill.film).toBe(true);
        expect(s.close, s.key).toBe(false);
        const over = s.end - s.start - s.ill.seconds!;
        expect(over, s.key).toBeGreaterThan(-1);
        expect(over, s.key).toBeLessThanOrEqual(5);
      }
    });

    it('viser bare den valgte tegneren der tegneren har tegnet øyeblikket, uten hull', () => {
      for (const artist of STORYTELLERS) {
        const shots = shotsFor(getStave(number)!, audio, artist);
        const own = getStave(number)!
          .sections.flatMap((s) => s.illustrations ?? [])
          .filter((i) => (i.artist ?? 'leech') === artist);
        const shown = new Set(shots.map((s) => s.ill.file));
        for (const ill of own) expect(shown).toContain(ill.file);
        shots.forEach((s, i) => i > 0 && expect(s.start).toBeCloseTo(shots[i - 1]!.end, 3));
        expect(shots.at(-1)!.end).toBeCloseTo(audio.duration, 3);
      }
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

    it('har valgt hva kameraet ser på i alle bildene som deles opp', () => {
      const shots = shotsFor(getStave(number)!, audio);
      for (const { ill } of shots.filter((s, i) => s.ill === shots[i - 1]?.ill))
        expect(pointsIn(ill.file).length, ill.file).toBeGreaterThan(0);
      // Aldri samme utsnitt to ganger på rad.
      shots.forEach((s, i) => {
        const before = shots[i - 1];
        if (before?.ill === s.ill && before.close === s.close) expect(s.point).not.toEqual(before.point);
      });
    });

    it('begynner med tittelen rett før første avsnitt', () => {
      const before = audio.starts[0]! - audio.title;
      expect(before).toBeGreaterThan(6);
      expect(before).toBeLessThan(13);
    });

    it('vet når klokkene slår', () => {
      const starts = lines[`../../content/lines/stave-${number}.json`]!;
      const times = bellTimes(number, paragraphs, starts);
      expect(times).toHaveLength(BELLS.filter((b) => b.stave === number).length);
    });
  });
});

it('har bare utsnitt for bilder som finnes', () => {
  const files = toc
    .flatMap((s) => getStave(s.number)!.sections.flatMap((x) => x.illustrations ?? []))
    .map((i) => i.file.replace('.jpg', ''));
  for (const [file, points] of Object.entries(focus)) {
    expect(files).toContain(file);
    for (const n of points.flat()) {
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(100);
    }
  }
});
