import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'sepia' | 'dark';
export type FontSize = 'small' | 'medium' | 'large';
export type Rate = 1 | 1.25 | 1.5;

export const FONT_SIZES: Record<FontSize, string> = { small: '17px', medium: '19px', large: '22px' };
export const RATES: Rate[] = [1, 1.25, 1.5];

interface SettingsState {
  /** null = følg systemet (mørk hvis systemet er mørkt, ellers sepia). */
  theme: Theme | null;
  fontSize: FontSize;
  showNotes: boolean;
  /** Om ordlisteordene er understreket og kan trykkes på. */
  wordHelp: boolean;
  rate: Rate;
  /** Om bruksanvisningen øverst i staven er lukket. */
  hintDismissed: boolean;
  setTheme: (theme: Theme) => void;
  setFontSize: (size: FontSize) => void;
  toggleNotes: () => void;
  setWordHelp: (on: boolean) => void;
  cycleRate: () => void;
  dismissHint: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: null,
      fontSize: 'medium',
      showNotes: false,
      wordHelp: true,
      rate: 1,
      hintDismissed: false,
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      toggleNotes: () => set((s) => ({ showNotes: !s.showNotes })),
      setWordHelp: (wordHelp) => set({ wordHelp }),
      cycleRate: () => set((s) => ({ rate: RATES[(RATES.indexOf(s.rate) + 1) % RATES.length]! })),
      dismissHint: () => set({ hintDismissed: true }),
    }),
    { name: 'carol-settings', version: 1 },
  ),
);

export function resolveTheme(theme: Theme | null, systemDark: boolean): Theme {
  return theme ?? (systemDark ? 'dark' : 'sepia');
}
