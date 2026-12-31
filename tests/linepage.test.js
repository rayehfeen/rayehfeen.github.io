import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { expand } from '../public/js/core/family.js';
import { EMPTY_FILTERS } from '../public/js/core/browse.js';
import { mark, setStage, hide, toggleCompare } from '../public/js/core/mine.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/${f}.json`, import.meta.url), 'utf8'));
const today = new Date('2026-12-25T09:00:00+02:00');
const main = read('programmes').programmes;
// The line as it was on 25 December 2026. The real list changes every week, and these tests must not stop the robot when it does.
const rides = expand(main, JSON.parse(fs.readFileSync(new URL('./families-2026.json', import.meta.url), 'utf8')).families, today);
const programmes = [...main, ...rides];
const blank = { lang: 'en', her: false, card: null, mine: {}, reminded: [], filters: null, sort: 'fit', compare: [], look: null, lastVisit: null };
const engineer = { major: 'electrical-eng', level: 'bachelor', year: 5, finish: 2027, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: { cv: true } };
const first = { ...engineer, major: 'medicine', year: 1, finish: 2033 };
const context = (state, screen, id, ui, list = programmes) => makeContext({ state: { ...blank, ...state }, programmes: list, route: { screen, id }, ui, today });
const draw = (...a) => String(screenOf(context(...a)));
const clean = (s, where) => assert.ok(!/undefined|\[object|NaN|>null</.test(s), `${where}: ${s.match(/.{60}(undefined|\[object|NaN|>null<).{30}/s)?.[0]}`);
const stops = (s) => [...s.matchAll(/class="halt[ "][^>]*data-key="stop-(em-\d+)"/g)].map((m) => m[1]);
const LINE = '#/line/erasmus-mundus';

describe('the line on the station', () => {
  test('200 master\'s take one row, and a card with a few names for someone who came for a master\'s', () => {
    const row = draw({ card: engineer }, 'station');
    assert.ok(row.includes(LINE));
    assert.equal((row.match(/#\/check\/em-/g) ?? []).length, 0);
    const s = draw({ card: engineer, filters: { ...EMPTY_FILTERS, kinds: ['masters'] } }, 'station');
    assert.equal((s.match(/#\/check\/em-/g) ?? []).length, 3);
    assert.ok(!s.includes('#/check/erasmus-mundus'), 'the card stands in for the old entry');
  });
  test('the three named are the next to close in the student\'s own field, with a scholarship', () => {
    const c = context({ card: engineer, filters: { ...EMPTY_FILTERS, kinds: ['masters'] } }, 'station');
    const named = [...String(screenOf(c)).matchAll(/#\/check\/(em-\d+)/g)].map((m) => rides.find((p) => p.id === m[1]));
    assert.equal(named.length, 3);
    for (const p of named) { assert.ok(p.majors.includes('electrical-eng'), p.id); assert.ok(Date.parse(p.deadline) > today); assert.equal(p.pay, 'grant'); }
    assert.deepEqual(named.map((p) => p.deadline), named.map((p) => p.deadline).toSorted());
  });
  test('someone whose degree comes too late sees when to come back, not a line of closed doors', () => {
    const s = draw({ card: first }, 'station');
    assert.ok(!s.includes(LINE));
    assert.ok(s.slice(s.indexOf('data-key="fold-no"')).includes('#/check/erasmus-mundus'));
  });
  test('it follows what was chosen above the rides', () => {
    assert.ok(!draw({ card: engineer, filters: { ...EMPTY_FILTERS, kinds: ['volunteer'] } }, 'station').includes(LINE));
    const italy = draw({ card: engineer, filters: { ...EMPTY_FILTERS, countries: ['IT'] } }, 'station');
    assert.ok(italy.includes(LINE));
    assert.match(italy, /data-field="countries" data-value="IT"[^>]*aria-pressed="true"/);
  });
  test('a country that only one small partner is in does not crowd the list of places', () => {
    const s = draw({ card: engineer }, 'station');
    assert.ok(s.includes('data-field="countries" data-value="ES"'));
    assert.ok(!s.includes('data-field="countries" data-value="CV"'));
  });
  test('hidden, it is gone, and can be brought back', () => {
    const s = draw({ card: engineer, mine: { 'erasmus-mundus': { hidden: true } } }, 'station');
    assert.ok(!s.includes(LINE));
    assert.ok(s.includes('data-do="unhide" data-id="erasmus-mundus"'));
  });
  test('with no list at all the station is as it was', () => {
    const s = draw({ card: engineer }, 'station', undefined, undefined, main);
    assert.ok(!s.includes(LINE));
    assert.ok(s.includes('#/check/erasmus-mundus'));
  });
});

describe('the line\'s own page', () => {
  test('shows eight, and only those near the student\'s field', () => {
    const s = draw({ card: engineer }, 'line', 'erasmus-mundus');
    assert.equal(stops(s).length, 8);
    for (const id of stops(s)) assert.ok(rides.find((p) => p.id === id).majors.includes('electrical-eng'));
    assert.match(s, /data-do="line-more"/);
  });
  test('all of it is one press away, and what has closed is counted, not mixed in', () => {
    const s = draw({ card: engineer }, 'line', 'erasmus-mundus', { line: { all: true, country: '', text: '', shown: 500 } });
    const shut = rides.filter((p) => p.deadline && Date.parse(p.deadline) < today);
    assert.equal(stops(s).length, rides.length - shut.length);
    for (const p of shut) assert.ok(!stops(s).includes(p.id), p.id);
    assert.ok(shut.length > 3 && s.includes(`data-key="fold-shut"`));
  });
  test('a word or a country narrows it', () => {
    const s = draw({ card: engineer }, 'line', 'erasmus-mundus', { line: { all: true, country: 'JP', text: '', shown: 500 } });
    assert.ok(stops(s).length > 0 && stops(s).length < 6);
    for (const id of stops(s)) assert.ok(rides.find((p) => p.id === id).countries.includes('JP'));
    assert.match(draw({ card: engineer }, 'line', 'erasmus-mundus', { line: { all: true, country: '', text: 'zzzz', shown: 8 } }), /class="arr-none"/);
  });
  test('says where the list comes from', () => assert.match(draw({ card: engineer }, 'line', 'erasmus-mundus'), /href="https:\/\/www\.eacea\.ec\.europa\.eu\/scholarships\/erasmus-mundus-catalogue_en"/));
  test('an unknown line goes back to the station', () => assert.match(draw({ card: engineer }, 'line', 'mars'), /id="results"/));
});

describe('one master\'s at the checkpoint', () => {
  const dated = rides.find((p) => p.deadline && Date.parse(p.deadline) > today && p.pay === 'grant');
  test('shows the sentence its closing day came from', () => {
    const s = draw({ card: engineer }, 'check', dated.id);
    assert.ok(s.includes(dated.sources.dates.replaceAll('&', '&amp;')));
    assert.match(s, /<q lang="en">[^<]{8,}<\/q>/);
  });
  test('a word found only outside the student\'s major opens the whole line, not a dead end', () => {
    const at = (text, all = false) => draw({ card: engineer }, 'line', 'erasmus-mundus', { line: { all, country: '', text, shown: 8 } });
    const s = at('water');
    assert.deepEqual(stops(s), []);
    const there = stops(at('water', true)).length;
    assert.ok(there > 0);
    assert.match(s, new RegExp(`<button class="btn sign" data-do="line-scope" data-value="all"[^>]*>[^<]*${there}`));
    assert.ok(!at('zzzz').includes('data-key="line-rest"'), 'nothing anywhere: no button to nothing');
  });
  test('says its name in Arabic too, and never claims the page gives no hour', () => {
    const s = draw({ card: engineer, lang: 'ar' }, 'check', dated.id);
    assert.ok(s.includes(`>${dated.what.ar}<`));
    assert.ok(s.includes('اقرا الساعة على صفحتهم'));
    assert.ok(!s.includes('صفحتهم مش كاتبة الساعة'));
  });
  test('opens from a friend\'s link before any question is answered', () => clean(draw({}, 'check', dated.id), dated.id));
  test('saved, it stands with the student\'s own applications and rides; not saved, it does not', () => {
    const state = setStage({ ...blank, card: engineer }, dated.id, 'papers');
    assert.ok(draw(state, 'trips').includes(`#/check/${dated.id}`));
    assert.ok(!draw({ card: engineer }, 'trips').includes('#/check/em-'));
    const c = context(mark({ ...blank, card: engineer }, dated.id, { saved: true }), 'station');
    assert.equal(c.results.filter((r) => r.programme.of).length, 1);
  });
  test('hidden, it leaves the line', () => {
    const [id] = stops(draw({ card: engineer }, 'line', 'erasmus-mundus'));
    assert.ok(!stops(draw(hide({ ...blank, card: engineer }, id, true), 'line', 'erasmus-mundus')).includes(id));
  });
  test('can be put beside another ride', () => assert.ok(draw(toggleCompare(toggleCompare({ ...blank, card: engineer }, dated.id), 'kaust-ms'), 'compare').includes(dated.city.en)));
});

describe('every ride and the line draw for everyone', () => {
  const people = { nobody: null, engineer, newcomer: first, graduate: { major: 'other', level: 'graduate', papers: {} }, physicist: { major: 'physics', level: 'phd' } };
  for (const [who, card] of Object.entries(people)) for (const lang of ['ar', 'en']) test(`line drawn in ${lang} for ${who}`, () => {
    for (const her of [false, true]) {
      for (const screen of ['line', 'station']) if (card) clean(draw({ card, lang, her }, screen, 'erasmus-mundus'), `${screen} ${lang}`);
      if (!her) for (const p of rides) clean(draw({ card, lang }, 'check', p.id), `${p.id} ${lang}`);
    }
  });
});
