import { screen, within } from '@testing-library/react';
import { findParagraph, getStave, toc } from '../../content';
import { ARTISTS, artistLine, yearOf } from '../../content/artists';
import pages from '../../content/pages.json';
import scenes from '../../content/scenes.json';
import places from '../../content/places.json';
import { plainText } from '../../lib/markup';
import { renderApp } from '../../test/render';

describe('galleriet', () => {
  it('viser alle bildene, og hvert av dem lenker til et avsnitt som finnes', async () => {
    renderApp('/pictures');
    await screen.findByRole('heading', { level: 2, name: 'John Leech, 1843' });
    const total = toc
      .flatMap((s) => getStave(s.number)!.sections)
      .reduce((n, s) => n + (s.illustrations?.length ?? 0), 0);
    const links = screen
      .getAllByRole('link')
      .map((a) => /^\/stave\/(\d)#(.+)$/.exec(a.getAttribute('href') ?? ''))
      .filter((m) => m !== null);
    expect(links).toHaveLength(total);
    for (const [, stave, id] of links) expect(findParagraph(Number(stave), id!), id).toBeDefined();
    for (const a of ARTISTS) {
      const region = screen.getByRole('region', { name: artistLine(a) });
      expect(within(region).getAllByRole('img').length).toBeGreaterThan(0);
    }
  });
});

describe('kartet', () => {
  it.each(places)('$name: sitatet står ordrett i avsnittet', (p) => {
    const info = findParagraph(p.stave, p.paragraph);
    expect(plainText(info!.text)).toContain(p.quote);
  });

  it('viser alle stedene med lenke til teksten', async () => {
    renderApp('/london');
    await screen.findByRole('heading', { level: 1, name: 'Scrooge’s London' });
    for (const p of places) {
      expect(screen.getByRole('heading', { level: 3, name: p.name })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: new RegExp(`^Read it in .*: ${p.name}$`) })).toHaveAttribute(
        'href',
        `/stave/${p.stave}#${p.paragraph}`,
      );
    }
  });
});

describe('samme øyeblikk', () => {
  it.each(scenes)('$title: sitatet står i avsnittet, og flere tegnere er med', (scene) => {
    expect(plainText(findParagraph(scene.stave, scene.paragraph)!.text)).toContain(scene.quote);
    const all = toc.flatMap((s) => getStave(s.number)!.sections.flatMap((x) => x.illustrations ?? []));
    const ills = scene.files.map((f) => {
      const ill = all.find((i) => i.file === f);
      expect(ill, f).toBeDefined();
      return ill!;
    });
    const years = ills.map(yearOf);
    // To eller flere, hver tegner én gang, i den rekkefølgen bildene kom ut.
    expect(new Set(ills.map((i) => i.artist ?? 'leech')).size).toBe(ills.length);
    expect(years.length).toBeGreaterThan(1);
    expect(years).toEqual([...years].sort());
  });
});

describe('sidetitlene', () => {
  it.each(pages)('/$path setter samme tittel som HTML-filen har', async (p) => {
    renderApp(`/${p.path}`);
    await screen.findByRole('heading', { level: 1, name: p.title });
    expect(document.title).toBe(`${p.title} · A Christmas Carol`);
  });
});
