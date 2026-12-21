/**
 * Tolker innholdsmarkup til tokens, uten HTML:
 *   {nøkkel|ord}  → ord med ordliste-oppslag
 *   **tekst**     → fet tekst
 * Alt annet er ren tekst og blir escapet av React når det rendres.
 */
export type Token =
  | { type: 'text'; text: string }
  | { type: 'term'; key: string; text: string }
  | { type: 'strong'; text: string };

const PATTERN = /\{([a-z0-9-]+)\|([^{}|]+)\}|\*\*([^*]+)\*\*/g;

export function parseMarkup(source: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const m of source.matchAll(PATTERN)) {
    const at = m.index;
    if (at > last) tokens.push({ type: 'text', text: source.slice(last, at) });
    if (m[1] !== undefined && m[2] !== undefined) tokens.push({ type: 'term', key: m[1], text: m[2] });
    else if (m[3] !== undefined) tokens.push({ type: 'strong', text: m[3] });
    last = at + m[0].length;
  }
  if (last < source.length) tokens.push({ type: 'text', text: source.slice(last) });
  return tokens;
}

/** Teksten uten markup, f.eks. til opplesing og søk. */
export function plainText(source: string): string {
  return parseMarkup(source)
    .map((t) => t.text)
    .join('');
}

/** Ordliste-nøklene som brukes i teksten. */
export function termKeys(source: string): string[] {
  return parseMarkup(source).flatMap((t) => (t.type === 'term' ? [t.key] : []));
}

/** Finner markup som ser ut som et ordliste-oppslag, men ikke kan tolkes (f.eks. manglende | eller }). */
export function malformedMarkup(source: string): string[] {
  const stripped = source.replace(PATTERN, '');
  return stripped.match(/\{[^}]*\}?|\}/g) ?? [];
}
