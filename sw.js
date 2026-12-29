// Raise VER with every change to the app files. Recordings live in their own cache and survive updates.
const VER = 'app-1', AUDIO = 'audio-1';
const SHELL = ['./', 'index.html', 'app.js', 'mp3.js', 'sessions.js', 'offline.js', 'manifest.webmanifest', 'fonts/nunito-latin-wght-normal.woff2', 'icons/180.png', 'icons/192.png', 'icons/512.png'];
addEventListener('install', e => e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('app-') && n !== VER).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const audio = u.pathname.includes('/audio/');
  e.respondWith((async () => {
    const hit = await (await caches.open(audio ? AUDIO : VER)).match(e.request, { ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch (x) { if (e.request.mode === 'navigate') { const p = await caches.match('index.html'); if (p) return p; } throw x; }
  })());
});
