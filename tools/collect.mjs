// npm run collect: visits every list once, politely, and writes public/data/fresh.json.
import { readFile, writeFile } from 'node:fs/promises';
import { SOURCES } from './fresh/sources.mjs';
import { readers, tidy, merge, oneEach } from './fresh/sort.mjs';
import { pageOf, wordsOf, withFacts, remember, RULES } from './fresh/read.mjs';

const FILE = new URL('../public/data/fresh.json', import.meta.url);
const AT_ONCE = 6;
const WAIT = 25_000;
const MOST = 25_000_000;
const today = new Date().toISOString().slice(0, 10);

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(WAIT), headers: { 'user-agent': 'Mozilla/5.0 (compatible; opportunity-list/1.0)', accept: 'application/json, application/rss+xml, application/xml;q=0.9, */*;q=0.5' } });
  if (!res.ok) throw new Error(`answered ${res.status}`);
  const text = await res.text();
  if (text.length > MOST) throw new Error('too long');
  return text;
}

async function read(src) {
  try {
    const raw = [];
    for (let page = 1; page <= (src.pages ?? 1); page++) {
      let text;
      try { text = await get(page === 1 ? src.url : `${src.url}?paged=${page}`); } catch (error) { if (page === 1) throw error; break; }
      raw.push(...readers[src.reader](/^(news|un)$/.test(src.reader) ? text : JSON.parse(text), src));
    }
    const items = tidy(raw.map((x) => ({ ...x, src: src.id })), today);
    return { id: src.id, items, read: raw.length };
  } catch (error) { return { id: src.id, error: String(error.message ?? error) }; }
}

const queue = [...SOURCES];
const results = new Map();
await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let s; (s = queue.shift());) results.set(s.id, await read(s)); }));

const inOrder = SOURCES.map((s) => results.get(s.id));
for (const r of inOrder) console.log(`${r.error ? '✗' : '✓'} ${r.id.padEnd(30)} ${r.error ?? `${r.items.length} of ${r.read}`}`);
if (inOrder.every((r) => r.error)) { console.error('No list answered. The old file stays as it is.'); process.exit(1); }

const before = await readFile(FILE, 'utf8').then(JSON.parse, () => ({ items: [] }));
const names = Object.fromEntries(SOURCES.map((s) => [s.id, s.name]));
const out = merge(before, inOrder, today);
out.sources = out.sources.map((s) => ({ ...s, name: names[s.id] }));

/* ---------- every ad is opened and read in full, once a week ---------- */
const GAP = { 'www.mladiinfo.eu': 20_000 }; // this site asks robots for 20 seconds between pages
const MANY = 6; // pages from one hiring board at the same time; a blog gets one
const SLOW = 4; // new pages a day from a site that asks for a gap
const pause = (ms) => new Promise((done) => { setTimeout(done, ms); });
const ads = remember(out.items, before, today);
const waiting = new Map();
ads.forEach((x, i) => {
  if (x.read) return;
  if (x.words) { ads[i] = withFacts(x, x.words, today); return; }
  const page = pageOf(x);
  if (!page) return;
  const host = new URL(page).host;
  waiting.set(host, [...(waiting.get(host) ?? []), { i, page }]);
});
let shut = 0;
await Promise.all([...waiting].map(async ([host, list]) => {
  const jobs = GAP[host] ? list.slice(0, SLOW) : [...list];
  const one = async () => {
    for (let job; (job = jobs.shift());) {
      const ad = ads[job.i];
      try {
        const words = wordsOf(ad, await get(job.page));
        if (words) ads[job.i] = withFacts(ad, words, today); else shut++;
      } catch { shut++; }
      if (GAP[host] && jobs.length) await pause(GAP[host]);
    }
  };
  await Promise.all(Array.from({ length: ads[list[0].i].news ? 1 : MANY }, one));
}));
const items = oneEach(ads.map(({ words, ...x }) => x)).filter((x) => !x.closes || x.closes >= today);

await writeFile(FILE, `{"updated":${JSON.stringify(out.updated)},"rules":${RULES},\n"sources":[\n${out.sources.map((s) => JSON.stringify(s)).join(',\n')}],\n"items":[\n${items.map((x) => JSON.stringify(x)).join(',\n')}]}\n`);
console.log(`${items.length} rides from ${out.sources.filter((s) => s.ok).length} of ${out.sources.length} lists. ${items.filter((x) => x.read).length} read in full${shut ? `, ${shut} would not open` : ''}.`);
