import { z } from 'zod';

const nonEmpty = z.string().trim().min(1, 'kan ikke være tom');

export const glossaryEntrySchema = z.strictObject({
  term: nonEmpty,
  /** Norsk oversettelse */
  no: nonEmpty,
  definition: nonEmpty,
  context: nonEmpty,
});

export const glossarySchema = z.record(
  z.string().regex(/^[a-z0-9-]+$/, 'nøkler skrives med små bokstaver, tall og bindestrek'),
  glossaryEntrySchema,
);

export const sectionSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id skrives med små bokstaver, tall og bindestrek'),
  title: nonEmpty,
  /** Marginnotater: kort om det som er verdt å legge merke til og nyte. Kan være tom. */
  notes: z.array(nonEmpty),
  paragraphs: z.array(nonEmpty).min(1, 'seksjonen må ha minst ett avsnitt'),
});

export const staveSchema = z.strictObject({
  number: z.number().int().min(1).max(5),
  title: nonEmpty,
  lede: nonEmpty,
  sections: z.array(sectionSchema).min(1),
});

export const tocSchema = z
  .array(z.strictObject({ number: z.number().int().min(1).max(5), title: nonEmpty }))
  .length(5);

export type GlossaryEntry = z.infer<typeof glossaryEntrySchema>;
export type Glossary = z.infer<typeof glossarySchema>;
export type Section = z.infer<typeof sectionSchema>;
export type Stave = z.infer<typeof staveSchema>;
export type TocEntry = z.infer<typeof tocSchema>[number];
