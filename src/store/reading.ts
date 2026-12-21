import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Et sted i boka: staven og id-en til avsnittet (se paragraphId). */
export interface Place {
  stave: number;
  id: string;
}

export interface Bookmark extends Place {
  /** Når bokmerket ble satt (ms siden 1970) */
  at: number;
}

interface ReadingState {
  /** Avsnittet leseren sist var ved, til «Continue reading» på tittelsiden. */
  last: Place | null;
  bookmarks: Bookmark[];
  setLast: (place: Place) => void;
  toggleBookmark: (place: Place) => void;
  removeBookmark: (place: Place) => void;
}

const same = (a: Place, b: Place) => a.stave === b.stave && a.id === b.id;

export const useReading = create<ReadingState>()(
  persist(
    (set) => ({
      last: null,
      bookmarks: [],
      setLast: (place) => set((s) => (s.last && same(s.last, place) ? s : { last: place })),
      toggleBookmark: (place) =>
        set((s) =>
          s.bookmarks.some((b) => same(b, place))
            ? { bookmarks: s.bookmarks.filter((b) => !same(b, place)) }
            : { bookmarks: [...s.bookmarks, { ...place, at: Date.now() }] },
        ),
      removeBookmark: (place) => set((s) => ({ bookmarks: s.bookmarks.filter((b) => !same(b, place)) })),
    }),
    { name: 'carol-reading', version: 1 },
  ),
);

export function isBookmarked(bookmarks: Place[], place: Place | null): boolean {
  return place !== null && bookmarks.some((b) => same(b, place));
}
