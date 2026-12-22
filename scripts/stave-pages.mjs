// Lager dist/404.html og én HTML-fil per stave (dist/stave/1.html osv.) etter `vite build`.
// GitHub Pages svarer da med 200 på /stave/1. Uten filen ville 404.html vist riktig side, men med
// statusen «ikke funnet», og da tar ikke søkemotorer den med.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function replaceOnce(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`Fant ikke ${pattern} i dist/index.html`);
  return html.replace(pattern, () => value);
}

const index = readFileSync('dist/index.html', 'utf8');
writeFileSync('dist/404.html', index);

mkdirSync('dist/stave', { recursive: true });
for (const { number } of JSON.parse(readFileSync('src/content/staves.json', 'utf8'))) {
  const stave = JSON.parse(readFileSync(`src/content/staves/stave-${number}.json`, 'utf8'));
  // Samme tittel som StavePage setter.
  const title = `Stave ${ROMAN[number - 1]}: ${stave.title} · A Christmas Carol`;
  let html = replaceOnce(index, /<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`);
  html = replaceOnce(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escape(stave.lede)}" />`,
  );
  writeFileSync(`dist/stave/${number}.html`, html);
  console.log(`✓ dist/stave/${number}.html: ${title}`);
}
