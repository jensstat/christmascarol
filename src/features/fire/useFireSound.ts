import { useEffect, useRef } from 'react';
import { useMatch } from 'react-router';
import { create } from 'zustand';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { ring, type bellTimes } from './bells';
import { renderFire } from './fire';
import { startWind } from './wind';

interface RoomState {
  /** Peisen. Den kan også brukes mens man leser selv. */
  on: boolean;
  /** Vinden og klokkene hører til lysbildeforestillingen. */
  wind: boolean;
  bells: boolean;
  setOn: (on: boolean) => void;
  setWind: (on: boolean) => void;
  setBells: (on: boolean) => void;
}

/** Lagres ikke: siden skal aldri begynne å lage lyd av seg selv neste gang den åpnes. */
export const useFire = create<RoomState>()((set) => ({
  on: false,
  wind: false,
  bells: false,
  setOn: (on) => set({ on }),
  setWind: (wind) => set({ wind }),
  setBells: (bells) => set({ bells }),
}));

const LOUD = 0.9;
/** Under stemmen til lydboken */
const QUIET = 0.4;

/** Volumet midt på skalaen er det vi selv har valgt. Helt opp er fire ganger så sterkt. */
export const gainFor = (volume: number) => (volume / 0.5) ** 2;

interface Room {
  context: AudioContext;
  master: GainNode;
  bells: GainNode;
  /** Lages først når de slås på. */
  fire?: GainNode;
  wind?: GainNode;
}
let room: Room | null = null;

function open(): Room {
  if (room) return room;
  const context = new AudioContext();
  // Holder igjen, så knitringen ikke sprekker når volumet er høyt.
  const limit = context.createDynamicsCompressor();
  limit.threshold.value = -8;
  limit.ratio.value = 12;
  limit.connect(context.destination);
  const master = context.createGain();
  master.gain.value = gainFor(useSettings.getState().roomVolume);
  master.connect(limit);
  const bells = context.createGain();
  bells.connect(master);
  room = { context, master, bells };
  return room;
}

function silent({ context, master }: Room) {
  const gain = context.createGain();
  gain.gain.value = 0;
  gain.connect(master);
  return gain;
}

function lightFire(r: Room) {
  r.fire = silent(r);
  // Litt forskjellig lyd i hvert øre.
  const seconds = 24;
  const { context } = r;
  const buffer = context.createBuffer(2, Math.floor(context.sampleRate * seconds), context.sampleRate);
  buffer.copyToChannel(renderFire(context.sampleRate, seconds), 0);
  buffer.copyToChannel(renderFire(context.sampleRate, seconds), 1);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(r.fire);
  source.start();
}

/** Lydene i rommet. De dempes når lydboken leser, og stopper når man går ut av boka. */
export function useFireSound() {
  const reading = useMatch('/stave/:n') !== null;
  const show = usePlayer((s) => s.show) && reading;
  const fire = useFire((s) => s.on) && reading;
  const wind = useFire((s) => s.wind) && show;
  const bells = useFire((s) => s.bells) && show;
  const playing = usePlayer((s) => s.playing);
  const volume = useSettings((s) => s.roomVolume);
  const any = fire || wind || bells;

  useEffect(() => {
    if (!any && !room) return;
    if (typeof AudioContext === 'undefined') return;
    const r = open();
    const { context } = r;
    if (any) void context.resume();
    if (fire && !r.fire) lightFire(r);
    if (wind && !r.wind) startWind(context, (r.wind = silent(r)));
    const level = playing ? QUIET : LOUD;
    const fade = (gain: GainNode | undefined, on: boolean) =>
      gain?.gain.setTargetAtTime(on ? level : 0, context.currentTime, on ? 0.8 : 0.3);
    fade(r.fire, fire);
    fade(r.wind, wind);
    r.bells.gain.setTargetAtTime(bells ? 1 : 0, context.currentTime, 0.1);
    if (any) return;
    const timer = setTimeout(() => void context.suspend(), 1500);
    return () => clearTimeout(timer);
  }, [any, fire, wind, bells, playing]);

  useEffect(() => {
    room?.master.gain.setTargetAtTime(gainFor(volume), room.context.currentTime, 0.05);
  }, [volume]);
}

/** Ringer når lydboken kommer til et sted der en klokke slår. Ikke når man spoler forbi. */
export function useBells(times: ReturnType<typeof bellTimes>, time: number) {
  const playing = usePlayer((s) => s.playing);
  const on = useFire((s) => s.bells);
  const last = useRef(time);
  useEffect(() => {
    const before = last.current;
    last.current = time;
    if (!on || !playing || !room || time <= before || time - before > 2) return;
    const bell = times.find((b) => b.time > before && b.time <= time);
    if (bell) ring(room.context, room.bells, bell.ring);
  }, [on, playing, time, times]);
}
