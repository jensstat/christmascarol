import { useEffect, useRef } from 'react';

/**
 * Eytinges tegning av dørhammeren: først er døren tom, og så kommer Marleys ansikt fram mens man ser på
 * den. Døren er et stykke av den samme tegningen, lagt over ansiktet. Går man bort, er det borte igjen.
 */
export function KnockerFace({ src }: { src: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (entry!.intersectionRatio > 0.6) timer = setTimeout(() => el.classList.add('gone'), 1600);
        else if (!entry!.isIntersecting) el.classList.remove('gone');
      },
      { threshold: [0, 0.7] },
    );
    el.classList.add('ready');
    observer.observe(el);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <span ref={ref} className="door">
      <img src={src} alt="" loading="lazy" />
    </span>
  );
}
