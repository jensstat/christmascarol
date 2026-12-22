import type { Audio, Illustration, Stave } from '../../content';
import type { ArtistKey } from '../../content/artists';
import focus from './focus.json';

/** Et punkt i bildet, i prosent fra venstre og fra toppen. */
export type Point = [x: number, y: number];

export interface Shot {
  key: string;
  ill: Illustration;
  start: number;
  end: number;
  /** Hele bildet, eller et utsnitt rundt `point`. */
  close: boolean;
  /** Det kameraet ser på. Hele bildet glir også mot dette punktet. */
  point: Point;
}

/** Omtrent så lenge står hvert bilde eller utsnitt. */
const LENGTH = 50;
/**
 * Hva som er verdt å se nærmere på i bildene som står lenge: et ansikt, en lampe, en hånd. Valgt ved å se på
 * hvert bilde. Manuskriptsidene leses ovenfra og ned.
 */
const POINTS = focus as unknown as Record<string, Point[]>;
const PAGE: Point[] = [
  [50, 15],
  [50, 50],
  [50, 85],
];

export function pointsIn(file: string): Point[] {
  return POINTS[file.replace(/\.jpg$/, '')] ?? (file.startsWith('manuscript-') ? PAGE : []);
}

/**
 * Når hvert bilde vises. Et bilde kommer når avsnittet det hører til, leses, og står til det neste. Der
 * det går lenge, klippes det mellom hele bildet og utsnitt av det, som i en dokumentarfilm.
 *
 * Med `artist` vises bare den tegnerens bilder der tegneren har tegnet øyeblikket. Ellers vises de andres.
 */
export function shotsFor(stave: Stave, audio: Audio, artist: ArtistKey | null = null): Shot[] {
  let first = 0;
  const groups: { start: number; ills: Illustration[] }[] = [];
  for (const section of stave.sections) {
    const last = section.paragraphs.length - 1;
    for (const ill of section.illustrations ?? []) {
      const start = audio.starts[first + Math.min(ill.at, last)]!;
      const group = groups.at(-1);
      if (group?.start === start) group.ills.push(ill);
      else groups.push({ start, ills: [ill] });
    }
    first += section.paragraphs.length;
  }
  let previous: Illustration | undefined;
  return groups.flatMap(({ start, ills: all }, g) => {
    const end = groups[g + 1]?.start ?? audio.duration;
    const own = all.filter((ill) => artist && (ill.artist ?? 'leech') === artist);
    const ills = own.length ? own : [...all];
    // Er det bare filmklipp her, og mer enn litt tid igjen, kommer forrige bilde tilbake etterpå.
    const left = end - start - ills.reduce((sum, ill) => sum + (ill.seconds ?? Infinity), 0);
    if (left > 5 && previous) ills.push(previous);
    previous = ills.findLast((ill) => !ill.film) ?? previous;
    // Filmklippene varer så lenge de varer. De andre deler resten av tiden.
    const films = ills.filter((ill) => ill.seconds);
    const fixed = films.reduce((sum, ill) => sum + ill.seconds!, 0);
    const share = (end - start - fixed) / (ills.length - films.length);
    let next = start;
    return ills.flatMap((ill, i) => {
      const from = next;
      const alone = films.length === ills.length && i === ills.length - 1;
      const each = alone ? end - from : (ill.seconds ?? share);
      next += each;
      const count = ill.film ? 1 : Math.max(1, Math.round(each / LENGTH));
      const points = pointsIn(ill.file);
      return Array.from({ length: count }, (_, k) => {
        const view = k % (points.length + 1);
        return {
          key: `${g}-${ill.file}-${k}`,
          ill,
          start: from + (k * each) / count,
          end: from + ((k + 1) * each) / count,
          close: view > 0,
          point: points[Math.max(0, view - 1)] ?? [50, 40],
        };
      });
    });
  });
}
