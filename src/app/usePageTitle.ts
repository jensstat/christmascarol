import { useEffect } from 'react';

/** Setter sidetittelen og går til toppen. Samme titler som scripts/pages.mjs skriver i HTML-filene. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · A Christmas Carol`;
    window.scrollTo(0, 0);
  }, [title]);
}
