import type { ComponentType } from 'react';

/**
 * Lesesiden (tekst, ordliste, spiller) lastes først når den trengs, så tittelsiden blir rask.
 * `loaded` er satt når modulen er hentet, så StaveRoute kan bruke den direkte, uten Suspense.
 */
export let loaded: ComponentType | null = null;

export function preloadStavePage(): Promise<ComponentType> {
  return import('../features/reader/StavePage').then((m) => (loaded = m.StavePage));
}
