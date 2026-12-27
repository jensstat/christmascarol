/*
 * Lesing uten nett (#52). scripts/service-worker.mjs fyller inn VERSION, CORE og PICTURES og skriver
 * resultatet til dist/sw.js.
 *
 *   CORE      sidene, koden, teksten og skriftene. Lagres når siden åpnes første gang.
 *   PICTURES  bildene (AVIF). Lagres i bakgrunnen etterpå.
 *   Lydboken  lagres bare når leseren ber om det (se src/features/offline).
 */
const VERSION = 'b90ec95b9b06';
const CORE = ["assets/Figure-DZmVZWxG.css","assets/Figure-IQxLeJu1.js","assets/GalleryPage-D12DGX8t.css","assets/GalleryPage-DBGpOKu3.js","assets/MapPage-3fbR5ZwO.js","assets/MapPage-C2KDysTZ.css","assets/ScenesPage-B9FLLykl.css","assets/ScenesPage-BHLMvxyJ.js","assets/SearchPage-CfSgFEwe.js","assets/StavePage-C7aATiVL.js","assets/StavePage-DgnqGWkY.css","assets/artists-kxXNbM7G.js","assets/glossary-BiWsTXmE.css","assets/glossary-ttxMViT4.js","assets/index-BeT56RKB.js","assets/index-D808L7ee.css","assets/lora-latin-400-italic-DYjZp4sZ.woff2","assets/lora-latin-400-normal-DnxXpLNu.woff2","assets/lora-latin-600-normal-B-3RcLOQ.woff2","assets/stave-1-DQ5uTiiw.js","assets/stave-1-V4P1wQa8.js","assets/stave-1-d5I30iYp.js","assets/stave-2-B7G1p6yu.js","assets/stave-2-BmuXkTb6.js","assets/stave-2-DMO2MDp2.js","assets/stave-3-B6o8NuuK.js","assets/stave-3-BCVoaSPP.js","assets/stave-3-DvZpjtYJ.js","assets/stave-4-DUdgbZGw.js","assets/stave-4-iXAPVJOe.js","assets/stave-4-lhzKfC4H.js","assets/stave-5-CSDvjPXL.js","assets/stave-5-DraumOem.js","assets/stave-5-Ker3ufL4.js","assets/usePageTitle-DYC3dW4W.js","icon.svg","index.html","london.html","manifest.webmanifest","pictures.html","scenes.html","search.html","stave/1.html","stave/2.html","stave/3.html","stave/4.html","stave/5.html"];
const PICTURES = [["illustrations/abbey-a-slide-on-cornhill.avif","2abb7efb5f47"],["illustrations/abbey-the-founder-of-the-feast.avif","472b74def870"],["illustrations/abbey-well-done.avif","6d04584848f7"],["illustrations/abbey-what-do-you-want-with-me.avif","74973e9686e3"],["illustrations/abbey-your-uncle-scrooge.avif","35d02caf43e1"],["illustrations/barnard-a-general-laugh.avif","b3a6e978b40d"],["illustrations/barnard-bed-curtains.avif","e905292436e1"],["illustrations/barnard-its-not-convenient.avif","3d33de43a670"],["illustrations/barnard-marleys-ghost.avif","d3397f72dfce"],["illustrations/barnard-tims-blood-horse.avif","5311936b908d"],["illustrations/booth-marleys-face.avif","fb5e27f93d96"],["illustrations/booth-scrooge-goes-in.avif","6c69dce3c058"],["illustrations/booth-the-ghost-comes-in.avif","58c4b1094142"],["illustrations/booth-the-gravestone.avif","87fd091c1486"],["illustrations/booth-the-nightcap.avif","e73a52bbe65c"],["illustrations/booth-the-toast.avif","1428a9e621e3"],["illustrations/boys-fleet-street.avif","3072f9165b5e"],["illustrations/boys-mansion-house.avif","649e315bbebd"],["illustrations/brock-a-lonely-boy.avif","ab87ecf967ef"],["illustrations/brock-a-wonderful-pudding.avif","d36eeeca1e32"],["illustrations/brock-i-only-know-hes-dead.avif","8bd943509e40"],["illustrations/brock-instalments-of-dainties.avif","de0a1eea7308"],["illustrations/brock-it-was-a-turkey.avif","e68e0ffc1103"],["illustrations/brock-marleys-ghost.avif","414ba399b53f"],["illustrations/brock-no-beggars-implored-him.avif","e5545b87bcd6"],["illustrations/brock-no-escape.avif","d9d75f779e00"],["illustrations/brock-raise-your-salary.avif","d6678ce72a99"],["illustrations/brock-scrooge-crept-towards-it.avif","2f83b93e15aa"],["illustrations/brock-tims-blood-horse.avif","3f9247cb4eb5"],["illustrations/brock-warming-himself-at-the-candle.avif","92782177daae"],["illustrations/brock-what-do-you-call-this.avif","50ade170cca3"],["illustrations/buss-the-wassail-bowl.avif","1439de0dce74"],["illustrations/calderon-broken-vows.avif","3beb0f02127e"],["illustrations/children-in-the-cotton-mill.avif","a659ee049881"],["illustrations/children-in-the-mines-2.avif","4bae9090dd99"],["illustrations/children-in-the-mines.avif","206a6a473f0d"],["illustrations/copping-a-lonely-boy.avif","7e02c33cc080"],["illustrations/copping-blind-mans-buff.avif","2900835d9c91"],["illustrations/copping-bob-cratchits-dinner.avif","c641cc9bd81e"],["illustrations/copping-bob-grieving.avif","ab833337e3e5"],["illustrations/copping-i-will-honour-christmas.avif","47f37f29b6b1"],["illustrations/copping-martha-and-the-pudding.avif","664081b5be0b"],["illustrations/copping-merry-gentleman.avif","c49399e0fda2"],["illustrations/copping-old-fezziwig-stood-out.avif","c9d9ee743ef7"],["illustrations/copping-on-change.avif","a25d45ae0b78"],["illustrations/copping-past-relenting.avif","d047bae98f91"],["illustrations/copping-scrooge-at-his-desk.avif","259a58cb3be6"],["illustrations/copping-scrooge-in-the-street.avif","ee004477302f"],["illustrations/copping-the-poulterers-man.avif","36a388a8cee0"],["illustrations/copping-tims-blood-horse.avif","e0f58431bbdc"],["illustrations/copping-tiny-tim.avif","7c82964a7114"],["illustrations/dawley-as-light-as-a-feather.avif","2482dbc84650"],["illustrations/dawley-christmas-past.avif","1a9ae9e3b054"],["illustrations/dawley-christmas-present.avif","30bfd96195e5"],["illustrations/dawley-good-spirit.avif","18c11104748e"],["illustrations/dawley-in-the-street.avif","b6c7c1290d69"],["illustrations/dawley-marley-sits-down.avif","75e72cf85f7c"],["illustrations/dawley-the-ball.avif","b28cad0340d7"],["illustrations/dawley-the-gentlemen.avif","8652c32513cb"],["illustrations/dawley-the-phantom.avif","a13e8479a451"],["illustrations/delacroix-hamlets-father.avif","894bf9ede5e1"],["illustrations/dore-a-city-thoroughfare.avif","73340f405434"],["illustrations/dore-bishopsgate-street.avif","fc2136ff5167"],["illustrations/dore-dudley-street.avif","4b4f604b2c3c"],["illustrations/dore-london-bridge.avif","053e681ec731"],["illustrations/dore-over-london-by-rail.avif","8bc7572219be"],["illustrations/dore-parliament-by-night.avif","f52ba02df6d9"],["illustrations/dore-pickle-herring-street.avif","0d412f7c7bbf"],["illustrations/dore-resting-on-the-bridge.avif","59b59746ce7e"],["illustrations/dore-st-pauls.avif","35f071f4d4bc"],["illustrations/dore-the-docks-night-scene.avif","dda62c859423"],["illustrations/dore-the-rag-merchants-home.avif","c6db97e28ce7"],["illustrations/dore-the-tide-of-business.avif","3b9ba995f933"],["illustrations/du-maurier-london-fog.avif","0cdb20b5b831"],["illustrations/eytinge-a-retrospect.avif","cfbf4dfa21e5"],["illustrations/eytinge-blind-mans-buff.avif","a039b387e381"],["illustrations/eytinge-bob-cratchit-at-home.avif","90e7b6f0b197"],["illustrations/eytinge-deaths-dominion.avif","3bf7270356dc"],["illustrations/eytinge-ill-raise-your-salary.avif","cf5a9296b258"],["illustrations/eytinge-in-the-churchyard.avif","5a86aad2c551"],["illustrations/eytinge-in-the-tank.avif","c4f413b0ac5c"],["illustrations/eytinge-marleys-face.avif","c131a2c1c552"],["illustrations/eytinge-marleys-ghost.avif","32f74fe24550"],["illustrations/eytinge-old-joes.avif","46e640f58b88"],["illustrations/eytinge-on-change.avif","97459d53cd15"],["illustrations/eytinge-over-the-sea.avif","d6a26d78a825"],["illustrations/eytinge-poor-tiny-tim.avif","a266b969e914"],["illustrations/eytinge-scrooge-and-marleys.avif","5b74abb89e9f"],["illustrations/eytinge-scrooge-awakes.avif","fad2958f4311"],["illustrations/eytinge-scrooges-christmas-visitors.avif","fe4d0d4c8ae2"],["illustrations/eytinge-the-fezziwig-ball.avif","8cf173d1e4f7"],["illustrations/eytinge-the-philanthropists.avif","bdddc1f32b62"],["illustrations/eytinge-the-prize-turkey.avif","3da0663eeb08"],["illustrations/eytinge-the-spirit-of-christmas-past.avif","a6a9eaeedd43"],["illustrations/eytinge-the-spirit-of-christmas-present.avif","f300d78e0fdb"],["illustrations/eytinge-the-vision-of-ali-baba.avif","075f0577bc8f"],["illustrations/eytinge-the-wonderful-pudding.avif","e06f01000c82"],["illustrations/eytinge-tiny-tims-ride.avif","e7f47c451925"],["illustrations/eytinge-want-and-ignorance.avif","358478fa4a77"],["illustrations/furniss-marleys-ghost.avif","e39354158b65"],["illustrations/furniss-phantoms-in-the-street.avif","823249fde159"],["illustrations/furniss-scrooge-objects-to-christmas.avif","13a37e225442"],["illustrations/furniss-scrooges-solitary-dinner.avif","4a2c0fca74cf"],["illustrations/furniss-the-fezziwigs-ball.avif","6245c0526933"],["illustrations/furniss-the-first-of-the-three-spirits.avif","81435aebae9d"],["illustrations/furniss-the-ghostly-knocker.avif","6a641ee16b2c"],["illustrations/furniss-the-last-of-the-spirits.avif","d4258de665a4"],["illustrations/garrett-snapdragon.avif","1d29a7fca8f1"],["illustrations/ghosts-of-departed-usurers.avif","ea0ea01af4fb"],["illustrations/green-a-jolly-giant.avif","f1acec302176"],["illustrations/green-at-his-nephews-party.avif","2d290539a52c"],["illustrations/green-bob-and-tiny-tim.avif","929f0cd084a1"],["illustrations/green-bob-in-the-tank.avif","4b681c71176a"],["illustrations/green-bob-on-the-slide.avif","21d9d7638dbd"],["illustrations/green-christmas-day-at-bobs.avif","9cc07132940c"],["illustrations/green-christmas-morning.avif","14974145cd0a"],["illustrations/green-freds-party.avif","c7f5ace48aeb"],["illustrations/green-his-former-sweetheart.avif","25b7ecfeccf4"],["illustrations/green-marleys-ghost.avif","85624c1df331"],["illustrations/green-mrs-cratchit-and-martha.avif","504decd36e53"],["illustrations/green-old-fezziwigs.avif","591f4715624a"],["illustrations/green-scrooge-and-bob.avif","6eba068e69c4"],["illustrations/green-scrooge-and-his-sister.avif","33aabba1897d"],["illustrations/green-scrooge-and-the-third-spirit.avif","cd9e2f320049"],["illustrations/green-scrooge-hears-of-his-own-death.avif","08e58676962c"],["illustrations/green-scrooge-on-christmas-morning.avif","a295ade46c3a"],["illustrations/green-scrooge-patting-children.avif","0cc90b11b044"],["illustrations/green-scrooges-christmas-eve.avif","0b7b5a0bb411"],["illustrations/green-scrooges-former-self.avif","76fabea62227"],["illustrations/green-scrooges-knocker.avif","52ba4c86ea42"],["illustrations/green-the-end-of-an-early-love.avif","86be3737df8f"],["illustrations/green-the-poor-debtor.avif","66c288789740"],["illustrations/green-the-rag-and-bottle-shop.avif","f5b8d5c9ce1e"],["illustrations/green-the-spirit-and-the-children.avif","7fe7dbede14b"],["illustrations/green-visitors-of-his-boyhood.avif","1727fd788331"],["illustrations/green-walk-er.avif","82b5936d5f23"],["illustrations/grimshaw-hampstead.avif","2ae6a574916c"],["illustrations/grimshaw-nightfall-down-the-thames.avif","d3ad7a07778f"],["illustrations/grimshaw-snow-and-mist.avif","b47ad3df17b9"],["illustrations/grimshaw-southwark-bridge.avif","01e86271306c"],["illustrations/grimshaw-westminster.avif","e6827aa7bd7d"],["illustrations/holl-hush.avif","b2c484f370b7"],["illustrations/holl-hushed.avif","83f33803f95c"],["illustrations/horsley-forfeits.avif","3173f936796c"],["illustrations/horsley-the-first-christmas-card.avif","443ef91e75c2"],["illustrations/hughes-the-long-engagement.avif","2ee9c5c897b8"],["illustrations/ignorance-and-want.avif","d9fd3efd9f57"],["illustrations/keller-a-delightful-smile.avif","b02398081935"],["illustrations/keller-god-bless-us-every-one.avif","f2b1e504ef80"],["illustrations/keller-heres-the-turkey.avif","ece786d1c630"],["illustrations/keller-his-poor-forgotten-self.avif","68e0d49eb25a"],["illustrations/keller-i-release-you.avif","1f32bcf621f0"],["illustrations/keller-its-i-your-uncle-scrooge.avif","7cbc50ad0601"],["illustrations/keller-old-fezziwig.avif","c2c562afcf73"],["illustrations/keller-raise-your-salary.avif","84da8e427ac5"],["illustrations/maclise-charles-dickens.avif","c1222e63fea4"],["illustrations/manuscript-page-01.avif","5b5a53e4bb48"],["illustrations/manuscript-page-05.avif","919cecb65547"],["illustrations/manuscript-page-07.avif","b6f6b0b042dc"],["illustrations/manuscript-page-15.avif","685900c7c885"],["illustrations/manuscript-page-18.avif","4e725a8ae2cb"],["illustrations/manuscript-page-27.avif","440aa1c4ffab"],["illustrations/manuscript-page-36.avif","65eeb2394a26"],["illustrations/manuscript-page-39.avif","6dc4fa69a235"],["illustrations/manuscript-page-43.avif","0f7cb6c63234"],["illustrations/manuscript-page-47.avif","35fb833c0b9e"],["illustrations/manuscript-page-50.avif","b9d724b88cc3"],["illustrations/manuscript-page-56.avif","7291e9561a67"],["illustrations/manuscript-page-57.avif","c172203a6071"],["illustrations/manuscript-page-62.avif","b8fd0c3beb06"],["illustrations/manuscript-page-64.avif","185701bf2351"],["illustrations/manuscript-page-66.avif","6f7b3c83cd39"],["illustrations/marleys-ghost.avif","f8236f9e31d0"],["illustrations/melbye-eddystone-lighthouse.avif","acff433337ea"],["illustrations/microcosm-bank.avif","1226f45f8644"],["illustrations/microcosm-doctors-commons.avif","9fc22e82661d"],["illustrations/microcosm-hospital.avif","e1c1cbdfb5da"],["illustrations/microcosm-mansion-house.avif","f8123060ef08"],["illustrations/microcosm-royal-exchange.avif","b24d1cca0719"],["illustrations/microcosm-st-stephens-walbrook.avif","f708b0e39eec"],["illustrations/microcosm-stock-exchange.avif","888d55ab1b7b"],["illustrations/microcosm-workhouse.avif","29fa5959240f"],["illustrations/mr-fezziwigs-ball.avif","fa11ec7fabdb"],["illustrations/rackham-a-flushed-and-boisterous-group.avif","0bfbc43002ca"],["illustrations/rackham-bed-curtains.avif","bcf541b2cacf"],["illustrations/rackham-bob-on-the-slide.avif","505e2b4f05b0"],["illustrations/rackham-fezziwig-dances.avif","48745fc4e640"],["illustrations/rackham-how-are-you.avif","1b3e84c7621b"],["illustrations/rackham-how-now.avif","4f809befdd9f"],["illustrations/rackham-its-i-your-uncle-scrooge.avif","2cdef639d4db"],["illustrations/rackham-laden-with-toys.avif","723422a9dd3c"],["illustrations/rackham-light-wine-and-heavy-cake.avif","95976d042335"],["illustrations/rackham-nobody-under-the-bed.avif","ebbda936ba85"],["illustrations/rackham-not-going-to-stand-this.avif","4ce20ad42429"],["illustrations/rackham-nothing-cheerful-in-the-climate.avif","23b7ca69a0e6"],["illustrations/rackham-on-the-wings-of-the-wind.avif","4ff8c94cbf23"],["illustrations/rackham-portly-gentlemen.avif","2953a47e00fe"],["illustrations/rackham-she-left-him.avif","a4a1764106e3"],["illustrations/rackham-the-air-was-filled-with-phantoms.avif","4b104b23636f"],["illustrations/rackham-the-phantom.avif","460ade5fa5dd"],["illustrations/rackham-the-plump-sister.avif","745ec72ee296"],["illustrations/rackham-tims-blood-horse.avif","2400c7652401"],["illustrations/rackham-with-the-pudding.avif","c8ae50e59150"],["illustrations/rd-wilkie-the-christmas-party.avif","472827aaa9ea"],["illustrations/scrooge-and-bob-cratchit.avif","d5882ed5e700"],["illustrations/scrooge-extinguishes-the-first-spirit.avif","08b0dccf5419"],["illustrations/scrooges-third-visitor.avif","96a2402caf58"],["illustrations/spooner-the-magic-lantern.avif","eea766070087"],["illustrations/the-last-of-the-spirits.avif","cd8c3199c9b8"],["illustrations/walker-putting-up-the-christmas.avif","2cd7b1f4349f"],["illustrations/wilkie-blind-mans-buff.avif","f000c35a29fc"],["illustrations/williams-a-merry-christmas-uncle.avif","0be7b97339f3"],["illustrations/williams-ali-baba.avif","3264d30ba5b3"],["illustrations/williams-fixed-glazed-eyes.avif","4d327a54b123"],["illustrations/williams-you-recollect-the-way.avif","6a243d624311"],["map/city-1843.avif","8438db642dc1"],["map/london-1843.avif","e2da567ebae5"]];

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
