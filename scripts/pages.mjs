// Lager HTML-filene som ikke kommer fra Vite, etter `vite build`:
//   - én fil per side (dist/stave/1.html osv.), så GitHub Pages svarer med 200 og ikke 404
//   - egen tittel, beskrivelse og delingsbilde (Open Graph) i hver av dem
//   - dist/404.html og dist/sitemap.xml
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const ORIGIN = 'https://jensstat.github.io';
const SITE = `${ORIGIN}/christmascarol/`;
const base = process.env.BASE_PATH ?? '/';
// Forhåndsvisninger av PR-er skal ikke dukke opp i søkemotorer.
const preview = base.includes('/pr-preview/');
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const index = readFileSync('dist/index.html', 'utf8');
const HEAD = /<title>[^<]*<\/title>\s*<meta\s+name="description"\s+content="([^"]*)"\s*\/?>/;
const homeDescription = HEAD.exec(index)?.[1];
if (!homeDescription) throw new Error('Fant ikke tittel og beskrivelse i dist/index.html');

const pages = [
  {
    path: '',
    title: 'A Christmas Carol',
    description: homeDescription,
    image: 'home',
    alt: 'Mr. Fezziwig’s Ball, drawn by John Leech in 1843',
  },
  // Samme titler som sidene selv setter (StavePage og usePageTitle).
  ...json('src/content/staves.json').map(({ number }) => {
    const stave = json(`src/content/staves/stave-${number}.json`);
    return {
      path: `stave/${number}`,
      title: `Stave ${ROMAN[number - 1]}: ${stave.title} · A Christmas Carol`,
      description: stave.lede,
      image: `stave-${number}`,
      alt: `An illustration by John Leech from 1843, beside the title ${stave.title}`,
    };
  }),
  ...json('src/content/pages.json').map((p) => ({
    ...p,
    title: `${p.title} · A Christmas Carol`,
    image: 'home',
    alt: 'Mr. Fezziwig’s Ball, drawn by John Leech in 1843',
  })),
];

function render(page) {
  const e = (s) => escape(s);
  const tags = [
    `<title>${e(page.title)}</title>`,
    `<meta name="description" content="${e(page.description)}" />`,
    `<link rel="canonical" href="${SITE}${page.path}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="A Christmas Carol" />`,
    `<meta property="og:title" content="${e(page.title)}" />`,
    `<meta property="og:description" content="${e(page.description)}" />`,
    `<meta property="og:url" content="${SITE}${page.path}" />`,
    `<meta property="og:image" content="${ORIGIN}${base}og/${page.image}.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${e(page.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(preview ? ['<meta name="robots" content="noindex" />'] : []),
  ];
  return index.replace(HEAD, () => tags.join('\n    '));
}

for (const page of pages) {
  const file = `dist/${page.path || 'index'}.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(page));
  console.log(`✓ ${file}: ${page.title}`);
}
writeFileSync('dist/404.html', index);
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`).join('\n')}
</urlset>
`,
);
