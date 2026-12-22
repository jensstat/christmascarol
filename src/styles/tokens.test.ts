import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/tokens.css', 'utf8');

function theme(name: string): Record<string, string> {
  const block = new RegExp(`\\[data-theme='${name}'\\]\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? '';
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** [tekst, bakgrunn, minstekrav] – 4.5 for vanlig tekst, 3 for grafikk og store tegn. */
const pairs: [string, string, number][] = [
  ['ink', 'bg', 4.5],
  ['ink', 'paper', 4.5],
  ['ink', 'hl', 4.5],
  ['ink', 'chip', 4.5],
  ['mute', 'bg', 4.5],
  ['mute', 'paper', 4.5],
  ['mute', 'chip', 4.5],
  ['acc', 'bg', 4.5],
  ['acc', 'paper', 4.5],
  ['holly', 'paper', 4.5],
  ['on-acc', 'acc', 4.5],
  ['on-holly', 'holly', 4.5],
];

describe.each(['light', 'sepia', 'red', 'dark'])('tema %s', (name) => {
  const t = theme(name);

  it('har de samme tokenene som lyst tema', () => {
    expect(Object.keys(t).sort()).toEqual(Object.keys(theme('light')).sort());
  });

  it.each(pairs)('%s på %s oppfyller WCAG AA', (fg, bg, min) => {
    expect(contrast(t[fg]!, t[bg]!)).toBeGreaterThanOrEqual(min);
  });
});
