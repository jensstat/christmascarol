import { paragraphId, type Stave } from '../../content';
import { plainText } from '../../lib/markup';

export interface FlatParagraph {
  id: string;
  sectionIndex: number;
  sectionTitle: string;
  /** Teksten uten markup, til opplesing */
  text: string;
}

/** Alle avsnittene i en stave i lesrekkefølge. */
export function flatten(stave: Stave): FlatParagraph[] {
  return stave.sections.flatMap((s, sectionIndex) =>
    s.paragraphs.map((p, i) => ({
      id: paragraphId(s.id, i),
      sectionIndex,
      sectionTitle: s.title,
      text: plainText(p),
    })),
  );
}
