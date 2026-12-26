/* Keeps Maxx Streak on the phone so it opens with no internet, and hands reminders to Calendar.
   This site is shared with other apps: only ever touch caches that start with "mxs-core-". */
importScripts('js/ics.js');
const VERSION = 'mxs-core-2026.12.26-1012';
const CORE = ['./', 'index.html', 'app.css', 'js/version.js', 'js/core.js', 'js/tasks.js', 'js/fig.js', 'js/ics.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION); await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })));
  if (!self.registration.active) await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('mxs-core-') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url); if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/reminder.ics')) {
    const body = ICS.fromUrl(req.url, new Date());
    e.respondWith(new Response(body || 'Pick a time and at least one day.', { status: body ? 200 : 400, headers: { 'Content-Type': body ? 'text/calendar; charset=utf-8' : 'text/plain' } })); return;
  }
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hit = await c.match(req.mode === 'navigate' ? 'index.html' : req, { ignoreSearch: true });
    return hit || fetch(req);
  })());
});
