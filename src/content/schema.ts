import { z } from 'zod';

const nonEmpty = z.string().trim().min(1, 'kan ikke være tom');

export const glossaryEntrySchema = z.strictObject({
  term: nonEmpty,
  /** Norsk oversettelse */
  no: nonEmpty,
  definition: nonEmpty,
  /** Bakgrunn, der det er noe mer å si enn hva ordet betyr. */
  context: nonEmpty.optional(),
});

export const glossarySchema = z.record(
  z.string().regex(/^[a-z0-9-]+$/, 'nøkler skrives med små bokstaver, tall og bindestrek'),
  glossaryEntrySchema,
);

export const illustrationSchema = z.strictObject({
  /** Står foran avsnitt nummer `at` (fra 0) i seksjonen. Lik antall avsnitt = etter siste avsnitt. */
  at: z.number().int().min(0),
  /** Filnavn i public/illustrations/ */
  file: z.string().regex(/^[a-z0-9-]+\.(jpg|png|webp)$/),
  title: nonEmpty,
  alt: nonEmpty,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Hvem som tegnet bildet (`dickens` = en side av manuset). Uten feltet: John Leech, førsteutgaven 1843. */
  artist: z
    .enum([
      'dickens',
      'leech',
      'eytinge',
      'abbey',
      'barnard',
      'williams',
      'brock',
      'furniss',
      'copping',
      'green',
      'keller',
      'rackham',
      'microcosm',
      'boys',
      'dore',
      'grimshaw',
      'melbye',
      'others',
      'films',
    ])
    .optional(),
  /** Navnet på kunstneren når `artist` er `others` eller `films`. */
  by: nonEmpty.optional(),
  /** Et stumt klipp i public/films/. `file` er da et stillbilde fra klippet. */
  film: z
    .string()
    .regex(/^[a-z0-9-]+\.mp4$/)
    .optional(),
  /** Så mange sekunder står bildet i lysbildeforestillingen. Uten feltet deler bildene tiden likt. */
  seconds: z.number().positive().optional(),
  /** Når bildet kom ut, hvis det var et annet år enn tegnerens andre (se artists.ts). */
  year: z.number().int().optional(),
  /**
   * `false`: bildet vises i lysbildeforestillingen, galleriet og «samme øyeblikk», men ikke i lesevisningen.
   * Brukes der teksten er for kort til at alle bildene får plass i margen.
   */
  inText: z.literal(false).optional(),
  /** De store fargeplansjene (Leech og Rackham) står alltid i teksten. De andre står i høyremargen når det er plass. */
  plate: z.boolean().optional(),
  /**
   * Hvem som skannet bildet, og siden det ligger på. Vilkårene til Victorian Web krever at begge
   * vises ved bildet.
   */
  scan: z
    .strictObject({
      by: nonEmpty,
      url: z.url(),
    })
    .optional(),
});

export const sectionSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id skrives med små bokstaver, tall og bindestrek'),
  title: nonEmpty,
  /** Marginnotater: kort om det som er verdt å legge merke til og nyte. Kan være tom. */
  notes: z.array(nonEmpty),
  illustrations: z.array(illustrationSchema).optional(),
  paragraphs: z.array(nonEmpty).min(1, 'seksjonen må ha minst ett avsnitt'),
});

export const staveSchema = z.strictObject({
  number: z.number().int().min(1).max(5),
  title: nonEmpty,
  lede: nonEmpty,
  sections: z.array(sectionSchema).min(1),
});

/** Lydbok for én stave: et LibriVox-opptak og starttiden til hvert avsnitt. */
export const audioSchema = z.strictObject({
  number: z.number().int().min(1).max(5),
  reader: nonEmpty,
  /** Side for opptaket hos LibriVox / Internet Archive */
  source: z.url(),
  /** MP3-filen */
  src: z.url(),
  /** Lengde i sekunder */
  duration: z.number().positive(),
  /** Når oppleseren begynner på tittelen («Stave one. Marley’s Ghost.»), like før første avsnitt. */
  title: z.number().min(0),
  /** Starttid i sekunder for hvert avsnitt, i samme rekkefølge som i staven */
  starts: z.array(z.number().min(0)),
});

export const helpEntrySchema = z.strictObject({
  /** Avsnittet på norsk */
  no: nonEmpty,
  /** Kort forklaring der de fleste stopper opp. Vises på «Some» og «More». */
  some: nonEmpty.optional(),
  /** Ironien, tida boka er skrevet i, og det som er vanskelig å få med seg. Vises bare på «More». */
  more: nonEmpty.optional(),
});

/** Norsk hjelp til én stave, med avsnitts-id som nøkkel. */
export const helpSchema = z.strictObject({
  number: z.number().int().min(1).max(5),
  paragraphs: z.record(z.string(), helpEntrySchema),
});

export const tocSchema = z
  .array(z.strictObject({ number: z.number().int().min(1).max(5), title: nonEmpty }))
  .length(5);

export type GlossaryEntry = z.infer<typeof glossaryEntrySchema>;
export type Glossary = z.infer<typeof glossarySchema>;
export type Section = z.infer<typeof sectionSchema>;
export type Illustration = z.infer<typeof illustrationSchema>;
export type Stave = z.infer<typeof staveSchema>;
export type Audio = z.infer<typeof audioSchema>;
export type HelpEntry = z.infer<typeof helpEntrySchema>;
export type Help = z.infer<typeof helpSchema>;
export type TocEntry = z.infer<typeof tocSchema>[number];
