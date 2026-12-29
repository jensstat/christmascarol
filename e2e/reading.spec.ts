import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** 60 sekunder stillhet, så testene ikke er avhengige av archive.org. */
function silence(): Buffer {
  const rate = 8000;
  const data = Buffer.alloc(rate * 60, 128);
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate, 28);
  head.writeUInt16LE(1, 32);
  head.writeUInt16LE(8, 34);
  head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

test.describe('lesing', () => {
  test.use({ serviceWorkers: 'block' });

  test.beforeEach(async ({ context }) => {
    const body = silence();
    // Svarer på deler av filen, som archive.org gjør. Ellers kan ikke Chrome spole.
    await context.route(/archive\.org/, (route) => {
      const range = /bytes=(\d+)-(\d*)/.exec(route.request().headers()['range'] ?? '');
      const from = Number(range?.[1] ?? 0);
      const to = range?.[2] ? Number(range[2]) : body.length - 1;
      return route.fulfill({
        status: range ? 206 : 200,
        contentType: 'audio/wav',
        headers: {
          'Accept-Ranges': 'bytes',
          ...(range && { 'Content-Range': `bytes ${from}-${to}/${body.length}` }),
        },
        body: body.subarray(from, to + 1),
      });
    });
  });

  test('begynner fra tittelsiden og går videre til neste stave', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Begin reading' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Marley’s Ghost' })).toBeVisible();
    await page.getByRole('link', { name: /^The First of the Three Spirits →/ }).click();
    await expect(page).toHaveURL(/\/stave\/2$/);
  });

  test('slår opp et ord og får fokus tilbake', async ({ page }) => {
    await page.goto('/stave/1');
    const word = page.getByRole('button', { name: 'ironmongery' });
    await word.click();
    await expect(page.getByRole('dialog')).toContainText('jernvarer');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(word).toBeFocused();
  });

  test('spiller av og markerer avsnittet', async ({ page }) => {
    await page.goto('/stave/1');
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
    await expect(page.locator('#marley-was-dead-1')).toHaveAttribute('aria-current', 'true');
  });

  test('husker stedet og bokmerket', async ({ page }) => {
    await page.goto('/stave/2#fezziwigs-ball-6');
    await page.getByRole('button', { name: 'Bookmark' }).click();
    await expect(page.locator('#fezziwigs-ball-6').getByRole('img', { name: 'Bookmarked' })).toBeAttached();
    await page.goto('/');
    await expect(page.getByRole('region', { name: 'Bookmarks' }).getByRole('listitem')).toHaveCount(1);
    await page.getByRole('link', { name: 'Continue reading' }).click();
    await expect(page.locator('#fezziwigs-ball-6')).toBeInViewport();
  });

  test('søker og hopper mellom treff på tvers av staves', async ({ page }) => {
    await page.goto('/search');
    await page.getByRole('searchbox').fill('surplus population');
    await page
      .getByRole('region', { name: /Stave I:/ })
      .getByRole('link')
      .first()
      .click();
    await expect(page.locator('#are-there-no-prisons-19')).toBeInViewport();
    await page.getByRole('button', { name: 'Next match' }).click();
    await expect(page.locator('#tiny-tim-5')).toBeInViewport();
  });

  test('åpner et bilde fra galleriet på riktig sted', async ({ page }) => {
    await page.goto('/pictures');
    await page.getByRole('link', { name: /Mr\. Fezziwig’s Ball/ }).click();
    await expect(page).toHaveURL(/\/stave\/2#fezziwigs-ball-/);
  });

  test('lager et bilde av et sitat', async ({ page }) => {
    await page.goto('/stave/1');
    await page.locator('#marley-was-dead-1').evaluate((p) => window.getSelection()!.selectAllChildren(p));
    await page.getByRole('button', { name: 'Make a picture of this quote' }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download' }).click();
    expect((await download).suggestedFilename()).toBe('a-christmas-carol.png');
  });

  test('teksten kommer fram etter hvert som man leser, og blir stående', async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem(
        'carol-settings',
        JSON.stringify({ state: { reveal: true, theme: 'red' }, version: 1 }),
      ),
    );
    /** Om avsnittet er dekket av forhenget. */
    const covered = (id: string) =>
      page.evaluate((id) => {
        const p = document.getElementById(id)!.getBoundingClientRect();
        if (document.querySelector('.curtain .open')) return false;
        return p.bottom > document.querySelector('.curtain .veil')!.getBoundingClientRect().top;
      }, id);
    await page.goto('/stave/1');
    await expect(page.locator('.curtain')).toBeAttached();
    expect(await covered('marley-was-dead-4')).toBe(true);
    // Lenke midt i staven: alt fram til dit er åpent, resten ikke.
    await page.goto('/stave/1?fra=lenke#the-bells-5');
    await expect(page.locator('.curtain')).toBeAttached();
    await expect.poll(() => covered('the-bells-5')).toBe(false);
    expect(await covered('phantoms-in-the-air-1')).toBe(true);
    // Det leste blir stående når man blar tilbake, og slutten kommer fram nederst.
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await covered('the-bells-5')).toBe(false);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => covered('phantoms-in-the-air-8')).toBe(false);
    await page.getByRole('link', { name: /^The First of the Three Spirits →/ }).click();
    await expect(page).toHaveURL(/\/stave\/2$/);
  });

  test('lysbildeforestillingen starter fra tittelsiden, følger lydboken og kan lukkes', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Lantern show' }).click();
    await expect(page).toHaveURL(/\/stave\/1$/);
    const show = page.getByRole('dialog', { name: 'Lantern show' });
    await expect(show).toBeVisible();
    await expect(show.getByRole('heading', { name: 'Marley’s Ghost' })).toBeVisible();
    await expect(show.getByRole('button', { name: 'Pause' })).toBeVisible();
    // Hopp til andre avsnitt: teksten og bildet som hører til, vises.
    await page.keyboard.press('ArrowRight');
    await expect(show.locator('.line')).toContainText('Mind!');
    await expect(show.locator('.shot.on img')).toHaveAttribute('alt', /The young Dickens/);
    expect((await new AxeBuilder({ page }).include('.show').analyze()).violations.map((v) => v.id)).toEqual(
      [],
    );
    await show.getByRole('button', { name: 'Close the show' }).click();
    await expect(show).toHaveCount(0);
    await expect(page.locator('#marley-was-dead-2')).toHaveAttribute('aria-current', 'true');
  });

  for (const path of ['/', '/stave/1', '/pictures', '/scenes', '/london', '/search?q=ghost']) {
    test(`${path}: ingen vannrett rulling og ingen axe-funn`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
    });
  }
});

test('kan leses uten nett etter første besøk', async ({ page, context }) => {
  await page.goto('/');
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.goto('/stave/3');
  await expect(page.locator('.para').first()).toContainText('prodigiously tough snore');
});
