import { useEffect, useState } from 'react';
import type { Help } from './schema';

export type { Help, HelpEntry } from './schema';

// Lastes først når leseren slår på forklaringer eller norsk oversettelse.
const loaders = new Map<number, () => Promise<Help>>(
  Object.entries(import.meta.glob<Help>('./help/stave-*.json', { import: 'default' })).map(([path, load]) => [
    Number(/stave-(\d+)/.exec(path)![1]),
    load,
  ]),
);
const cache = new Map<number, Help>();

export function hasHelp(n: number): boolean {
  return loaders.has(n);
}

export async function loadHelp(n: number): Promise<Help | undefined> {
  const help = cache.get(n) ?? (await loaders.get(n)?.());
  if (help) cache.set(n, help);
  return help;
}

/** Oversettelsen og forklaringene til staven. undefined til de er lastet, eller når de ikke er slått på. */
export function useHelp(n: number, wanted: boolean): Help | undefined {
  const [loaded, setLoaded] = useState<Help>();
  useEffect(() => {
    if (!wanted) return;
    let current = true;
    // Er filen ikke til å få tak i, leser man bare videre uten hjelp.
    void loadHelp(n).then(
      (h) => current && setLoaded(h),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [n, wanted]);
  return wanted ? (cache.get(n) ?? (loaded?.number === n ? loaded : undefined)) : undefined;
}
