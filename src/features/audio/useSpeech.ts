import { useEffect } from 'react';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { pickVoice, sentences, speechSupported } from './speech';

/**
 * Leser stavens avsnitt høyt med Web Speech API og holder spillerlageret oppdatert.
 * Starter på nytt når brukeren spoler (seek), endrer fart eller trykker play.
 */
export function useSpeech(paragraphs: { id: string; text: string }[]) {
  const playing = usePlayer((s) => s.playing);
  const seek = usePlayer((s) => s.seek);
  const rate = useSettings((s) => s.rate);

  useEffect(() => {
    if (!playing || !speechSupported()) return;
    const syn = window.speechSynthesis;
    const { progress, finish } = usePlayer.getState();
    let cancelled = false;

    const speak = (pi: number, si: number) => {
      const p = paragraphs[pi];
      if (!p) return finish();
      const list = sentences(p.text);
      if (si === 0) scrollIntoViewIfNeeded(p.id);
      const u = new SpeechSynthesisUtterance(list[si]);
      const voice = pickVoice();
      if (voice) u.voice = voice;
      u.lang = 'en-GB';
      u.rate = rate * 0.95;
      u.onend = () => {
        if (cancelled) return;
        if (si + 1 < list.length) {
          progress(pi, (si + 1) / list.length);
          speak(pi, si + 1);
        } else if (pi + 1 < paragraphs.length) {
          progress(pi + 1, 0);
          speak(pi + 1, 0);
        } else finish();
      };
      syn.speak(u);
    };

    let { index, fraction } = usePlayer.getState();
    if (fraction >= 1) {
      // Ferdig med staven: start fra begynnelsen.
      index = 0;
      fraction = 0;
      progress(0, 0);
    }
    const start = Math.floor(fraction * sentences(paragraphs[index]?.text ?? '').length);
    syn.cancel();
    // Noen nettlesere ignorerer speak() rett etter cancel().
    const timer = setTimeout(() => speak(index, start), 60);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      syn.cancel();
    };
  }, [playing, seek, rate, paragraphs]);

  useEffect(
    () => () => {
      if (speechSupported()) window.speechSynthesis.cancel();
    },
    [],
  );
}

function scrollIntoViewIfNeeded(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top < 130 || r.bottom > window.innerHeight - 130) {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }
}
