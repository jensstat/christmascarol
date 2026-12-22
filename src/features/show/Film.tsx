import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../../store/settings';

const dir = `${import.meta.env.BASE_URL}films/`;

interface Props {
  file: string;
  on: boolean;
  playing: boolean;
  time: number;
}

/**
 * Et stumt klipp fra en av de første filmene. Ligger over stillbildet, som vises til filmen er lastet, når
 * nettet er borte, og for dem som vil ha mindre bevegelse. `time` er hvor langt ut i klippet lydboken er.
 */
export function Film({ file, on, playing, time }: Props) {
  const rate = useSettings((s) => s.rate);
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (on && playing) void el.play()?.catch(() => {});
    else el.pause();
  }, [on, playing]);

  // Følger lydboken når man spoler eller lytter fortere. Små avvik får være, ellers hakker det.
  useEffect(() => {
    const el = video.current;
    if (!el || !on) return;
    el.playbackRate = rate;
    const end = Number.isFinite(el.duration) ? el.duration : Infinity;
    const want = Math.min(Math.max(0, time), end);
    if (Math.abs(el.currentTime - want) > 1) el.currentTime = want;
  }, [on, time, rate]);

  if (still) return null;
  return (
    <video
      ref={video}
      className={`${ready ? 'ready' : ''} ${file.startsWith('booth-') ? 'bordered' : ''}`}
      src={dir + file}
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setReady(true)}
      onError={() => setReady(false)}
    />
  );
}
