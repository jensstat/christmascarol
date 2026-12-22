/** Sitatkortet: 1200×1200, i fargene til temaet man leser i. */
export const SIZE = 1200;
const MARGIN = 120;
const FONT = 'Lora, Georgia, serif';

/** Deler teksten i linjer som får plass i bredden. */
export function wrap(text: string, width: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawCard(canvas: HTMLCanvasElement, quote: string, source: string) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(name).trim();
  canvas.width = SIZE;
  canvas.height = SIZE;
  c.fillStyle = color('--paper');
  c.fillRect(0, 0, SIZE, SIZE);

  // Så stor skrift som mulig innenfor det som er igjen over kilden.
  const width = SIZE - 2 * MARGIN;
  const height = SIZE - 2 * MARGIN - 150;
  let size = 84;
  let lines: string[];
  do {
    size -= 2;
    c.font = `400 ${size}px ${FONT}`;
    lines = wrap(quote, width, (s) => c.measureText(s).width);
  } while (size > 24 && lines.length * size * 1.42 > height);

  c.textBaseline = 'alphabetic';
  c.fillStyle = color('--ink');
  const step = size * 1.42;
  let y = MARGIN + (height - lines.length * step) / 2 + size;
  for (const line of lines) {
    c.fillText(line, MARGIN, y);
    y += step;
  }
  c.fillStyle = color('--acc');
  c.font = `400 34px ${FONT}`;
  c.fillText('Charles Dickens, A Christmas Carol', MARGIN, SIZE - MARGIN - 44);
  c.fillStyle = color('--mute');
  c.font = `400 28px ${FONT}`;
  c.fillText(source, MARGIN, SIZE - MARGIN);
}
