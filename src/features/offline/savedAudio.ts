import { create } from 'zustand';

/** Samme navn som i scripts/sw.template.js */
const CACHE = 'carol-audio';

export type SaveState = 'none' | 'saved' | 'failed' | { percent: number };

interface SavedAudio {
  /** Per lydfil. Mangler den, er det ikke sjekket ennå. */
  files: Record<string, SaveState>;
  check: (src: string) => Promise<void>;
  save: (src: string) => Promise<void>;
  remove: (src: string) => Promise<void>;
}

/** Ligger utenfor innstillingsmenyen, så nedlastingen fortsetter når menyen lukkes. */
export const useSavedAudio = create<SavedAudio>()((set, get) => {
  const put = (src: string, state: SaveState) => set((s) => ({ files: { ...s.files, [src]: state } }));
  return {
    files: {},
    check: async (src) => {
      if (get().files[src]) return;
      const hit = await caches.open(CACHE).then((c) => c.match(src));
      if (!get().files[src]) put(src, hit ? 'saved' : 'none');
    },
    save: async (src) => {
      if (typeof get().files[src] === 'object') return;
      put(src, { percent: 0 });
      try {
        const res = await fetch(src);
        if (!res.ok || !res.body) throw new Error(String(res.status));
        const total = Number(res.headers.get('content-length')) || 0;
        const chunks: Uint8Array<ArrayBuffer>[] = [];
        let got = 0;
        let shown = 0;
        const reader = res.body.getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          got += value.length;
          const percent = total ? Math.floor((got / total) * 100) : 0;
          if (percent !== shown) put(src, { percent: (shown = percent) });
        }
        const blob = new Blob(chunks, { type: 'audio/mpeg' });
        await (await caches.open(CACHE)).put(src, new Response(blob));
        put(src, 'saved');
      } catch {
        put(src, 'failed');
      }
    },
    remove: async (src) => {
      await (await caches.open(CACHE)).delete(src);
      put(src, 'none');
    },
  };
});
