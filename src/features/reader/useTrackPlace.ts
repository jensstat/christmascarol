import { useEffect } from 'react';
import { useReading } from '../../store/reading';

/** Leselinjen, som andel av skjermhøyden fra toppen. */
const LINE = 0.35;

/**
 * Husker hvilket avsnitt leseren er ved: det siste avsnittet som har begynt over en tenkt
 * leselinje 35 % ned på skjermen. Måles når rullingen har stått stille litt, og lagres i
 * useReading.last, så tittelsiden kan tilby å fortsette der.
 */
export function useTrackPlace(stave: number, ready: boolean) {
  const setLast = useReading((s) => s.setLast);
  useEffect(() => {
    if (!ready) return;
    const paras = [...document.querySelectorAll<HTMLElement>('.reader .para[id]')];
    if (paras.length === 0) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const measure = () => {
      const line = window.innerHeight * LINE;
      let here = paras[0]!;
      for (const p of paras) {
        if (p.getBoundingClientRect().top > line) break;
        here = p;
      }
      setLast({ stave, id: here.id });
    };
    let ignoreUntil = 0;
    const onScroll = () => {
      // Rullingen til et lenket avsnitt ved åpning skal ikke overstyre stedet.
      if (Date.now() < ignoreUntil) return;
      clearTimeout(timer);
      timer = setTimeout(measure, 150);
    };
    // Ved åpning: en lenke til et avsnitt (#id) blir det lagrede stedet, ellers måles det.
    const target = paras.find((p) => `#${p.id}` === decodeURIComponent(window.location.hash));
    if (target) {
      setLast({ stave, id: target.id });
      ignoreUntil = Date.now() + 600;
    } else timer = setTimeout(measure, 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [stave, ready, setLast]);
}
