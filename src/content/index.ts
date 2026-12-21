import glossaryJson from './glossary.json';
import tocJson from './staves.json';
import type { Audio, Glossary, Stave, TocEntry } from './schema';

export type { Audio, Glossary, GlossaryEntry, Illustration, Section, Stave, TocEntry } from './schema';

const staveModules = import.meta.glob<Stave>('./staves/stave-*.json', { eager: true, import: 'default' });

export const glossary: Glossary = glossaryJson;
export const toc: TocEntry[] = tocJson;

const audioModules = import.meta.glob<Audio>('./audio/stave-*.json', { eager: true, import: 'default' });
const audio = new Map<number, Audio>(Object.values(audioModules).map((a) => [a.number, a]));

/** Lydboken for staven, hvis den finnes. Ellers leser nettleseren høyt. */
export function getAudio(n: number): Audio | undefined {
  return audio.get(n);
}

const staves = new Map<number, Stave>(Object.values(staveModules).map((s) => [s.number, s]));

export function getStave(n: number): Stave | undefined {
  return staves.get(n);
}

export function isAvailable(n: number): boolean {
  return staves.has(n);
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
