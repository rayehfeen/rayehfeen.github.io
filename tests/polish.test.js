// The small things that make the station easy: what is said, what is remembered, and what is on the screen before the code runs.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { signLines, busFront } from '../public/js/ui/art.js';
import { talk } from '../public/js/ui/talk.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { rideAfter } from '../public/js/ui/station.js';
import { expand } from '../public/js/core/family.js';
import { modulesOf } from '../tools/needs.mjs';

const read = (p) => readFileSync(new URL('../public/' + p, import.meta.url), 'utf8');
const { programmes } = JSON.parse(read('data/programmes.json'));
const { families } = JSON.parse(read('data/families.json'));
const today = new Date('2026-12-27T12:00:00Z');
const card = { major: 'cs', level: 'bachelor', year: 3, finish: 2028, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], gpa: { value: 3.4, scale: 4 }, age: 21, papers: { cv: true, letters: 1 } };
const seenBy = (screen, id, more = {}, lang = 'ar', all = programmes) => makeContext({ state: { lang, her: false, card, mine: {}, links: {}, compare: [], filters: null, sort: 'fit', seen: [], ...more }, programmes: all, route: { screen, id }, today });

describe('the sign on the bus', () => {
  test('a short name keeps one line', () => assert.deepEqual(signLines('Geneva'), ['Geneva']));
  test('a long name takes two lines and loses no word', () => {
    for (const p of programmes) for (const name of [p.city.ar, p.city.en]) assert.equal(signLines(name).join(' '), name);
    assert.deepEqual(signLines('At your own university'), ['At your own', 'university']);
  });
  test('two lines are two rows in the drawing', () => assert.equal(String(busFront({ sign: 'At your own university', lang: 'en' })).split('<tspan').length, 3));
});

describe('what is said', () => {
  test('two months have their own word in Arabic', () => { assert.equal(talk('ar').arr.ago(60), 'من شهرين'); assert.equal(talk('ar').arr.ago(90), 'من ٣ شهور'); assert.equal(talk('ar').arr.ago(360), 'من ١٢ شهر'); });
  test("a student who is a year too early is told so, not that the line has nothing in their major", () => {
    const all = [...programmes, ...expand(programmes, families, today)];
    const page = String(screenOf(seenBy('line', 'erasmus-mundus', {}, 'en', all)));
    assert.match(page, /in your major, but you&#39;ll need to graduate/);
    assert.doesNotMatch(page, /Nothing like that close to your major/);
  });
});

describe('what is remembered', () => {
  test('an opened ride is marked, the others are not', () => {
    const none = String(screenOf(seenBy('station')));
    assert.doesNotMatch(none, /اتشافت/);
    const id = none.match(/#\/check\/([\w-]+)" data-key="(?:ride|small)-/)[1];
    assert.match(String(screenOf(seenBy('station', undefined, { seen: [id] }))), /اتشافت/);
  });
  test('a card saved before this existed still opens', () => assert.ok(String(screenOf(seenBy('station', undefined, { seen: undefined })))));
  test('the next ride walks the whole list once and stops at its end', () => {
    const c = seenBy('station');
    const open = c.visible.filter((r) => !r.gone && r.verdict !== 'no');
    const been = new Set();
    let at = open.find((r) => !open.some((x) => rideAfter(c, x.programme.id) === r));
    while (at) { assert.ok(!been.has(at.programme.id)); been.add(at.programme.id); at = rideAfter(c, at.programme.id); }
    assert.equal(been.size, open.length);
  });
});

describe('before the code runs', () => {
  test('the app asks for every file it starts with, and each one exists', async () => {
    const page = read('app/index.html');
    const files = await modulesOf('js/app.js');
    assert.ok(files.length > 30);
    for (const f of files) { assert.ok(existsSync(new URL('../public/' + f, import.meta.url)), f); assert.ok(page.includes('"modulepreload" href="../' + f + '"'), f + ': run npm run build'); }
  });
  test('there is a bus on the screen from the start', () => assert.match(read('app/index.html'), /<div id="app">.*<main class="opening">/s));
  test('every question stop has a name, also where its word is hidden', () => assert.match(read('js/ui/ask.js'), /data-key="stop-\$\{s\}" aria-label=/));
});

test('a style that stands alone is never also the name of a variant on the same page', () => {
  const pages = { app: ['base', 'app', 'start', 'motion'], front: ['base', 'site', 'start', 'motion'] };
  const clashes = [];
  for (const [page, files] of Object.entries(pages)) {
    const css = files.map((f) => read(`css/${f}.css`)).join('\n');
    const alone = new Set([...css.matchAll(/(?:^|[},])\s*\.([a-z][\w-]*)(?=\s*[{,:])/gm)].map((m) => m[1]));
    for (const [, base, variant] of css.matchAll(/\.(tile|ride|door|btn)\.([a-z][\w-]*)/g)) if (variant !== base && alone.has(variant)) clashes.push(`${page}: .${variant} and .${base}.${variant}`);
  }
  assert.deepEqual([...new Set(clashes)], []);
});
