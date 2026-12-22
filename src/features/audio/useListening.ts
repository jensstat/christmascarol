import { useEffect } from 'react';
import type { Audio } from '../../content';
import { usePlayer } from '../../store/player';
import { positionAt, timeAt } from './audiobook';

/** Holder skjermen på mens lydboken leser. Ikke med innsovningstimer: da skal den få slukne. */
function useScreenOn(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let done = false;
    const ask = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (l) => {
          if (done) void l.release();
          else lock = l;
        },
        () => {
          // For lite strøm, eller ikke lov: da slukner skjermen som vanlig.
        },
      );
    };
    ask();
    // Nettleseren slipper låsen når siden skjules.
    document.addEventListener('visibilitychange', ask);
    return () => {
      done = true;
      document.removeEventListener('visibilitychange', ask);
      void lock?.release();
    };
  }, [on]);
}

/** Tittel og knapper på låseskjermen, og knappene på hodetelefonene. */
function useLockScreen(audio: Audio | undefined, title: string) {
  const playing = usePlayer((s) => s.playing);
  const seek = usePlayer((s) => s.seek);

  useEffect(() => {
    if (!audio || !('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({
      title,
      artist: `Charles Dickens, read by ${audio.reader}`,
      album: 'A Christmas Carol',
      artwork: [
        {
          src: new URL(`${import.meta.env.BASE_URL}icon-512.png`, window.location.href).href,
          sizes: '512x512',
          type: 'image/png',
        },
      ],
    });
    const to = (time: number) => {
      const p = positionAt(audio, Math.min(audio.duration, Math.max(0, time)));
      usePlayer.getState().goTo(p.index, p.fraction);
    };
    const now = () => {
      const { index, fraction } = usePlayer.getState();
      return timeAt(audio, index, fraction);
    };
    const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => usePlayer.getState().play()],
      ['pause', () => usePlayer.getState().pause()],
      ['seekbackward', (d) => to(now() - (d.seekOffset ?? 15))],
      ['seekforward', (d) => to(now() + (d.seekOffset ?? 15))],
      ['seekto', (d) => to((d as { seekTo?: number }).seekTo ?? now())],
    ];
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        session.setActionHandler(action, handler);
      } catch {
        // Ikke alle nettlesere kjenner alle knappene.
      }
    };
    actions.forEach(([a, h]) => set(a, h));
    return () => {
      actions.forEach(([a]) => set(a, null));
      session.metadata = null;
    };
  }, [audio, title]);

  useEffect(() => {
    if (!audio || !('mediaSession' in navigator)) return;
    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
    const { index, fraction } = usePlayer.getState();
    navigator.mediaSession.setPositionState?.({
      duration: audio.duration,
      position: Math.min(audio.duration, timeAt(audio, index, fraction)),
    });
  }, [audio, playing, seek]);
}

export function useListening(audio: Audio | undefined, title: string) {
  const playing = usePlayer((s) => s.playing);
  const timed = usePlayer((s) => s.sleep !== null);
  useScreenOn(playing && !timed);
  useLockScreen(audio, title);
}
