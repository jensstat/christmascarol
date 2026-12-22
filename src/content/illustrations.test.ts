import { existsSync } from 'node:fs';
import { getStave, loadStave, toc } from '.';

await Promise.all(toc.map((s) => loadStave(s.number)));

const staves = toc.map((s) => getStave(s.number)!);

describe('illustrasjonene', () => {
  it('finnes i hver stave', () => {
    for (const stave of staves) {
      const count = stave.sections.flatMap((s) => s.illustrations ?? []).length;
      expect(count, `Stave ${stave.number}`).toBeGreaterThan(0);
    }
  });

  it('har JPEG og AVIF i public/illustrations', () => {
    for (const ill of staves.flatMap((st) => st.sections.flatMap((s) => s.illustrations ?? []))) {
      expect(ill.file).toMatch(/\.jpg$/);
      expect(existsSync(`public/illustrations/${ill.file}`), ill.file).toBe(true);
      expect(existsSync(`public/illustrations/${ill.file.replace(/\.jpg$/, '.avif')}`), ill.file).toBe(true);
    }
  });

  it('har alt-tekst som beskriver mer enn tittelen', () => {
    for (const ill of staves.flatMap((st) => st.sections.flatMap((s) => s.illustrations ?? []))) {
      expect(ill.alt.length, ill.file).toBeGreaterThan(ill.title.length + 20);
    }
  });

  it('fra Victorian Web krediterer skanneren og lenker til siden sin', () => {
    const vw = ['eytinge', 'abbey', 'barnard', 'furniss', 'brock', 'copping', 'green', 'dore'];
    for (const ill of staves.flatMap((st) => st.sections.flatMap((s) => s.illustrations ?? []))) {
      if (!vw.includes(ill.artist ?? 'leech')) continue;
      expect(ill.scan?.by, ill.file).toBeTruthy();
      expect(ill.scan?.url, ill.file).toMatch(/^https:\/\/victorianweb\.org\//);
    }
  });
});
