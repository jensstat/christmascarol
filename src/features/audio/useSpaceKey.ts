import { useEffect } from 'react';
import { usePlayer } from '../../store/player';

/** Mellomrom stopper og starter lydboken når den først er i gang. Ellers ruller det siden som vanlig. */
export function useSpaceKey() {
  const active = usePlayer((s) => s.active && !s.show);
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if ((e.target as Element).closest?.('button, a, input, textarea, select, summary, [role]')) return;
      e.preventDefault();
      const { playing, play, pause } = usePlayer.getState();
      if (playing) pause();
      else play();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);
}
