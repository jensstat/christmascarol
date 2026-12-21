import { useSyncExternalStore } from 'react';

const query = '(prefers-color-scheme: dark)';
const mql = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null);

function subscribe(cb: () => void) {
  const m = mql();
  m?.addEventListener('change', cb);
  return () => m?.removeEventListener('change', cb);
}

/** Om systemet er i mørk modus, og oppdateres når det endres. */
export function useSystemDark(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => mql()?.matches ?? false,
    () => false,
  );
}
