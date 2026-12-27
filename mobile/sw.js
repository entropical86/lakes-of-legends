/* Keeps the whole mobile game on the phone, so it opens at once and plays without internet.
   site/build.js fills in FILES: every file with its fingerprint. A new version is fetched whole and checked before it replaces
   the old one, so a phone never runs half of each. It touches only its own caches, never those of the rest of the site. */
const FILES = {/*FILES*/}, NAME = 'lakes-mobile-', CACHE = NAME + '/*VERSION*/', at = f => new URL(f, self.registration.scope).href;
const print = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(Object.keys(FILES).map(async f => {
    if (await c.match(at(f))) return; const old = await caches.match(at(f)); if (old && await print(await old.clone().arrayBuffer()) === FILES[f]) return c.put(at(f), old); /* unchanged: no need to fetch it again */
    const r = await fetch(at(f), { cache: 'no-cache' }); if (!r.ok || await print(await r.clone().arrayBuffer()) !== FILES[f]) throw new Error('not yet complete: ' + f); await c.put(at(f), r);
  }));
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith(NAME) && k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('message', e => { if (e.data === 'start') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  const f = u.pathname.slice(new URL(self.registration.scope).pathname.length) || 'index.html'; if (!(f in FILES)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(at(f))).then(r => r || fetch(e.request)));
});
