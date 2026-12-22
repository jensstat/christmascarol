import { useSavedAudio } from './savedAudio';

const src = 'https://archive.org/x.mp3';

function fakeCaches() {
  const saved = new Map<string, Response>();
  const cache = {
    match: (k: string) => Promise.resolve(saved.get(k)),
    put: (k: string, r: Response) => Promise.resolve(void saved.set(k, r)),
    delete: (k: string) => Promise.resolve(saved.delete(k)),
  };
  vi.stubGlobal('caches', { open: () => Promise.resolve(cache) });
  return saved;
}

afterEach(() => {
  vi.unstubAllGlobals();
  useSavedAudio.setState({ files: {} });
});

it('lagrer lydboken og kan fjerne den', async () => {
  const saved = fakeCaches();
  vi.stubGlobal('fetch', () => Promise.resolve(new Response('lyd', { headers: { 'content-length': '3' } })));
  const { check, save, remove } = useSavedAudio.getState();
  await check(src);
  expect(useSavedAudio.getState().files[src]).toBe('none');
  await save(src);
  expect(useSavedAudio.getState().files[src]).toBe('saved');
  expect(saved.has(src)).toBe(true);
  await remove(src);
  expect(saved.has(src)).toBe(false);
});

it('sier fra når nedlastingen feiler, uten å lagre noe', async () => {
  const saved = fakeCaches();
  vi.stubGlobal('fetch', () => Promise.reject(new Error('uten nett')));
  await useSavedAudio.getState().save(src);
  expect(useSavedAudio.getState().files[src]).toBe('failed');
  expect(saved.size).toBe(0);
});
