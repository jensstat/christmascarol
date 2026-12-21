import { useEffect, useSyncExternalStore } from 'react';
import { getStave, loadStave, onStaveLoaded } from '.';

/** Laster stavene, og tegner komponenten på nytt når hver av dem er klar. Hent dem med getStave. */
export function useStaves(numbers: number[]): void {
  const key = [...new Set(numbers)].sort().join(',');
  useSyncExternalStore(onStaveLoaded, () => key.split(',').filter((n) => n && getStave(Number(n))).length);
  useEffect(() => {
    for (const n of key.split(',')) if (n) void loadStave(Number(n));
  }, [key]);
}

/** Én stave: undefined til den er lastet. */
export function useStave(n: number) {
  useStaves([n]);
  return getStave(n);
}
