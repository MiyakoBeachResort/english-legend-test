const CACHE = 'english-legends-v10.0.1-github-ready-r1';
const CORE = [
  "./",
  "./index.html",
  "./style.css",
  "./v7.css",
  "./v8.css",
  "./v85.css",
  "./v9.css",
  "./v91.css",
  "./v10.css",
  "./app.js",
  "./v7.js",
  "./v8.js",
  "./v85.js",
  "./v9.js",
  "./v91.js",
  "./v10.js",
  "./manifest.webmanifest",
  "./assets/story/prologue-10s.mp4",
  "./assets/effects/voice-chest.webp",
  "./assets/effects/treasure.webp",
  "./assets/effects/skills.jpg",
  "./assets/hero/party-wide.webp",
  "./assets/hero/mint.webp",
  "./assets/maps/world.webp",
  "./assets/maps/guild-hall.webp",
  "./assets/maps/v52/chapter-forest.webp",
  "./assets/maps/v52/battle-forest.webp",
  "./assets/maps/v52/battle-frost.webp",
  "./assets/monsters/goblin.webp",
  "./assets/monsters/lamp-imp.webp",
  "./assets/monsters/stone-golem.webp",
  "./assets/monsters/ice-wolf.webp",
  "./assets/ui/icon-180.png",
  "./assets/ui/icon-192.png",
  "./assets/ui/icon-512.png",
  "./assets/ui/icon.svg",
  "./assets/hero/v52/ray-card.webp",
  "./assets/hero/v52/ray-portrait.webp",
  "./assets/hero/v52/ray-cutin.webp",
  "./assets/hero/v52/ray-cutin-mobile.webp",
  "./assets/hero/v52/emma-card.webp",
  "./assets/hero/v52/emma-portrait.webp",
  "./assets/hero/v52/emma-cutin.webp",
  "./assets/hero/v52/emma-cutin-mobile.webp",
  "./assets/hero/v52/kai-card.webp",
  "./assets/hero/v52/kai-portrait.webp",
  "./assets/hero/v52/kai-cutin.webp",
  "./assets/hero/v52/kai-cutin-mobile.webp",
  "./assets/hero/v52/luna-card.webp",
  "./assets/hero/v52/luna-portrait.webp",
  "./assets/hero/v52/luna-cutin.webp",
  "./assets/hero/v52/luna-cutin-mobile.webp",
  "./assets/hero/v52/mint-card.webp",
  "./assets/hero/v52/party-title.webp",
  "./assets/items/armor-basic.svg",
  "./assets/items/charm-magic.svg",
  "./assets/items/charm-moon.svg",
  "./assets/items/charm-wolf.svg",
  "./assets/items/dragon-stone.svg",
  "./assets/items/drink-focus.svg",
  "./assets/items/forest-key.svg",
  "./assets/items/king-coin.svg",
  "./assets/items/light-stone.svg",
  "./assets/items/old-tablet.svg",
  "./assets/items/potion-energy.svg",
  "./assets/items/potion-guard.svg",
  "./assets/items/potion-large.svg",
  "./assets/items/potion-small.svg",
  "./assets/items/sword-basic.svg",
  "./assets/items/sword-fire.svg",
  "./assets/items/sword-ice.svg",
  "./assets/items/sword-legend.svg",
  "./assets/items/sword-light.svg"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const isPage = event.request.mode === 'navigate';
  if (isPage) {
    event.respondWith(fetch(event.request).then(response => { const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put('./index.html',copy)); return response; }).catch(()=>caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (!response || response.status !== 200 || response.type === 'opaque') return response;
    const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(event.request, copy)); return response;
  })));
});
