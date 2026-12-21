import glossaryJson from './glossary.json';
import tocJson from './staves.json';
import type { Glossary, Stave, TocEntry } from './schema';

export type { Glossary, GlossaryEntry, Illustration, Section, Stave, TocEntry } from './schema';

const staveModules = import.meta.glob<Stave>('./staves/stave-*.json', { eager: true, import: 'default' });

export const glossary: Glossary = glossaryJson;
export const toc: TocEntry[] = tocJson;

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
