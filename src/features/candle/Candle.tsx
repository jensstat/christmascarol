import { useEffect, useRef } from 'react';
import './candle.css';

/** Her trykker Scrooge lyslukkeren ned over den første ånden (Stave II). */
const SNUFFED_AT = 'the-extinguisher-7';

/** Et talglys som brenner ned mens man leser staven. Bare pynt: spilleren viser stedet i tall.
 * Når Scrooge slukker ånden, får lyset også en lyslukker på seg. Men skinnet kan han ikke skjule. */
export function Candle({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const burnt = room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0;
      ref.current?.style.setProperty('--left', String(1 - burnt));
      const end = document.getElementById(SNUFFED_AT)?.getBoundingClientRect().top;
      ref.current?.classList.toggle('snuffed', end !== undefined && end < window.innerHeight * 0.6);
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
      <span className="flood" />
      <svg className="cone" viewBox="0 0 30 46">
        <path d="M15 0c2 0 3 1 3 3l11 39c0 3-28 3-28 0L12 3c0-2 1-3 3-3Z" fill="#8b6a2c" />
        <path d="M15 0c1 0 2 1 2 3l5 41c-3 .6-9 .6-12 0L13 3c0-2 1-3 2-3Z" fill="#b28d46" />
      </svg>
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
