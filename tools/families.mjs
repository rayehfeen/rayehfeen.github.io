// npm run families: once a week. Reads the EU's list of joint master's slowly, checks that each closing date is still
// written on its master's own page, and writes public/data/families.json.
import { readFile, writeFile } from 'node:fs/promises';
import { CATALOGUE, FACETS, readPage, readCount, readChoices, build, stillTrue } from './families/erasmus.mjs';

const at = (path) => new URL(path, import.meta.url);
const OUT = at('../public/data/families.json');
const HAND = at('./families/erasmus.json');
const FACTS = at('./families/erasmus-facts.json');
const today = new Date().toISOString().slice(0, 10);
const json = async (file, or) => readFile(file, 'utf8').then(JSON.parse, () => or);
const lines = (o) => `{\n${Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ask = (url) => fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; opportunity-list/1.0)' }, signal: AbortSignal.timeout(40_000) });

// The EU's site answers "too many" quickly: one page every eight seconds, and a long rest when it says so.
let last = 0;
async function page(query = '') {
  for (let turn = 0; turn < 4; turn++) {
    await wait(Math.max(0, last + 8000 - Date.now())); last = Date.now();
    const res = await ask(`${CATALOGUE}${query && `?${query}`}`);
    if (res.ok) return res.text();
    if (res.status !== 429) throw new Error(`answered ${res.status}`);
    await wait(420_000);
  }
  throw new Error('too many questions');
}
async function all(query = '') {
  const first = await page(query); const rows = readPage(first);
  for (let p = 1; p < Math.ceil(readCount(first) / 20); p++) rows.push(...readPage(await page([query, `page=${p}`].filter(Boolean).join('&'))));
  return { first, rows };
}

const before = (await json(OUT, { families: [] })).families.find((f) => f.id === 'erasmus-mundus')?.rides ?? [];
const { read, projects: hand } = await json(HAND, { projects: {} });
const facts = await json(FACTS, {});

let rows;
try {
  const { first, rows: found } = await all(); rows = found;
  // Fields, countries and lengths are asked for only when a master's we do not know has joined the list.
  if (rows.some((r) => !facts[r.project])) {
    const fresh = {};
    for (const [kind, part, word] of FACETS) for (const [value, name] of readChoices(first, part)) {
      for (const { project } of (await all(encodeURI(`f[0]=${word}:${value}`).replace('[', '%5B').replace(']', '%5D'))).rows) {
        const f = fresh[project] ??= { fields: [], countries: [] };
        if (kind === 'countries') f.countries.push(value); else if (kind === 'fields') f.fields.push(name.match(/\(([A-Z]+)\)/)?.[1] ?? name);
        else f[kind] = Math.max(f[kind] ?? 0, Number(name.match(/\d+/)?.[0] ?? 0));
      }
    }
    Object.assign(facts, fresh);
    await writeFile(FACTS, lines(facts));
  }
} catch (error) {
  console.log(`The EU's list did not answer (${error.message}). Last week's list stays; the dates are still checked.`);
  rows = before.filter((r) => !r.left).map((r) => ({ project: r.id.slice(3), name: r.name, short: r.short, url: r.url }));
}

// Is each sentence still on its page? One that is gone takes its date, or its "no scholarships", with it.
const pages = new Map();
const open = (url) => pages.get(url) ?? pages.set(url, ask(url).then((r) => (r.ok ? r.text() : null)).catch(() => null)).get(url);
const checks = Object.entries(hand).flatMap(([project, h]) => [h.quote && h.closes >= today && ['quote', 'src'], h.payQuote && ['payQuote', 'paySrc']].filter(Boolean).map(([q, s]) => ({ project, q, quote: h[q], src: h[s] })));
let gone = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let c; (c = checks.shift());) {
    if (stillTrue(c, await open(c.src))) continue;
    gone++; console.log(`gone: ${c.project} "${c.quote}" ${c.src}`);
    for (const k of c.q === 'quote' ? ['closes', 'opens', 'quote'] : ['pay', 'payQuote', 'paySrc']) delete hand[c.project][k];
    if (c.q === 'payQuote') hand[c.project].pay = 'ask';
  }
}));

const rides = build({ rows, facts, hand, read, before, today });
await writeFile(OUT, `{"updated":"${today}","families":[{"id":"erasmus-mundus","source":"${CATALOGUE}","rides":[\n${rides.map((r) => JSON.stringify(r)).join(',\n')}\n]}]}\n`);
console.log(`${rides.filter((r) => !r.left).length} master's, ${rides.filter((r) => r.closes).length} with a closing date, ${gone} sentences gone.`);
