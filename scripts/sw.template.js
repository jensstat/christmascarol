/*
 * Lesing uten nett (#52). scripts/service-worker.mjs fyller inn VERSION, CORE og PICTURES og skriver
 * resultatet til dist/sw.js.
 *
 *   CORE      sidene, koden, teksten og skriftene. Lagres når siden åpnes første gang.
 *   PICTURES  bildene (AVIF). Lagres i bakgrunnen etterpå.
 *   Lydboken  lagres bare når leseren ber om det (se src/features/offline).
 */
const VERSION = '__VERSION__';
const CORE = __CORE__;
const PICTURES = __PICTURES__;

const BASE = new URL('./', self.location).pathname;
const CORE_CACHE = `carol-core-${VERSION}`;
const PICTURE_CACHE = 'carol-pictures';
const AUDIO_CACHE = 'carol-audio';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CORE_CACHE)
      .then((c) => c.addAll(CORE.map((p) => new Request(BASE + p, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Andre prosjekter kan dele dette domenet, så bare våre egne gamle lagre slettes.
      for (const key of await caches.keys())
        if (key.startsWith('carol-core-') && key !== CORE_CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

/** Henter bildene som mangler, og rydder bort de som ikke er med lenger. Siden ber om dette. */
async function savePictures() {
  const cache = await caches.open(PICTURE_CACHE);
  const wanted = new Map(PICTURES.map(([path, hash]) => [new URL(BASE + path, self.location).href, hash]));
  for (const request of await cache.keys()) {
    const saved = await cache.match(request);
    if (wanted.get(request.url) !== saved?.headers.get('x-hash')) await cache.delete(request);
  }
  for (const [url, hash] of wanted) {
    if (await cache.match(url)) continue;
    const res = await fetch(url);
    if (!res.ok) continue;
    await cache.put(
      url,
      new Response(await res.blob(), { headers: { 'Content-Type': 'image/avif', 'x-hash': hash } }),
    );
  }
}

self.addEventListener('message', (event) => {
  if (event.data === 'save-pictures') event.waitUntil(savePictures().catch(() => {}));
});

/** Lydelementet ber om deler av filen (Range), også når den er lagret. */
async function savedAudio(request) {
  const cache = await caches.open(AUDIO_CACHE);
  const saved = await cache.match(request.url);
  if (!saved) return fetch(request);
  const blob = await saved.blob();
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  const headers = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' };
  if (!range) return new Response(blob, { headers: { ...headers, 'Content-Length': String(blob.size) } });
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : blob.size - 1, blob.size - 1);
  if (start > end)
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      ...headers,
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
      'Content-Length': String(end - start + 1),
    },
  });
}

/** Sidene hentes fra nettet når det går, så nye versjoner vises med en gang. */
async function page(request, url) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(CORE_CACHE);
    const path = url.pathname.slice(BASE.length);
    return (
      (await cache.match(`${BASE}${path || 'index'}.html`)) ??
      (await cache.match(`${BASE}index.html`)) ??
      Response.error()
    );
  }
}

async function cacheFirst(request) {
  const url = request.url.split(/[?#]/)[0];
  for (const name of [CORE_CACHE, PICTURE_CACHE]) {
    const hit = await (await caches.open(name)).match(url);
    if (hit) return hit;
  }
  return fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.hostname === 'archive.org' && url.pathname.endsWith('.mp3')) {
    event.respondWith(savedAudio(request));
    return;
  }
  // Forhåndsvisninger av PR-er ligger under samme adresse, men skal ikke gå gjennom denne.
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (url.pathname.startsWith(`${BASE}pr-preview/`)) return;
  event.respondWith(request.mode === 'navigate' ? page(request, url) : cacheFirst(request));
});
