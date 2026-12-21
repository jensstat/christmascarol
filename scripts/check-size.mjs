// Budsjett for buntstørrelsen (#53). Kjøres etter `vite build` i `npm run build`, også i CI.
// Grensene er gzippet størrelse i kB, med litt slakk over dagens størrelse.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET = [
  { name: 'hovedbunten (index-*.js)', match: /^index-.*\.js$/, kb: 120 },
  { name: 'lesesiden (StavePage-*.js)', match: /^StavePage-.*\.js$/, kb: 30 },
  { name: 'hver stave (stave-*.js)', match: /^stave-\d-.*\.js$/, kb: 30 },
  { name: 'CSS (*.css)', match: /\.css$/, kb: 10 },
];

const dir = 'dist/assets';
const files = readdirSync(dir);
let failed = false;
for (const b of BUDGET) {
  const hits = files.filter((f) => b.match.test(f));
  if (hits.length === 0) {
    console.error(`✗ ${b.name}: fant ingen filer`);
    failed = true;
    continue;
  }
  for (const f of hits) {
    const kb = gzipSync(readFileSync(join(dir, f))).length / 1024;
    const ok = kb <= b.kb;
    if (!ok) failed = true;
    console.log(`${ok ? '✓' : '✗'} ${f}: ${kb.toFixed(1)} kB gzip (grense ${b.kb} kB)`);
  }
}
if (failed) {
  console.error('\nBuntbudsjettet er overskredet. Se scripts/check-size.mjs.');
  process.exit(1);
}
