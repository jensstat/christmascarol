import { useEffect, useRef } from 'react';
import { usePlayer } from '../../store/player';

/** Hvor stor del av skjermen nederst som er tom når man blar. */
const AHEAD = 0.35;
/** Høyden på uttoningen over forhenget, som i reader.css. */
const FADE = 120;

/**
 * Skjuler det man ikke har lest ennå, og trekkes ned etter hvert som man blar. Det som er kommet fram,
 * blir stående. Mens lydboken leser, følger forhenget stemmen i stedet.
 */
export function Curtain() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const main = el?.closest<HTMLElement>('.reader');
    if (!el || !main) return;
    /** Hvor langt ned teksten er kommet fram, i piksler fra toppen av <main>. */
    let shown = 0;
    let height = main.offsetHeight;
    let paras = [...main.querySelectorAll<HTMLElement>('.para')];

    const show = (y: number) => {
      if (y <= shown) return;
      shown = Math.min(y, main.offsetHeight + 200);
      el.style.transform = `translateY(${shown}px)`;
    };

    /** Så langt at linjen som leses høyt nå, er helt synlig. Null når den ikke er på skjermen. */
    const spoken = (): number | null => {
      const { playing, index, fraction } = usePlayer.getState();
      const p = playing ? paras[index] : undefined;
      if (!p) return null;
      const r = p.getBoundingClientRect();
      const line = parseFloat(getComputedStyle(p).lineHeight) || 32;
      const y = r.top + r.height * Math.min(fraction, 1) + line + FADE;
      return y > 0 && y < window.innerHeight + FADE ? y : null;
    };

    const update = () => {
      const view = window.innerHeight;
      const left = document.documentElement.scrollHeight - window.scrollY - view;
      // Nederst på siden går linjen helt ned, ellers ville slutten aldri kommet fram.
      const y = spoken() ?? view - Math.min(Math.max(left, 0), view * AHEAD);
      show(y - main.getBoundingClientRect().top);
    };

    // Tab til en lenke eller et ord lenger nede.
    const onFocus = (e: FocusEvent) => {
      if (el.contains(e.target as Node)) return;
      show((e.target as Element).getBoundingClientRect().bottom + 40 - main.getBoundingClientRect().top);
    };

    // Ny skriftstørrelse eller bredde: behold omtrent samme sted i teksten.
    const resize = new ResizeObserver(() => {
      const next = main.offsetHeight;
      if (next === height) return;
      paras = [...main.querySelectorAll<HTMLElement>('.para')];
      shown *= next / height;
      height = next;
      el.style.transform = `translateY(${shown}px)`;
      update();
    });

    // Det første stedet settes uten overgang, så teksten er der med en gang siden åpnes.
    el.style.transition = 'none';
    el.style.transform = 'translateY(0)';
    update();
    void el.offsetWidth;
    el.style.transition = '';
    resize.observe(main);
    const stop = usePlayer.subscribe(update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    main.addEventListener('focusin', onFocus);
    return () => {
      stop();
      resize.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      main.removeEventListener('focusin', onFocus);
    };
  }, []);

  return (
    <div className="curtain" aria-hidden="true">
      <div ref={ref} />
    </div>
  );
}
