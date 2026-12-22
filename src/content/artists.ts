import type { Illustration } from './schema';

export type ArtistKey = NonNullable<Illustration['artist']>;

export interface Artist {
  key: ArtistKey;
  name: string;
  year: number;
  /** Kort om tegneren, til galleriet */
  about: string;
}

/** I den rekkefølgen bildene kom ut. */
export const ARTISTS: Artist[] = [
  {
    key: 'leech',
    name: 'John Leech',
    year: 1843,
    about: 'The pictures Dickens’ first readers saw. Four were printed as etchings and coloured by hand.',
  },
  {
    key: 'dickens',
    name: 'Dickens’ manuscript',
    year: 1843,
    about: 'Pages in Dickens’ own hand, with his crossings-out. He wrote the whole book in about six weeks.',
  },
  {
    key: 'eytinge',
    name: 'Sol Eytinge Jr.',
    year: 1868,
    about: 'Drawn for an American edition. No other artist here gives the Cratchits so much room.',
  },
  {
    key: 'abbey',
    name: 'E. A. Abbey',
    year: 1876,
    about: 'Wood engravings for the American Household Edition.',
  },
  {
    key: 'barnard',
    name: 'Fred Barnard',
    year: 1878,
    about: 'Drawn for the British Household Edition, full of London street life.',
  },
  {
    key: 'williams',
    name: 'George Alfred Williams',
    year: 1905,
    about: 'Densely shaded pen drawings of the quieter moments.',
  },
  {
    key: 'brock',
    name: 'C. E. Brock',
    year: 1905,
    about: 'Light, quick pen drawings, and two pages in colour.',
  },
  {
    key: 'furniss',
    name: 'Harry Furniss',
    year: 1910,
    about: 'Restless pen and wash, with several scenes crowding the same page.',
  },
  {
    key: 'copping',
    name: 'Harold Copping',
    year: 1911,
    about: 'Warm and close to his people. He came back to the Cratchits in 1924 for a children’s book.',
  },
  {
    key: 'green',
    name: 'Charles Green',
    year: 1912,
    about:
      'Followed the story from first page to last. He died in 1898, and the pictures were reprinted in this edition.',
  },
  {
    key: 'keller',
    name: 'Arthur I. Keller',
    year: 1914,
    about: 'Eight paintings for an American edition, full of colour and movement.',
  },
  {
    key: 'rackham',
    name: 'Arthur Rackham',
    year: 1915,
    about: 'Watercolours and silhouettes, closer to a fairy tale than to London.',
  },
];

const byKey = new Map(ARTISTS.map((a) => [a.key, a]));

/** «John Leech, 1843» */
export function credit(ill: Illustration): string {
  const a = byKey.get(ill.artist ?? 'leech')!;
  return `${a.name}, ${yearOf(ill)}`;
}

export function yearOf(ill: Illustration): number {
  return ill.year ?? byKey.get(ill.artist ?? 'leech')!.year;
}

/** «Scan: Philip V. Allingham, The Victorian Web» */
export function scanCredit({ by, url }: NonNullable<Illustration['scan']>): string {
  const vw = url.startsWith('https://victorianweb.org/') && by !== 'The Victorian Web';
  return `Scan: ${by}${vw ? ', The Victorian Web' : ''}`;
}
