import { useEffect } from 'react';
import type { Audio } from '../../content';
import { useSavedAudio } from './savedAudio';

/** Lagrer lydboken for én stave, så den kan spilles uten nett. */
export function OfflineAudio({ audio, label }: { audio: Audio; label: string }) {
  const state = useSavedAudio((s) => s.files[audio.src]);
  const { check, save, remove } = useSavedAudio.getState();
  // Uten service worker kan ikke den lagrede lyden spilles av.
  const supported = 'caches' in window && Boolean(navigator.serviceWorker?.controller);

  useEffect(() => {
    if (supported) void check(audio.src);
  }, [audio.src, supported, check]);

  if (!supported || state === undefined) return null;

  return (
    <div className="offline">
      <h3>Without internet</h3>
      <p>The text and pictures are saved in your browser, so you can keep reading.</p>
      {typeof state === 'object' ? (
        <p>Saving the audiobook: {state.percent}%</p>
      ) : state === 'saved' ? (
        <p>
          The audiobook for {label} is saved.{' '}
          <button type="button" className="linkish" onClick={() => void remove(audio.src)}>
            Remove it
          </button>
        </p>
      ) : (
        <>
          {state === 'failed' && <p role="alert">The audiobook could not be saved. Try again.</p>}
          <button type="button" className="save" onClick={() => void save(audio.src)}>
            Save the audiobook for {label} ({Math.round(audio.duration / 60)} min, about{' '}
            {Math.round((audio.duration * 8) / 1000)} MB)
          </button>
        </>
      )}
    </div>
  );
}
