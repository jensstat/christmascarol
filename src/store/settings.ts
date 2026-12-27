import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ArtistKey } from '../content/artists';

export type Theme = 'light' | 'sepia' | 'red' | 'dark';
export type FontSize = 'small' | 'medium' | 'large';
/** Hvor mye som forklares på norsk under avsnittene. */
export type Explain = 'none' | 'some' | 'more';
/** Norsk oversettelse: av, når man trykker på et avsnitt, eller under alle avsnittene. */
export type Norwegian = 'off' | 'tap' | 'always';
export type Rate = 1 | 1.25 | 1.5;

export const FONT_SIZES: Record<FontSize, string> = { small: '17px', medium: '19px', large: '22px' };
export const RATES: Rate[] = [1, 1.25, 1.5];

interface SettingsState {
  /** null = følg systemet (rødt hvis systemet er mørkt, ellers lyst). */
  theme: Theme | null;
  fontSize: FontSize;
  showNotes: boolean;
  /** Om ordlisteordene er understreket og kan trykkes på. */
  wordHelp: boolean;
  explain: Explain;
  norwegian: Norwegian;
  /** Teksten kommer fram etter hvert som man leser, i stedet for å ligge der fra starten. */
  reveal: boolean;
  /** Talglyset som brenner ned gjennom staven. */
  candle: boolean;
  rate: Rate;
  /** Peisen, vinden og klokkene, 0–1. */
  roomVolume: number;
  /** Tegneren man helst vil se i lysbildeforestillingen. null = alle. */
  showArtist: ArtistKey | null;
  setTheme: (theme: Theme) => void;
  setFontSize: (size: FontSize) => void;
  toggleNotes: () => void;
  setWordHelp: (on: boolean) => void;
  setExplain: (explain: Explain) => void;
  setNorwegian: (norwegian: Norwegian) => void;
  setReveal: (on: boolean) => void;
  setCandle: (on: boolean) => void;
  cycleRate: () => void;
  setRoomVolume: (volume: number) => void;
  setShowArtist: (artist: ArtistKey | null) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: null,
      fontSize: 'medium',
      showNotes: false,
      wordHelp: true,
      explain: 'none',
      norwegian: 'off',
      reveal: false,
      candle: false,
      rate: 1,
      roomVolume: 0.5,
      showArtist: null,
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      toggleNotes: () => set((s) => ({ showNotes: !s.showNotes })),
      setWordHelp: (wordHelp) => set({ wordHelp }),
      setExplain: (explain) => set({ explain }),
      setNorwegian: (norwegian) => set({ norwegian }),
      setReveal: (reveal) => set({ reveal }),
      setCandle: (candle) => set({ candle }),
      cycleRate: () => set((s) => ({ rate: RATES[(RATES.indexOf(s.rate) + 1) % RATES.length]! })),
      setRoomVolume: (roomVolume) => set({ roomVolume }),
      setShowArtist: (showArtist) => set({ showArtist }),
    }),
    { name: 'carol-settings', version: 1 },
  ),
);

export function resolveTheme(theme: Theme | null, systemDark: boolean): Theme {
  return theme ?? (systemDark ? 'red' : 'light');
}
