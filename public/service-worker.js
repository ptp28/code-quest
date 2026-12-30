// Lets the built game and its site open without a connection. While there is one, everything comes
// fresh from the server; the saved copy is only used when that fails, or when a file is gone:
// a game left open while a new version goes online still asks for the old one's.
const CACHE = 'codedex-quest';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

// Only the built game sends its files here (see src/offline.ts), so nothing else on this address
// ends up in the copy. addAll() keeps all of them or none, never half of one build and half of another.
self.addEventListener('message', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(event.data.map(url => new Request(url, { cache: 'no-cache' }))).catch(() => undefined);
})()));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  // no-cache asks the server whether a file has changed: names like world.png stay the same.
  // Songs are asked for in pieces, and such a request can't be altered.
  const options = request.headers.has('range') ? {} : { cache: 'no-cache' };
  event.respondWith((async () => {
    const response = await fetch(request, options).catch(() => Response.error());
    const isMissing = response.type === 'error' || response.status === 404;
    return (isMissing && (await caches.match(request))) || response;
  })());
});
