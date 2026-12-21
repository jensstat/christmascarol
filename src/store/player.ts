import { create } from 'zustand';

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
  load: (stave: number) => void;
  play: (index?: number) => void;
  pause: () => void;
  goTo: (index: number, fraction?: number) => void;
  progress: (index: number, fraction: number) => void;
  finish: () => void;
}

export const usePlayer = create<PlayerState>()((set) => ({
  stave: 0,
  index: 0,
  playing: false,
  fraction: 0,
  seek: 0,
  active: false,
  load: (stave) =>
    set((s) => (s.stave === stave ? s : { stave, index: 0, playing: false, fraction: 0, active: false })),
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
}));
