import { useEffect } from 'react';
import { useMatch } from 'react-router';
import { create } from 'zustand';
import { usePlayer } from '../../store/player';
import { renderFire } from './fire';

/** Lagres ikke: siden skal aldri begynne å lage lyd av seg selv neste gang den åpnes. */
export const useFire = create<{ on: boolean; setOn: (on: boolean) => void }>()((set) => ({
  on: false,
  setOn: (on) => set({ on }),
}));

const LOUD = 0.9;
/** Under stemmen til lydboken */
const QUIET = 0.4;

let sound: { context: AudioContext; gain: GainNode } | null = null;

function start() {
  if (sound) return sound;
  const context = new AudioContext();
  const gain = context.createGain();
  gain.gain.value = 0;
  gain.connect(context.destination);
  // Litt forskjellig lyd i hvert øre.
  const seconds = 24;
  const buffer = context.createBuffer(2, Math.floor(context.sampleRate * seconds), context.sampleRate);
  buffer.copyToChannel(renderFire(context.sampleRate, seconds), 0);
  buffer.copyToChannel(renderFire(context.sampleRate, seconds), 1);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(gain);
  source.start();
  sound = { context, gain };
  return sound;
}

/** Peislyden mens man leser. Den dempes når lydboken leser, og stopper når man går ut av boka. */
export function useFireSound() {
  const reading = useMatch('/stave/:n') !== null;
  const on = useFire((s) => s.on) && reading;
  const playing = usePlayer((s) => s.playing);

  useEffect(() => {
    if (!on && !sound) return;
    if (typeof AudioContext === 'undefined') return;
    const { context, gain } = start();
    if (on) void context.resume();
    gain.gain.setTargetAtTime(on ? (playing ? QUIET : LOUD) : 0, context.currentTime, on ? 0.8 : 0.3);
    if (on) return;
    const timer = setTimeout(() => void context.suspend(), 1500);
    return () => clearTimeout(timer);
  }, [on, playing]);
}
