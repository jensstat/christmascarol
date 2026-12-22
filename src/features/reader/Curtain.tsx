import { useEffect, useRef } from 'react';
import { usePlayer } from '../../store/player';
import { spokenLine } from '../audio/scroll';

/** Hvor langt ned på skjermen teksten er synlig når man blar. */
const LINE = 0.65;
/** Høyden på uttoningen over forhenget, som i reader.css. */
const FADE = 120;

/**
 * Skjuler det man ikke har lest ennå. Det som er kommet fram, blir stående. Mens lydboken leser, følger
 * forhenget stemmen i stedet for rullingen.
 *
 * Forhenget er `sticky`: det ligger der man er kommet lengst (padding-top på .run), men aldri høyere enn
 * leselinjen på skjermen. Da holder nettleseren det i ro mens siden ruller, uten hakking.
 */
export function Curtain() {
  const run = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const r = run.current;
    const v = veil.current;
    const main = r?.closest<HTMLElement>('.reader');
    if (!r || !v || !main) return;
    let paras = [...main.querySelectorAll<HTMLElement>('.para')];
    let height = main.offsetHeight;
    /** Hvor langt ned teksten er kommet fram, i piksler fra toppen av <main>. */
    let shown = 0;
    let voice = false;

    const line = () => window.innerHeight * LINE;
    const edge = () => v.getBoundingClientRect().top - main.getBoundingClientRect().top;
    const show = (y: number) => {
      if (y <= shown) return;
      shown = y;
      r.style.paddingTop = `${y}px`;
    };

    /** Følger stemmen. Gir false når det ikke leses, eller når leseren har bladd et annet sted. */
    const followVoice = (): boolean => {
      const { playing, index, fraction } = usePlayer.getState();
      const p = paras[index];
      if (!playing && fraction >= 1 && index === paras.length - 1) r.classList.add('open');
      if (!playing || !p) return false;
      const y = spokenLine(p, fraction);
      if (y < 0 || y > window.innerHeight + FADE) return false;
      if (!voice) {
        show(edge());
        voice = true;
        r.classList.add('voice');
      }
      show(y + FADE - main.getBoundingClientRect().top);
      return true;
    };

    const onScroll = () => {
      if (followVoice()) return;
      if (voice) {
        // Fra stemmen til rullingen: gli fra der kanten er nå, ned til leselinjen.
        voice = false;
        v.style.transition = 'none';
        v.style.top = `${Math.min(v.getBoundingClientRect().top, line())}px`;
        r.classList.remove('voice');
        void v.offsetWidth;
        v.style.transition = '';
        v.style.top = '';
      }
      show(edge());
      // Nær slutten kommer resten fram av seg selv, ellers ville den aldri nådd leselinjen.
      const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      if (left < window.innerHeight * 0.25) r.classList.add('open');
    };

    // Tab til en lenke eller et ord lenger nede.
    const onFocus = (e: FocusEvent) =>
      show((e.target as Element).getBoundingClientRect().bottom + FADE - main.getBoundingClientRect().top);

    // Ny skriftstørrelse eller bredde: behold omtrent samme sted i teksten.
    const resize = new ResizeObserver(() => {
      const next = main.offsetHeight;
      if (next === height) return;
      paras = [...main.querySelectorAll<HTMLElement>('.para')];
      shown *= next / height;
      height = next;
      r.style.paddingTop = `${shown}px`;
    });

    onScroll();
    resize.observe(main);
    const stop = usePlayer.subscribe(followVoice);
    window.addEventListener('scroll', onScroll, { passive: true });
    main.addEventListener('focusin', onFocus);
    return () => {
      stop();
      resize.disconnect();
      window.removeEventListener('scroll', onScroll);
      main.removeEventListener('focusin', onFocus);
    };
  }, []);

  return (
    <div className="curtain" aria-hidden="true">
      <div ref={run} className="run">
        <div ref={veil} className="veil" />
      </div>
    </div>
  );
}
