import { useEffect, useRef, useState } from 'react';
import { listenForBreath } from './breath';
import { Flame } from './Flame';

/** Så lenge brenner lyset om ingen gjør noe, og så lenge venter det når mikrofonen lytter. */
const WAIT = 15_000;
const LISTEN = 30_000;

type State = 'lit' | 'asking' | 'listening' | 'no-microphone' | 'out';

/**
 * Når hele boka er slutt, kan man blåse ut lyset: med et trykk, eller med pusten hvis man slår på mikrofonen.
 * Gjør ingen noe, slukker det av seg selv.
 */
export function LastLight({ onOut }: { onOut: () => void }) {
  const [state, setState] = useState<State>('lit');
  const stop = useRef<(() => void) | undefined>(undefined);
  const gone = useRef(false);

  useEffect(() => {
    if (state === 'out' || state === 'asking') return;
    const timer = setTimeout(() => setState('out'), state === 'listening' ? LISTEN : WAIT);
    return () => clearTimeout(timer);
  }, [state]);
  // Mikrofonen skal aldri stå på lenger enn den trengs.
  useEffect(() => {
    if (state !== 'out') return;
    stop.current?.();
    onOut();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      stop.current?.();
    };
  }, []);

  const listen = async () => {
    setState('asking');
    try {
      const end = await listenForBreath(() => setState('out'));
      if (gone.current) end();
      else {
        stop.current = end;
        setState('listening');
      }
    } catch {
      setState('no-microphone');
    }
  };

  const out = state === 'out';
  return (
    <>
      <Flame out={out} />
      {out ? (
        <p className="end">The End</p>
      ) : (
        <div className="last-light">
          <button type="button" onClick={() => setState('out')}>
            Blow out the candle
          </button>
          {state === 'lit' && 'mediaDevices' in navigator && (
            <button type="button" className="breath" onClick={() => void listen()}>
              Use your own breath
            </button>
          )}
          <p role="status">
            {state === 'lit' && 'Your browser will ask to use the microphone. Nothing is recorded.'}
            {state === 'listening' && 'Now blow towards the microphone.'}
            {state === 'no-microphone' && 'The microphone is not available. Press the button instead.'}
          </p>
        </div>
      )}
    </>
  );
}
