/** Ruller avsnittet som leses inn i bildet hvis det er utenfor. */
export function scrollIntoViewIfNeeded(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top < 130 || r.bottom > window.innerHeight - 130) {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }
}
