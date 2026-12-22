// Skriver bitene som scripts/align-lines.py skal finne tidspunktene til. Bruk: node scripts/caption-chunks.mjs <mappe>
import { readFileSync, writeFileSync } from 'node:fs';
import { captions } from '../src/features/show/captions.ts';
import { plainText } from '../src/lib/markup.ts';

for (const n of [1, 2, 3, 4, 5]) {
  const stave = JSON.parse(readFileSync(`src/content/staves/stave-${n}.json`, 'utf8'));
  const chunks = stave.sections.flatMap((s) => s.paragraphs.map((p) => captions(plainText(p))));
  writeFileSync(`${process.argv[2]}/chunks-${n}.json`, JSON.stringify(chunks));
}
