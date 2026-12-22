/** Så lange blir tekstene under bildene, omtrent to linjer. */
const MAX = 120;
const SHORT = 40;

/**
 * Deler et avsnitt i biter som passer under et bilde: hele setninger når de er korte nok, ellers ledd.
 * Tidspunktene i src/content/lines/ hører til akkurat disse bitene. Endres delingen, må de lages på nytt
 * (se src/content/README.md).
 */
export function captions(text: string): string[] {
  const sentences: string[] = [];
  let from = 0;
  for (const m of text.matchAll(/[.!?]["”’)]*\s+(?=["“‘(]*[A-Z])/g)) {
    // «Mr. Scrooge» er ikke slutten på en setning.
    if (/\b(?:Mr|Mrs|Dr|St)\.\s+$/.test(text.slice(from, m.index + m[0].length))) continue;
    sentences.push(text.slice(from, m.index + m[0].length).trim());
    from = m.index + m[0].length;
  }
  sentences.push(text.slice(from).trim());

  const out: string[] = [];
  for (const sentence of sentences.filter(Boolean)) {
    if (sentence.length <= MAX) {
      const last = out.at(-1);
      // Korte utrop står sammen: «Humbug! Humbug!»
      if (last && last.length < SHORT && last.length + sentence.length < MAX)
        out[out.length - 1] = `${last} ${sentence}`;
      else out.push(sentence);
      continue;
    }
    const parts = sentence.split(/(?<=[,;:—]["”’)]*)\s+/).flatMap(halve);
    let line = '';
    for (const part of parts) {
      if (line && line.length + part.length + 1 > MAX) {
        out.push(line);
        line = part;
      } else line = line ? `${line} ${part}` : part;
    }
    // Ikke la et par ord stå igjen alene.
    if (line.length < 25 && out.at(-1)!.length + line.length < MAX + 25) out[out.length - 1] += ` ${line}`;
    else out.push(line);
  }
  return out;
}

/** Deler et for langt ledd ved mellomrommet nærmest midten. */
function halve(part: string): string[] {
  if (part.length <= MAX) return [part];
  const middle = part.length / 2;
  const spaces = [...part.matchAll(/ /g)].map((m) => m.index);
  const at = spaces.reduce((a, b) => (Math.abs(b - middle) < Math.abs(a - middle) ? b : a), spaces[0] ?? 0);
  return at ? [...halve(part.slice(0, at)), ...halve(part.slice(at + 1))] : [part];
}

/** Hvilken bit som leses. Uten tidspunkter anslås det ut fra lengden. */
export function captionAt(
  parts: string[],
  starts: number[] | undefined,
  time: number,
  fraction: number,
): number {
  if (starts?.length === parts.length)
    return Math.max(
      0,
      starts.findLastIndex((t) => t <= time),
    );
  const total = parts.reduce((n, p) => n + p.length, 0);
  let sum = 0;
  return Math.max(
    0,
    parts.findIndex((p) => (sum += p.length) / total > Math.min(fraction, 0.999)),
  );
}
