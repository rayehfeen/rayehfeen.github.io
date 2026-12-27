// The "just arrived" board and the three picks: what the student sees, in both languages.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { EMPTY_FILTERS } from '../public/js/core/browse.js';
import { stationResults } from '../public/js/ui/station.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/${f}.json`, import.meta.url), 'utf8'));
const { programmes } = read('programmes');
const today = new Date('2026-12-25T10:00:00Z');
const card = { major: 'law', level: 'bachelor', year: 4, finish: 2027, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: {} };
const ad = (i, over = {}) => ({ id: `a${i}`, kind: 'internship', title: `Legal Intern ${i}`, org: `Org ${i}`, place: 'Cairo, Egypt', country: 'EG', fields: ['business'], url: `https://x.org/${i}`, posted: '2026-12-24', src: 'un', seen: '2026-12-25', ...over });
const fresh = (items) => ({ updated: '2026-12-25', sources: [{ id: 'un', name: 'UN Careers', ok: true, last: '2026-12-25', count: items.length }], items });
const context = (over = {}, more = {}) => makeContext({ state: { lang: 'en', her: false, card, mine: {}, filters: { ...EMPTY_FILTERS }, ...over }, programmes, fresh: 'fresh' in more ? more.fresh : fresh(Array.from({ length: 20 }, (_, i) => ad(i))), route: { screen: 'arrivals', ...more.route }, ui: { arr: more.arr }, today });
const page = (...a) => String(screenOf(context(...a)));
const count = (s, re) => (s.match(re) ?? []).length;

describe('just arrived', () => {
  test('six at first, six more on request, never a wall', () => {
    assert.equal(count(page(), /<li class="arr /g), 6);
    assert.match(page(), /Show 6 more/);
    assert.equal(count(page({}, { arr: { shown: 18 } }), /<li class="arr /g), 18);
    assert.match(page({}, { arr: { shown: 18 } }), /Show 2 more/);
    assert.doesNotMatch(page({}, { arr: { shown: 24 } }), /Show \d+ more/);
  });
  test('says these were not checked, in both languages, and never that you can go', () => {
    assert.match(page(), /haven&#39;t checked these/i);
    assert.match(page({ lang: 'ar' }), /ما راجعناه/);
    assert.doesNotMatch(page(), /Hop on now|Good to go/);
  });
  test('opens the original in a new window, safely', () => assert.match(page(), /<a [^>]*href="https:\/\/x\.org\/\d+" target="_blank" rel="noopener noreferrer"/));
  test('gives the reason for each one', () => assert.match(page(), /Your field[\s\S]*In your country/));
  test('a company abroad comes with the visa question', () => {
    const s = page({}, { fresh: fresh([ad(1, { country: 'US', place: 'Austin, TX', src: 'greenhouse-x' })]) });
    assert.match(s, /visa/i);
  });
  test('titles cannot smuggle code in', () => assert.doesNotMatch(page({}, { fresh: fresh([ad(1, { title: '<img src=x onerror=alert(1)>', fields: [] })]) }), /<img src=x/));
  test('nothing for you today is said plainly, with a way on', () => {
    const s = page({}, { fresh: fresh([ad(1, { fields: ['engineering'] })]) });
    assert.match(s, /Nothing new for you today/);
    assert.match(s, /linkedin\.com/);
  });
  test('without the list the screen still draws', () => { assert.match(page({}, { fresh: null }), /linkedin\.com/); assert.doesNotMatch(page({}, { fresh: null }), /undefined|NaN/); });
  test('an old list says its day', () => assert.match(page({}, { fresh: { ...fresh([ad(1)]), updated: '2026-12-10' } }), /10 December/));
  test('where it comes from is listed by name', () => assert.match(page(), /UN Careers/));
  test('draws in Arabic for a woman without gaps', () => assert.doesNotMatch(page({ lang: 'ar', her: true }), /undefined|\[object|NaN/));
});

describe('saved ads', () => {
  const links = { a1: { title: 'Legal Intern 1', org: 'Org 1', url: 'https://x.org/1', closes: '2027-01-03' } };
  test('wait in applications, even with nothing else saved', () => {
    const s = String(screenOf(makeContext({ state: { lang: 'en', her: false, card, mine: {}, links }, programmes, route: { screen: 'trips' }, today })));
    assert.match(s, /Legal Intern 1/); assert.match(s, /3 January/);
  });
  test('the button on the board shows it is saved', () => assert.match(page({ links }), /data-do="link" data-id="a1"[^>]*aria-pressed="true"/));
});

describe('the station does not pile up', () => {
  const st = (over = {}) => context(over, { route: { screen: 'station' } });
  test('three picks, each with its reason', () => {
    const s = String(stationResults(st()));
    assert.equal(count(s, /class="pickcard /g), 3);
    for (const x of ['Your easiest win', 'The dream', 'Just in']) assert.ok(s.includes(x), x);
  });
  test('no picks while searching by words', () => assert.equal(count(String(stationResults(st({ filters: { ...EMPTY_FILTERS, text: 'geneva' } }))), /pickcard/g), 0));
  test('six cards for the whole page, the rest in rows, and nothing is lost', () => {
    const s = String(stationResults(st()));
    assert.ok(count(s, /<li class="ride /g) <= 6);
    const all = st().visible.filter((r) => !r.gone && r.verdict !== 'no');
    for (const r of all) assert.match(s, new RegExp(`(data-key="(ride|small)-${r.programme.id}"|pickcard[^>]*check/${r.programme.id}")`), r.programme.id);
  });
});
