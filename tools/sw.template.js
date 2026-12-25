// Made by `npm run build` from tools/sw.template.js. Keeps the station open without internet.
const VERSION = '/*VERSION*/';
const FILES = [/*FILES*/];
const HERE = 'station-' + VERSION;
const BOX = 'station-reminders';
/*PLAN*/

self.addEventListener('install', (e) => e.waitUntil(caches.open(HERE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('station-') && name !== HERE && name !== BOX) await caches.delete(name);
  await self.clients.claim();
})()));

/** Newest programmes when there is internet, the last saved ones when there is not or it is slow. */
async function fresh(request) {
  const cache = await caches.open(HERE);
  const saved = await cache.match(request, { ignoreSearch: true });
  const live = fetch(request).then((res) => { if (res.ok) cache.put(request.url.split('?')[0], res.clone()); return res; });
  if (!saved) return live;
  live.catch(() => {});
  return Promise.race([live.then((r) => (r.ok ? r : saved)).catch(() => saved), new Promise((done) => setTimeout(() => done(saved), 3000))]);
}

async function kept(request) {
  const saved = await caches.match(request, { ignoreSearch: true, cacheName: HERE });
  if (saved) return saved;
  const res = await fetch(request);
  // The big readers (PDF, codes) are kept after their first use, not before.
  if (res.ok && new URL(request.url).pathname.includes('/vendor/')) (await caches.open(HERE)).put(request, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  e.respondWith(url.pathname.includes('/data/') ? fresh(e.request) : kept(e.request));
});

self.addEventListener('periodicsync', (e) => { if (e.tag === 'deadlines') e.waitUntil(remind()); });
async function remind() {
  const box = await caches.open(BOX);
  const { items = [], sent = [] } = await (await box.match('list'))?.json() ?? {};
  const due = dueReminders(items, sent);
  for (const d of due) await self.registration.showNotification(d.title, { body: d.words[d.left], tag: d.key, lang: d.lang, dir: d.lang === 'ar' ? 'rtl' : 'ltr', icon: 'icons/icon-192.png', data: { id: d.id } });
  await box.put('list', new Response(JSON.stringify({ items, sent: [...sent, ...due.map((d) => d.key)] })));
}

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const to = new URL(`app/#/check/${e.notification.data.id}`, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async ([open]) => { if (open) { await open.navigate(to); return open.focus(); } return self.clients.openWindow(to); }));
});
