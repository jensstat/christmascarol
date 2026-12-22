import { useEffect, useRef } from 'react';
import type { Audio } from '../../content';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { positionAt, timeAt } from './audiobook';
import { followReading } from './scroll';

/** Så lenge toner lyden ut før innsovningstimeren stopper den. */
const FADE_MS = 15_000;

let shared: HTMLAudioElement | null = null;

/**
 * Det samme lydelementet brukes for alle stavene. iPhone lar et element spille av seg selv bare når
 * leseren har startet nettopp det elementet, så med et nytt ville lydboken stoppet mellom stavene.
 */
function sharedAudio(): HTMLAudioElement {
  if (!(shared instanceof window.Audio)) shared = new window.Audio();
  return shared;
}

/**
 * Spiller en innlest lydbok (LibriVox) og holder spillerlageret oppdatert ut fra tidsstemplene.
 * Hopper til riktig sted når brukeren spoler (seek) eller trykker «lytt herfra».
 */
export function useAudiobook(audio: Audio | undefined, ids: string[], onEnd: () => void) {
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  const playing = usePlayer((s) => s.playing);
  const seek = usePlayer((s) => s.seek);
  const rate = useSettings((s) => s.rate);
  const ref = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audio) return;
    const el = sharedAudio();
    el.volume = 1;
    el.preload = 'metadata';
    el.src = audio.src;
    ref.current = el;
    let last = -1;
    const onTime = () => {
      const { index, fraction } = positionAt(audio, el.currentTime);
      if (usePlayer.getState().playing) followReading(ids[index] ?? '', fraction, index !== last);
      last = index;
      usePlayer.getState().progress(index, fraction);
      // Innsovningstimeren
      const { sleep, setSleep, setSleepLeft, pause } = usePlayer.getState();
      const left = typeof sleep === 'number' ? sleep - Date.now() : Infinity;
      el.volume = Math.min(1, Math.max(0, left / FADE_MS));
      if (left <= 0) {
        pause();
        setSleep(null);
        el.volume = 1;
      } else if (left < Infinity) setSleepLeft(Math.ceil(left / 60_000));
    };
    const onEnded = () => {
      usePlayer.getState().finish();
      end.current();
    };
    const onError = () => usePlayer.getState().pause();
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', onError);
    return () => {
      el.pause();
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onError);
      el.removeAttribute('src');
      el.load();
      ref.current = null;
    };
  }, [audio, ids]);

  // Spill, pause og spol.
  useEffect(() => {
    const el = ref.current;
    if (!audio || !el) return;
    let { index, fraction } = usePlayer.getState();
    if (playing && fraction >= 1 && index >= audio.starts.length - 1) {
      // Ferdig med staven, og leseren vil høre den igjen: start fra begynnelsen.
      index = 0;
      fraction = 0;
    }
    // Forestillingen begynner med tittelen, som oppleseren sier rett før første avsnitt.
    const title = usePlayer.getState().show && index === 0 && fraction === 0;
    const target = title ? audio.title : timeAt(audio, index, fraction);
    const jump = () => {
      if (Math.abs(el.currentTime - target) > 0.75) el.currentTime = target;
    };
    if (el.readyState >= 1) jump();
    else el.addEventListener('loadedmetadata', jump, { once: true });
    el.playbackRate = useSettings.getState().rate;
    if (playing) {
      void el.play()?.catch((e: unknown) => {
        // Avbrutt av en ny spoling eller stave er ikke en feil.
        if (!(e instanceof DOMException && e.name === 'AbortError')) usePlayer.getState().pause();
      });
    } else el.pause();
    return () => el.removeEventListener('loadedmetadata', jump);
  }, [audio, playing, seek]);

  useEffect(() => {
    if (ref.current) ref.current.playbackRate = rate;
  }, [rate, audio]);
}
