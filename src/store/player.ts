import { create } from 'zustand';

/** Når lydboken skal stoppe: null = etter siste stave, 'stave' = etter denne, tall = klokkeslett (ms). */
export type Sleep = null | 'stave' | number;

/** Avspillingstilstand som deles mellom spilleren og tekstvisningen. Lagres ikke. */
interface PlayerState {
  stave: number;
  /** Indeks i stavens flate avsnittsliste */
  index: number;
  playing: boolean;
  /** Hvor langt i avsnittet (0–1), til fremdriftslinjen */
  fraction: number;
  /** Økes når brukeren velger et nytt sted, så motoren starter på nytt */
  seek: number;
  /** Om fremhevingen skal vises (spiller eller har startet) */
  active: boolean;
  /** Staven som skal begynne av seg selv når den er åpnet, fordi lydboken gikk rett videre. */
  continueTo: number | null;
  sleep: Sleep;
  /** Hele minutter igjen når sleep er et klokkeslett */
  sleepLeft: number;
  /** Om lysbildeforestillingen vises */
  show: boolean;
  load: (stave: number) => void;
  play: (index?: number) => void;
  pause: () => void;
  goTo: (index: number, fraction?: number) => void;
  progress: (index: number, fraction: number) => void;
  finish: () => void;
  continueWith: (stave: number) => void;
  setSleep: (sleep: Sleep) => void;
  setShow: (show: boolean) => void;
  setSleepLeft: (minutes: number) => void;
}

export const usePlayer = create<PlayerState>()((set) => ({
  stave: 0,
  index: 0,
  playing: false,
  fraction: 0,
  seek: 0,
  active: false,
  continueTo: null,
  sleep: null,
  sleepLeft: 0,
  show: false,
  load: (stave) =>
    set((s) => {
      if (s.stave === stave) return s;
      const go = s.continueTo === stave;
      return { stave, index: 0, playing: go, fraction: 0, active: go, continueTo: null };
    }),
  play: (index) =>
    set((s) => ({
      playing: true,
      active: true,
      index: index ?? s.index,
      fraction: index === undefined ? s.fraction : 0,
      seek: s.seek + 1,
    })),
  pause: () => set({ playing: false }),
  goTo: (index, fraction = 0) =>
    set((s) => ({ index, fraction, seek: s.seek + 1, active: s.active || s.playing })),
  progress: (index, fraction) => set({ index, fraction }),
  finish: () => set({ playing: false, fraction: 1 }),
  continueWith: (continueTo) => set({ continueTo }),
  setSleep: (sleep) =>
    set({ sleep, sleepLeft: typeof sleep === 'number' ? Math.ceil((sleep - Date.now()) / 60_000) : 0 }),
  setShow: (show) => set({ show }),
  setSleepLeft: (sleepLeft) => set((s) => (s.sleepLeft === sleepLeft ? s : { sleepLeft })),
}));
