/** Nederste kant av linjen som leses, i piksler fra toppen av skjermen. Regnet ut fra hvor langt man er. */
export function spokenLine(paragraph: Element, fraction: number): number {
  const r = paragraph.getBoundingClientRect();
  const line = parseFloat(getComputedStyle(paragraph).lineHeight) || 32;
  return Math.min(r.top + r.height * Math.min(fraction, 1) + line, r.bottom);
}

const DURATION = 1400;
let frame = 0;

function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
  for (const e of ['wheel', 'touchstart', 'keydown'] as const) window.removeEventListener(e, stop);
}

/** Ruller rolig. Stopper med en gang leseren selv ruller. */
function glideBy(distance: number) {
  stop();
  const from = window.scrollY;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, from + distance);
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / DURATION));
    window.scrollTo(0, from + distance * (0.5 - Math.cos(Math.PI * t) / 2));
    if (t < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  for (const e of ['wheel', 'touchstart', 'keydown'] as const)
    window.addEventListener(e, stop, { passive: true });
  frame = requestAnimationFrame(step);
}

/**
 * Holder linjen som leses, på skjermen. Midt i et avsnitt følger siden bare med hvis linjen akkurat har
 * sunket for langt ned, så en leser som har bladd et annet sted, får være i fred til neste avsnitt.
 */
export function followReading(id: string, fraction: number, newParagraph: boolean) {
  const el = document.getElementById(id);
  if (!el || frame) return;
  const view = window.innerHeight;
  const y = spokenLine(el, fraction);
  const low = y > view * 0.72;
  if (newParagraph ? low || y < 130 : low && y < view) glideBy(y - view * 0.35);
}
