// A complete list must not feel like one. What a student meets when the station opens, counted.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { arrivals, picks, fitOf } from '../public/js/core/steer.js';
import { EMPTY_FILTERS } from '../public/js/core/browse.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { expand } from '../public/js/core/family.js';
import { SHOWN, ROW, BATCH } from '../public/js/ui/station.js';
import { words } from '../public/js/ui/words.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const main = read('programmes.json').programmes;
const fresh = read('fresh.json');
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const programmes = [...main, ...expand(main, read('families.json').families)];
const eg = { nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: { cv: true } };
const PEOPLE = {
  pharmacist: { ...eg, major: 'pharmacy', level: 'bachelor', year: 3, finish: 2029, age: 21 },
  coder: { ...eg, major: 'cs', level: 'bachelor', year: 4, finish: 2027, age: 22, gpa: { value: 3.5, scale: 4 }, papers: { cv: true, transcript: true, letters: 1 } },
  lawyer: { ...eg, major: 'law', level: 'graduate', graduated: '2026-07', age: 23 },
  first: { ...eg, major: 'electrical-eng', level: 'bachelor', year: 1, finish: 2031, age: 18, papers: {} },
  master: { ...eg, major: 'biology', level: 'master', finish: 2027, age: 25 },
  abroad: { ...eg, nationality: 'SD', study: 'SD', major: 'agriculture', level: 'graduate', graduated: '2025-07', age: 24, papers: {} },
};
const page = (card, over = {}) => String(screenOf(makeContext({ state: { lang: 'ar', her: false, card, mine: {}, filters: null, ...over }, programmes, fresh, route: { screen: 'station' }, ui: {}, today: TODAY })));
/** What is on the page before anything is opened: everything inside a closed <details> is left out, its title is not. */
function closed(html) {
  let out = '';
  let depth = 0;
  for (const part of html.split(/(<details\b[^>]*>|<\/details>|<summary\b[^>]*>|<\/summary>)/)) {
    if (/^<details\b/.test(part)) { depth += 1; continue; }
    if (part === '</details>') { depth -= 1; continue; }
    if (/^<summary\b/.test(part)) { if (depth === 1) out += '<summary>'; depth -= 1; continue; }
    if (part === '</summary>') { depth += 1; continue; }
    if (!depth) out += part;
  }
  return out.slice(out.indexOf('<main'));
}
const count = (s, re) => (s.match(re) ?? []).length;

describe('the station when it opens', () => {
  for (const [name, card] of Object.entries(PEOPLE)) {
    test(`${name}: one row of cards for each part, and no more than 70 things to press`, () => {
      const seen = closed(page(card));
      const press = count(seen, /<(?:a|button|summary|input|select)\b/g);
      assert.ok(press <= 70, `${press} to press`);
      const cards = count(seen, /class="ride /g);
      const parts = count(seen, /class="bay"/g);
      assert.ok(cards <= SHOWN + ROW * (parts - 1) && cards > 0, `${cards} cards in ${parts} parts`);
    });
  }
  test('every ride is a full card with a big picture, also the ones behind a button', () => {
    for (const card of Object.values(PEOPLE)) {
      const s = page(card);
      assert.ok(!/class="small"/.test(s));
      assert.ok(count(s, /class="ride /g) > 100);
    }
  });
  test('the button brings a dozen more at a time, not two hundred', () => {
    const s = page(PEOPLE.coder);
    for (const list of s.split('<ul class="rides">').slice(1)) assert.ok(count(list.slice(0, list.indexOf('</ul>\n') < 0 ? undefined : list.indexOf('</ul>\n')).split('<details')[0], /class="ride /g) <= BATCH);
  });
  test('a ride picked at the top is not laid out again right under it', () => {
    for (const card of Object.values(PEOPLE)) {
      const seen = closed(page(card));
      const top = [...seen.matchAll(/class="pickcard [^>]*href="#\/check\/([^"]+)"/g)].map((m) => m[1]);
      for (const id of top) assert.ok(!seen.includes(`data-key="ride-${id}"`), id);
    }
  });
  test('twelve is one "فرصة", ten are many "فرص"', () => {
    const { ready } = words('ar', false);
    assert.deepEqual([1, 2, 10, 12].map(ready), ['فرصة واحدة جاهزة', 'فرصتين جاهزين', '١٠ فرص جاهزة', '١٢ فرصة جاهزة']);
  });
  test('the rest is one press away, and nothing is lost', () => {
    const whole = page(PEOPLE.pharmacist);
    const ctx = makeContext({ state: { lang: 'ar', her: false, card: PEOPLE.pharmacist, mine: {}, filters: null }, programmes, fresh, route: { screen: 'station' }, ui: {}, today: TODAY });
    for (const r of ctx.visible) assert.ok(whole.includes(`#/check/${r.programme.id}"`), r.programme.id);
  });
  test('every line has a door with its number, and pressing it shows that line', () => {
    const seen = closed(page(PEOPLE.pharmacist));
    for (const k of ['internship', 'research', 'exchange', 'course', 'contest', 'masters', 'fellowship', 'volunteer']) assert.match(seen, new RegExp(`data-do="filter" data-field="kinds" data-value="${k}"`), k);
  });
  test('a student who picked one line meets only that line', () => {
    const seen = page(PEOPLE.coder, { filters: { ...EMPTY_FILTERS, kinds: ['research'] } });
    const ids = [...seen.matchAll(/class="ride [^>]*data-key="at-([^"]+)"/g)].map((m) => m[1]);
    assert.ok(ids.length > 0);
    for (const id of ids) assert.equal(programmes.find((p) => p.id === id).kind, 'research', id);
  });
});

describe('the three to start with', () => {
  test('they come from different lines when the student asked for all of them', () => {
    for (const card of [PEOPLE.pharmacist, PEOPLE.coder]) {
      const c = makeContext({ state: { lang: 'ar', her: false, card, mine: {}, filters: null }, programmes, fresh, route: { screen: 'station' }, ui: {}, today: TODAY });
      const live = c.visible.filter((r) => !r.gone && r.verdict !== 'no');
      const got = picks(live, []).map((x) => x.result.programme.kind);
      assert.equal(new Set(got).size, got.length, got.join());
    }
  });
});

describe('an ad is for you only when it touches you', () => {
  const see = (card) => arrivals(fresh.items, { card, filters: EMPTY_FILTERS, today: TODAY });
  test('a pharmacist first meets health, life science, or something open to every major', () => {
    const five = see(PEOPLE.pharmacist).slice(0, 5);
    assert.ok(five.length > 0);
    for (const { item, fits } of five) assert.ok(item.fields.some((x) => ['health', 'science'].includes(x)) || fits.why.includes('every'), `${item.title} [${item.fields}]`);
  });
  test('an ad that names another field is never "for you"', () => {
    for (const card of Object.values(PEOPLE)) for (const { item, fits } of see(card)) assert.ok(['field', 'branch', 'every'].some((w) => fits.why.includes(w)), item.title);
    const ad = { id: 'x', title: 'Fellowship for Investigative Journalism 2027', org: 'X', kind: 'scholarship', fields: ['humanities'], src: 'n', news: true, seen: '2026-12-24' };
    assert.equal(fitOf(ad, { card: PEOPLE.pharmacist, filters: EMPTY_FILTERS, today: TODAY }), null);
    const wide = { ...ad, title: 'Young Leaders Fellowship 2027', fields: [] };
    assert.ok(fitOf(wide, { card: PEOPLE.pharmacist, filters: EMPTY_FILTERS, today: TODAY }).why.includes('every'));
    const job = { ...ad, title: 'Intern, Global Projects', kind: 'internship', fields: [], news: undefined };
    assert.equal(fitOf(job, { card: PEOPLE.pharmacist, filters: EMPTY_FILTERS, today: TODAY }), null, 'an internship that names no field is not a match, only a maybe: it waits under "all"');
  });
});
