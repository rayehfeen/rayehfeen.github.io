// Someone who skips the questions sees every ride. Nothing is suggested to them and nothing says they may apply, because nothing is known about them.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { stationResults } from '../public/js/ui/station.js';
import { needsAsking, draftFrom } from '../public/js/core/ask.js';
import { askView, freshUi } from '../public/js/ui/ask.js';
import { EMPTY } from '../public/js/ui/store.js';
import { KINDS } from '../public/js/core/lines.js';
import { expand } from '../public/js/core/family.js';

const read = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}.json`, import.meta.url)));
const today = new Date('2027-01-01T12:00:00+02:00');
const main = read('programmes').programmes;
const all = [...main, ...expand(main, read('families').families, today)];
const fresh = read('fresh');
const skipped = (lang = 'ar', more = {}) => ({ ...structuredClone(EMPTY), lang, skipped: true, ...more });
const see = (screen, { lang = 'ar', id, state = {}, ui = {} } = {}) => makeContext({ state: skipped(lang, state), programmes: all, fresh, route: { screen, id }, ui, today });

describe('skipping the questions', () => {
  test('the questions still come first for someone who did not skip', () => {
    for (const s of ['station', 'arrivals', 'times', 'trips']) assert.equal(needsAsking(s, { card: null }), true, s);
    for (const s of ['station', 'arrivals', 'times', 'trips', 'checked', 'line', 'compare']) assert.equal(needsAsking(s, { card: null, skipped: true }), false, s);
  });
  test('a screen about the student themselves still asks', () => { for (const s of ['card', 'map', 'with']) assert.equal(needsAsking(s, { card: null, skipped: true }), true, s); });
  test('the way past is on every question, in both languages', () => {
    for (const lang of ['ar', 'en']) for (const step of ['goal', 'money']) {
      const s = String(askView({ draft: { ...draftFrom({}), card: { level: 'bachelor' }, step }, lang, her: false, programmes: null, today, ui: freshUi() }));
      assert.match(s, /data-ask="skip-all"/, `${lang} ${step}`);
    }
  });
  for (const lang of ['ar', 'en']) {
    test(`every screen opens without a card (${lang})`, () => {
      for (const screen of ['station', 'arrivals', 'times', 'trips', 'checked']) assert.ok(String(screenOf(see(screen, { lang }))).length > 500, screen);
      assert.ok(String(screenOf(see('check', { lang, id: 'yale-bdsy' }))).includes('#/start'));
      assert.ok(String(screenOf(see('ask', { lang, id: 'yale-bdsy' }))).length > 500, 'ask');
      for (const l of see('station', { lang }).lines) assert.ok(String(screenOf(see('line', { lang, id: l.id }))).length > 500, l.id);
      const two = see('station').visible.slice(0, 2).map((r) => r.programme.id);
      assert.ok(String(screenOf(see('compare', { lang, state: { compare: two } }))).length > 500);
    });
    test(`no screen says undefined or null (${lang})`, () => { for (const screen of ['station', 'arrivals', 'times', 'trips']) assert.doesNotMatch(String(screenOf(see(screen, { lang }))).replace(/<[^>]*>/g, ' '), /undefined|null|NaN|\[object/, screen); });
  }
  test('the station shows all of them, the next to close first', () => {
    const c = see('station');
    const open = c.visible.filter((r) => !r.gone);
    const s = String(stationResults(c));
    for (const r of open) assert.ok(s.includes(`#/check/${r.programme.id}"`), r.programme.id);
    const first = open.filter((r) => r.programme.deadline && !r.notOpenYet).sort((a, b) => Date.parse(a.programme.deadline) - Date.parse(b.programme.deadline))[0];
    assert.equal(s.match(/#\/check\/([a-z0-9-]+)/)?.[1], first.programme.id);
  });
  test('nothing is picked for them, nothing says they fit, and the way back to the questions is there', () => {
    const s = String(screenOf(see('station')));
    assert.ok(!s.includes('pickcard'), 'no picks');
    assert.ok(!s.includes('class="stamp'));
    assert.ok(s.includes('href="#/start"'));
    for (const w of ['ready', 'papers', 'ask']) assert.ok(!s.includes(`data-part="${w}"`), w);
  });
  test('a ride asks them to answer, not who sent it', () => {
    const s = String(screenOf(see('check', { lang: 'en', id: 'yale-bdsy' })));
    assert.match(s, /Want to know if you can apply/);
    assert.doesNotMatch(s, /Did someone send you this/);
  });
  test('no screen tells them something suits them, or that nothing is missing', () => {
    const mine = { 'yale-bdsy': { saved: true, stage: 'papers' } };
    const words = (screen, more = {}) => String(screenOf(see(screen, { lang: 'en', ...more }))).replace(/<[^>]*>/g, ' ').replace(/&#39;/g, "'");
    assert.doesNotMatch(words('times'), /suits you/);
    assert.doesNotMatch(words('trips', { state: { mine } }), /Nothing urgent|good for now/);
    assert.match(words('trips', { state: { mine } }), /Answer a few questions/);
    assert.doesNotMatch(words('ask', { id: 'yale-bdsy' }), /not missing anything/);
    assert.doesNotMatch(words('compare', { state: { compare: ['yale-bdsy', 'harvard-college'] } }), /What's missing\s+Nothing/);
  });
  test('every line has a door, and a door leaves only its own rides', () => {
    const s = String(screenOf(see('station')));
    for (const k of KINDS) assert.ok(s.includes(`f-kinds-${k}"`), k);
    const c = see('station', { state: { filters: { kinds: ['bachelor'] } } });
    assert.ok([...String(stationResults(c)).matchAll(/#\/check\/([a-z0-9-]+)"/g)].every(([, id]) => all.find((p) => p.id === id).kind === 'bachelor'));
  });
  test('a card says who the ride is for, only when its page does', () => {
    const s = String(stationResults(see('station', { lang: 'en' })));
    assert.match(s, /class="why">For /);
  });
  test('all the new ads are there, and no button offers the ones that suit them', () => {
    const s = String(screenOf(see('arrivals')));
    assert.ok(!s.includes('data-do="arr-scope"'));
    assert.ok(s.includes('class="arr '));
  });
});
