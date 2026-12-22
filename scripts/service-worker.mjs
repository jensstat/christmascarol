// Skriver dist/sw.js fra scripts/sw.template.js med lista over filene som skal virke uten nett.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 12);
const all = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => `${f.parentPath}/${f.name}`.slice('dist/'.length))
  .sort();

const core = all.filter(
  (f) => /\.(html|js|css|woff2|webmanifest|svg)$/.test(f) && !['sw.js', '404.html'].includes(f),
);
const pictures = all
  .filter((f) => /^(illustrations|map)\/.*\.avif$/.test(f))
  .map((f) => [f, hash(`dist/${f}`)]);
if (core.length < 10 || pictures.length < 50) throw new Error('Fant ikke filene som skal lagres');

const version = createHash('sha256')
  .update(core.map((f) => f + hash(`dist/${f}`)).join())
  .digest('hex')
  .slice(0, 12);
const values = {
  __VERSION__: version,
  __CORE__: JSON.stringify(core),
  __PICTURES__: JSON.stringify(pictures),
};
writeFileSync(
  'dist/sw.js',
  readFileSync('scripts/sw.template.js', 'utf8').replace(/__(VERSION|CORE|PICTURES)__/g, (m) => values[m]),
);
console.log(`✓ dist/sw.js: ${core.length} filer og ${pictures.length} bilder, versjon ${version}`);
