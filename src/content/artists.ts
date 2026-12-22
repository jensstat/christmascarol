import type { Illustration } from './schema';

export type ArtistKey = NonNullable<Illustration['artist']>;

export interface Artist {
  key: ArtistKey;
  name: string;
  /** Mangler når vi ikke vet når bildet ble laget */
  year?: number;
  /** Kort om tegneren, til galleriet */
  about: string;
}

/** Først de som har tegnet fortellingen, i den rekkefølgen bildene kom ut. Så bildene av London og havet. */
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
  {
    key: 'microcosm',
    name: 'The Microcosm of London',
    year: 1808,
    about:
      'Pugin drew the buildings and Rowlandson the people. This is the city Scrooge knew as a young man.',
  },
  {
    key: 'boys',
    name: 'Thomas Shotter Boys',
    year: 1842,
    about: 'Lithographs of the streets as they looked the year before the book came out.',
  },
  {
    key: 'dore',
    name: 'Gustave Doré',
    year: 1872,
    about: 'From his book of walks through London, rich and poor, two years after Dickens died.',
  },
  {
    key: 'grimshaw',
    name: 'John Atkinson Grimshaw',
    year: 1880,
    about: 'Moonlight, mist and lit windows, painted when Victoria was still queen.',
  },
  {
    key: 'melbye',
    name: 'Vilhelm Melbye',
    about: 'A Danish painter of the sea. The picture is thought to be his; the date is not known.',
  },
  {
    key: 'others',
    name: 'Pictures from the same century',
    about: 'Single pictures by other artists, chosen because they fit the words being read.',
  },
  {
    key: 'films',
    name: 'The first films',
    about:
      'Silent films from 1901 and 1910. In the lantern show they move; the 1901 one is the oldest film of the book that survives.',
  },
];

/** De som har tegnet nok av fortellingen til at man kan følge én av dem gjennom forestillingen. */
export const STORYTELLERS: ArtistKey[] = [
  'leech',
  'eytinge',
  'barnard',
  'brock',
  'furniss',
  'copping',
  'green',
  'keller',
  'rackham',
];

const byKey = new Map(ARTISTS.map((a) => [a.key, a]));

/** «John Leech, 1843», eller bare navnet når året er ukjent */
export function artistLine({ name, year }: Pick<Artist, 'name' | 'year'>): string {
  return year ? `${name}, ${year}` : name;
}

export function credit(ill: Illustration): string {
  return artistLine({ name: ill.by ?? byKey.get(ill.artist ?? 'leech')!.name, year: yearOf(ill) });
}

export function yearOf(ill: Illustration): number | undefined {
  return ill.year ?? byKey.get(ill.artist ?? 'leech')!.year;
}

/** «Scan: Philip V. Allingham, The Victorian Web» */
export function scanCredit({ by, url }: NonNullable<Illustration['scan']>): string {
  const vw = url.startsWith('https://victorianweb.org/') && by !== 'The Victorian Web';
  return `Scan: ${by}${vw ? ', The Victorian Web' : ''}`;
}
