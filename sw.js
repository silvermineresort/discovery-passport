'use strict';
const SCOPE = encodeURIComponent(self.registration.scope);
const CACHE = 'silvermine-discovery-v17-' + SCOPE;
const FILES = ["./", "index.html", "styles.css", "data.js", "rules.js", "location-rules.js", "app.js", "assets/compass.svg", "assets/logo.png", "assets/resort.jpg", "assets/cat-mural.jpg", "assets/bird-mural.jpg", "assets/pool.jpg", "assets/basketball.jpg", "assets/bbq.jpg", "assets/pickleball.jpg", "assets/table-tennis.jpg", "assets/under-table-football-v2.jpg", "assets/mui-wo-cycling.jpg", "assets/mui-wo-pet-visit.jpg", "assets/beach-clam-discovery-v2.jpg", "assets/archery.jpg", "assets/herb-garden-entrance-v10.jpg", "assets/herb-garden-overview-v10.jpg", "assets/panda-statues-v10.jpg", "assets/mtr-wallpaper-v10.jpg", "assets/torii-gate-real-v10.jpg", "certificate-assets.js", "certificate-design.js", "assets/air-hockey-v13.jpg", "assets/nine-grid-football-v13.jpg", "assets/silvermine-coin-v13.png", "reward-rules.js", "reward-ui.js"];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE&&(((key.startsWith('silvermine-family-resort-v')||key.startsWith('silvermine-discovery-v'))&&key.endsWith('-'+SCOPE))||key==='silvermine-little-island-v1-'+SCOPE)).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope) || url.origin !== location.origin) return;
  // Venue QR query strings reopen the cached static page; they are not guest records.
  const relative = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  const page = relative === '' || relative === 'index.html';
  if ((!page && url.search) || !['', ...FILES.filter((file) => file !== './')].includes(relative)) return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(event.request, {ignoreSearch:page});
    if (hit) return hit;
    return fetch(event.request);
  }));
});
