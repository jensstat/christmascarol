import tocJson from './staves.json';
import type { Audio, Stave, TocEntry } from './schema';

export type { Audio, Glossary, GlossaryEntry, Illustration, Section, Stave, TocEntry } from './schema';

export const toc: TocEntry[] = tocJson;

const audioModules = import.meta.glob<Audio>('./audio/stave-*.json', { eager: true, import: 'default' });
const audio = new Map<number, Audio>(Object.values(audioModules).map((a) => [a.number, a]));

/** Lydboken for staven, hvis den finnes. Ellers leser nettleseren høyt. */
export function getAudio(n: number): Audio | undefined {
  return audio.get(n);
}

// Hver stave er sin egen fil som lastes først når den trengs, så forsiden slipper hele boka.
const staveLoaders = new Map<number, () => Promise<Stave>>(
  Object.entries(import.meta.glob<Stave>('./staves/stave-*.json', { import: 'default' })).map(
    ([path, load]) => [Number(/stave-(\d+)/.exec(path)![1]), load],
  ),
);
const staves = new Map<number, Stave>();
const listeners = new Set<() => void>();

/** Staven, hvis den er lastet. Bruk loadStave eller useStave for å laste den. */
export function getStave(n: number): Stave | undefined {
  return staves.get(n);
}

export async function loadStave(n: number): Promise<Stave | undefined> {
  const cached = staves.get(n);
  if (cached) return cached;
  const load = staveLoaders.get(n);
  if (!load) return undefined;
  const stave = await load();
  staves.set(n, stave);
  listeners.forEach((l) => l());
  return stave;
}

/** Kalles når en stave er ferdig lastet (til useSyncExternalStore). */
export function onStaveLoaded(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isAvailable(n: number): boolean {
  return staveLoaders.has(n);
}

/** Stabil id for et avsnitt: seksjons-id + nummer i seksjonen, f.eks. `marley-was-dead-2`. */
export function paragraphId(sectionId: string, index: number): string {
  return `${sectionId}-${index + 1}`;
}

export interface ParagraphInfo {
  stave: number;
  staveTitle: string;
  sectionTitle: string;
  text: string;
  /** Avsnittets plass i staven, fra 0, til sortering */
  order: number;
}

/** Slår opp et avsnitt fra id-en, til «Continue reading» og bokmerkelisten. */
export function findParagraph(stave: number, id: string): ParagraphInfo | undefined {
  const st = staves.get(stave);
  if (!st) return undefined;
  let order = 0;
  for (const section of st.sections) {
    const i = section.paragraphs.findIndex((_, pi) => paragraphId(section.id, pi) === id);
    if (i >= 0)
      return {
        stave,
        staveTitle: st.title,
        sectionTitle: section.title,
        text: section.paragraphs[i]!,
        order: order + i,
      };
    order += section.paragraphs.length;
  }
  return undefined;
}
