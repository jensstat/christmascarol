/**
 * Søk som ikke bryr seg om store bokstaver, aksenter eller hvilken type anførselstegn som er brukt.
 * Hvert tegn blir til nøyaktig ett tegn, så posisjonene passer med den opprinnelige teksten.
 */
export function fold(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === '’' || c === '‘') out += "'";
    else if (c === '“' || c === '”') out += '"';
    else if (c === '—' || c === '–') out += '-';
    else if (/\s/.test(c)) out += ' ';
    else {
      const base = c.normalize('NFD')[0]!.toLowerCase();
      out += base.length === 1 ? base : c;
    }
  }
  return out;
}

export function cleanQuery(q: string): string {
  return fold(q).trim().replace(/ +/g, ' ');
}

/** Minste antall tegn det søkes på. */
export const MIN_QUERY = 2;

/** Treffene i teksten som [start, slutt). Et treff må begynne der et ord begynner. */
export function findMatches(text: string, query: string): [number, number][] {
  const q = cleanQuery(query);
  if (q.length < MIN_QUERY) return [];
  const t = fold(text);
  const hits: [number, number][] = [];
  for (let i = t.indexOf(q); i >= 0; i = t.indexOf(q, i + q.length)) {
    if (i === 0 || !/[a-zæøå0-9]/.test(t[i - 1]!) || !/[a-zæøå0-9]/.test(q[0]!)) hits.push([i, i + q.length]);
  }
  return hits;
}

/** Et utdrag rundt det første treffet, delt i biter der `hit` er selve treffene. */
export function snippet(text: string, query: string, around = 90): { text: string; hit: boolean }[] {
  const matches = findMatches(text, query);
  const first = matches[0];
  if (!first) return [{ text, hit: false }];
  let from = Math.max(0, first[0] - around);
  let to = Math.min(text.length, first[1] + around);
  // Ikke kutt midt i et ord.
  if (from > 0) from = text.indexOf(' ', from) + 1;
  if (to < text.length) to = Math.max(first[1], text.lastIndexOf(' ', to));
  const parts: { text: string; hit: boolean }[] = [];
  let at = from;
  for (const [s, e] of matches) {
    if (s < from || e > to) continue;
    if (s > at) parts.push({ text: text.slice(at, s), hit: false });
    parts.push({ text: text.slice(s, e), hit: true });
    at = e;
  }
  if (at < to) parts.push({ text: text.slice(at, to), hit: false });
  if (from > 0) parts.unshift({ text: '… ', hit: false });
  if (to < text.length) parts.push({ text: ' …', hit: false });
  return parts;
}
