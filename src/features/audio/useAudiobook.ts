import { useEffect, useRef } from 'react';
import type { Audio } from '../../content';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { positionAt, timeAt } from './audiobook';
import { scrollIntoViewIfNeeded } from './scroll';

/**
 * Spiller en innlest lydbok (LibriVox) og holder spillerlageret oppdatert ut fra tidsstemplene.
 * Hopper til riktig sted når brukeren spoler (seek) eller trykker «lytt herfra».
 */
export function useAudiobook(audio: Audio | undefined, ids: string[]) {
  const playing = usePlayer((s) => s.playing);
  const seek = usePlayer((s) => s.seek);
  const rate = useSettings((s) => s.rate);
  const ref = useRef<HTMLAudioElement | null>(null);

  // Ett lydelement per opptak.
  useEffect(() => {
    if (!audio) return;
    const el = new window.Audio();
    el.preload = 'metadata';
    el.src = audio.src;
    ref.current = el;
    let last = -1;
    const onTime = () => {
      const { index, fraction } = positionAt(audio, el.currentTime);
      if (index !== last) {
        last = index;
        if (usePlayer.getState().playing) scrollIntoViewIfNeeded(ids[index] ?? '');
      }
      usePlayer.getState().progress(index, fraction);
    };
    const onEnded = () => usePlayer.getState().finish();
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
    if (fraction >= 1 && index >= audio.starts.length - 1) {
      // Ferdig med staven: start fra begynnelsen.
      index = 0;
      fraction = 0;
    }
    const target = timeAt(audio, index, fraction);
    const jump = () => {
      if (Math.abs(el.currentTime - target) > 0.75) el.currentTime = target;
    };
    if (el.readyState >= 1) jump();
    else el.addEventListener('loadedmetadata', jump, { once: true });
    el.playbackRate = useSettings.getState().rate;
    if (playing) {
      void el.play()?.catch(() => usePlayer.getState().pause());
    } else el.pause();
    return () => el.removeEventListener('loadedmetadata', jump);
  }, [audio, playing, seek]);

  useEffect(() => {
    if (ref.current) ref.current.playbackRate = rate;
  }, [rate, audio]);
}
