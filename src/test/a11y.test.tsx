import { screen } from '@testing-library/react';
import axe from 'axe-core';
import { renderApp } from './render';

/**
 * Kjører axe på hele dokumentet. Fargekontrast sjekkes i tokens.test.ts, siden jsdom ikke beregner farger.
 * Floating UIs usynlige fokusvakter holdes utenfor: i jsdom får de role="button" uten navn, men ikke i ekte
 * nettlesere (sjekket med axe i Chrome).
 */
async function violations() {
  const result = await axe.run(
    { include: [document.body], exclude: [['[data-floating-ui-focus-guard]']] },
    {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
      },
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    },
  );
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

describe('tilgjengelighet (axe)', () => {
  it.each(['/', '/stave/1', '/stave/2', '/finnes-ikke'])('%s har ingen funn', async (path) => {
    renderApp(path);
    expect(await violations()).toEqual([]);
  });

  it.each([
    ['/pictures', 'Pictures'],
    ['/scenes', 'One moment, many artists'],
    ['/london', 'Scrooge’s London'],
    ['/search?q=ghost', 'Search'],
  ])('%s har ingen funn', async (path, title) => {
    renderApp(path);
    await screen.findByRole('heading', { level: 1, name: title });
    expect(await violations()).toEqual([]);
  });

  it('ingen funn med åpen ordliste-popover og innstillinger', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'flint' }));
    expect(await violations()).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Reading settings' }));
    expect(await violations()).toEqual([]);
  });
});
