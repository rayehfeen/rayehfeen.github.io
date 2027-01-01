// Made by `npm run build` from tools/sw.template.js. Keeps the station open without internet.
const VERSION = '10934c2bddda';
const FILES = ['app/', 'css/app.css', 'css/base.css', 'css/motion.css', 'css/start.css', 'data/checked.json', 'data/families.json', 'data/fresh.json', 'data/programmes.json', 'fonts/cairo-arabic-wght-normal.woff2', 'fonts/cairo-latin-wght-normal.woff2', 'fonts/noto-naskh-arabic-arabic-500-normal.woff2', 'fonts/noto-naskh-arabic-arabic-700-normal.woff2', 'fonts/noto-naskh-arabic-latin-500-normal.woff2', 'fonts/noto-naskh-arabic-latin-700-normal.woff2', 'fonts/rakkas-arabic-400-normal.woff2', 'fonts/rakkas-latin-400-normal.woff2', 'fonts/reem-kufi-arabic-700-normal.woff2', 'fonts/reem-kufi-latin-700-normal.woff2', 'icons/icon-192.png', 'icons/icon.svg', 'js/app.js', 'js/core/ask.js', 'js/core/bag.js', 'js/core/browse.js', 'js/core/cafe.js', 'js/core/caferoom.js', 'js/core/cardcode.js', 'js/core/check.js', 'js/core/count.js', 'js/core/countries.js', 'js/core/cv.js', 'js/core/docx.js', 'js/core/family.js', 'js/core/format.js', 'js/core/friend.js', 'js/core/her.js', 'js/core/ics.js', 'js/core/letters.js', 'js/core/lines.js', 'js/core/link.js', 'js/core/mail.js', 'js/core/majors.js', 'js/core/mine.js', 'js/core/money.js', 'js/core/opinion.js', 'js/core/plain.js', 'js/core/plan.js', 'js/core/quip.js', 'js/core/steer.js', 'js/core/times.js', 'js/core/winter.js', 'js/core/yearmap.js', 'js/core/years.js', 'js/count.js', 'js/settings.js', 'js/start.js', 'js/ui/account.js', 'js/ui/arrivals.js', 'js/ui/art.js', 'js/ui/ask.js', 'js/ui/bits.js', 'js/ui/cafe.js', 'js/ui/checked.js', 'js/ui/checkpoint.js', 'js/ui/clock.js', 'js/ui/compare.js', 'js/ui/context.js', 'js/ui/device.js', 'js/ui/dom.js', 'js/ui/files.js', 'js/ui/friend.js', 'js/ui/line.js', 'js/ui/opening.js', 'js/ui/opinion.js', 'js/ui/picture.js', 'js/ui/reminders.js', 'js/ui/renew.js', 'js/ui/scenes.js', 'js/ui/snow.js', 'js/ui/startpage.js', 'js/ui/station.js', 'js/ui/store.js', 'js/ui/talk.js', 'js/ui/times.js', 'js/ui/trips.js', 'js/ui/views.js', 'js/ui/winter.js', 'js/ui/words.js', 'js/ui/yearmap.js', 'manifest.webmanifest', 'pics/abudhabi.svg', 'pics/alps.svg', 'pics/barcelona.svg', 'pics/beijing.svg', 'pics/books.svg', 'pics/cairo.svg', 'pics/camp.svg', 'pics/campus.svg', 'pics/capetown.svg', 'pics/children.svg', 'pics/code.svg', 'pics/desk.svg', 'pics/europe.svg', 'pics/farm.svg', 'pics/food.svg', 'pics/hague.svg', 'pics/hamburg.svg', 'pics/health.svg', 'pics/heidelberg.svg', 'pics/helsinki.svg', 'pics/heritage.svg', 'pics/holland.svg', 'pics/home.svg', 'pics/hq.svg', 'pics/istanbul.svg', 'pics/italy.svg', 'pics/lab.svg', 'pics/london.svg', 'pics/newyork.svg', 'pics/okinawa.svg', 'pics/paris.svg', 'pics/podium.svg', 'pics/redsea.svg', 'pics/seoul.svg', 'pics/singapore.svg', 'pics/stadium.svg', 'pics/stockholm.svg', 'pics/tokyo.svg', 'pics/tubingen.svg', 'pics/un.svg', 'pics/vienna.svg', 'pics/washington.svg'];
const HERE = 'station-' + VERSION;
const BOX = 'station-reminders';
// What to do next, and when to speak up about a deadline.
const DAY = 86400e3;

/** Where an application stands. Ones marked before stages existed only knew "applied". */
const stageOf = (entry) => entry?.stage ?? (entry?.applied ? 'sent' : 'papers');

const MARKS = [1, 3, 7, 14];

/** Days between today's date and the date shown, the way people count: tomorrow is one, whatever the hour. */
const daysLeft = (at, today = new Date()) => Math.round((Date.parse(safeDay(at)) - Date.parse(dayHere(today))) / DAY);

// Other people are slow: a letter comes first, then papers that take thought, then the ones an office prints.
const slowness = (paper) => (['letter', 'referees', 'referees3', 'work-proof'].includes(paper.id) ? 0 : ['statement', 'motivation', 'project', 'proposal', 'essay', 'sample', 'video', 'form', 'admission'].includes(paper.id) ? 1 : 2);

/** The one thing to do now across everything the student saved, or null. */
function nextStep(results, mine) {
  const time = (r) => (r.programme.deadline ? new Date(r.programme.deadline).getTime() : Infinity);
  const live = results
    .filter((r) => !r.gone && r.verdict !== 'no' && r.verdict && stageOf(mine[r.programme.id]) === 'papers')
    .sort((a, b) => (time(a) === time(b) ? 0 : time(a) - time(b)));
  for (const result of live) {
    const unclear = result.rules.find((r) => r.state === 'ask' || r.state === 'card');
    if (unclear) return { kind: unclear.state, result, rule: unclear.rule };
    const paper = [...result.missing].sort((a, b) => slowness(a) - slowness(b))[0];
    if (paper) return { kind: 'paper', result, paper };
    if (!result.notOpenYet && !result.unsure) return { kind: 'apply', result };
  }
  return null;
}

/** @param items [{ id, at }]  @param sent keys already shown */
function dueReminders(items, sent, today = new Date()) {
  return items.flatMap((it) => {
    const left = daysLeft(it.at, today);
    if (new Date(it.at) <= today) return [];
    const mark = MARKS.find((m) => left <= m);
    const key = `${it.id}:${mark}`;
    return mark && !sent.includes(key) ? [{ ...it, key, left }] : [];
  });
}

// Making a day writer is slow, so there is one for each time zone.
const writers = new Map();
const writerFor = (timeZone) => writers.get(timeZone) ?? writers.set(timeZone, new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })).get(timeZone);

/** The date on this device, or in another time zone. */
const dayHere = (now = new Date(), timeZone) => writerFor(timeZone).format(now);

/** The day to show for a deadline: their date or the date here, whichever comes first, so nobody is told a day too late. */
function safeDay(iso, timeZone) {
  const theirs = iso.slice(0, 10);
  if (iso.length === 10) return theirs;
  const here = writerFor(timeZone).format(new Date(iso));
  return here < theirs ? here : theirs;
}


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
