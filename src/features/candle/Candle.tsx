import { useEffect, useRef } from 'react';
import './candle.css';

/** Et talglys som brenner ned mens man leser staven. Bare pynt: spilleren viser stedet i tall. */
export function Candle({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const burnt = room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0;
      ref.current?.style.setProperty('--left', String(1 - burnt));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <span ref={ref} className={`candle ${className}`} aria-hidden="true">
      <svg className="flame" viewBox="0 0 20 40">
        <path d="M10 0C16 12 19 18 19 26a9 9 0 0 1-18 0C1 18 4 12 10 0Z" fill="#e9a23b" />
        <path d="M10 16c3 6 4.5 8 4.5 12a4.5 4.5 0 0 1-9 0c0-4 1.5-6 4.5-12Z" fill="#fbe7ae" />
      </svg>
      <span className="wick" />
      <span className="wax" />
      <span className="dish" />
    </span>
  );
}
