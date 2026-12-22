/**
 * Slår på lesing uten nett. Bare på den ekte siden og i lokale bygg: en forhåndsvisning av en PR ville
 * lagt igjen en service worker etter at PR-en er lukket.
 */
export function registerOffline() {
  const base = import.meta.env.BASE_URL;
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || base.includes('/pr-preview/')) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${base}sw.js`)
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        // Bildene er rundt 6 MB, så de hentes ikke for lesere som sparer på data.
        const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
        if (!connection?.saveData) reg.active?.postMessage('save-pictures');
      })
      .catch(() => {
        // Siden virker som vanlig uten.
      });
  });
}
