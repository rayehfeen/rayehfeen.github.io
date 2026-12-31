// Opens every official page and confirms that each quoted sentence is still on it.
// Run with: npm run check-data (or npm run check-data -- cshl-urp psi-summer for a few)
import fs from 'node:fs';
import { ELSEWHERE } from './ride.mjs';
import { quotesOf, pageText, holds, shut } from './quotes.mjs';

const file = new URL('../public/data/programmes.json', import.meta.url);
const only = process.argv.slice(2);
const programmes = JSON.parse(fs.readFileSync(file, 'utf8')).programmes.filter((p) => !only.length || only.includes(p.id));
const pages = new Map();
const open = (url) => {
  if (!pages.has(url)) {
    pages.set(url, fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; page-check)' }, signal: AbortSignal.timeout(40000) })
      .then(async (r) => (r.ok ? pageText(await r.text()) : null)).catch(() => null));
  }
  return pages.get(url);
};

async function check(p) {
  const facts = quotesOf(p);
  const quoted = facts.filter((f) => f.quote);
  const texts = Object.fromEntries(await Promise.all(Object.entries(p.sources).map(async ([k, url]) => [k, await open(url)])));
  const closed = Object.keys(texts).filter((k) => shut(texts[k]));
  const lost = quoted.filter((f) => !closed.includes(f.src) && !holds(texts[f.src], f.quote));
  const note = closed.length ? `, could not open: ${closed.map((k) => p.sources[k]).join(' ')}` : '';
  return { bad: lost.length, lines: [`${lost.length ? 'CHECK' : closed.length ? 'SHUT ' : 'ok   '} ${p.id}: ${quoted.length - lost.length} of ${facts.length} facts have a sentence${note}`, ...lost.map((f) => `        not found (${f.where}): ${f.quote}`)] };
}

// Eight programmes at a time, printed in their own order.
const answers = [];
let next = 0;
await Promise.all(Array.from({ length: 8 }, async () => { while (next < programmes.length) { const i = next++; answers[i] = await check(programmes[i]); } }));
for (const a of answers) for (const line of a.lines) console.log(line);
if (!only.length) for (const [, url] of ELSEWHERE) if (!(await open(url))) console.log(`SHUT  the list page sends people to ${url}`);
process.exitCode = answers.some((a) => a.bad) ? 1 : 0;
