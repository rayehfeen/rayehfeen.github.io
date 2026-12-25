// What brings people back: the years ahead, and going with a friend.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { yearMap } from '../public/js/core/yearmap.js';
import { friendCode, readFriend, both, afterQuestions } from '../public/js/core/friend.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { shown } from '../public/js/core/browse.js';

const list = shown(JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8')).programmes);
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const first = { major: 'physics', level: 'bachelor', year: 1, finish: 2030, age: 18, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: {} };
const done = { ...first, level: 'graduate', year: undefined, finish: undefined, graduated: '2026-07', age: 22 };
const opensAt = (map, id) => map.find((s) => s.opens.includes(id));

describe('the years ahead', () => {
  const map = yearMap(first, list, TODAY);
  test('one stop for each study year that opens something, then the one after graduating', () => {
    assert.deepEqual(map.map((s) => s.stage), [1, 2, 3, 4, 'after']);
    assert.deepEqual(map.map((s) => s.from), [2026, 2027, 2028, 2029, 2030]);
  });
  test('a summer that wants three finished years opens in the third year, not before', () => assert.equal(opensAt(map, 'cern-summer').stage, 3));
  test('a master\'s opens near graduation, never in the first two years', () => {
    // ENS takes students into the third year of a first degree, so it is asked for in the second.
    for (const p of list.filter((x) => x.kind === 'masters' && x.id !== 'ens-psl')) { const s = opensAt(map, p.id); if (s) assert.ok(s.stage === 'after' || s.stage >= 3, `${p.id} ${s.stage}`); }
  });
  test('every ride is at one stop only, the first that takes them', () => { const ids = map.flatMap((s) => s.opens); assert.equal(new Set(ids).size, ids.length); });
  test('what to prepare is what most of the next doors ask for, and nothing already in the bag', () => {
    for (const s of map) { assert.ok(s.prepare.length <= 3); for (const x of s.prepare) assert.ok(x.for > 0); }
    const ready = yearMap({ ...first, papers: { cv: true, transcript: true } }, list, TODAY);
    for (const s of ready) assert.ok(!s.prepare.some((x) => ['cv', 'transcript'].includes(x.paper.id)));
  });
  test('a graduate sees no empty years', () => {
    const m = yearMap(done, list, TODAY);
    assert.ok(m.length >= 1 && m[0].stage === 'now');
    for (const s of m) assert.ok(s.opens.length, String(s.stage));
  });
  test('without the graduation year the map stops where the answers stop', () => {
    const m = yearMap({ ...first, finish: undefined }, list, TODAY);
    assert.equal(m.unknown, 'finish');
    assert.ok(m.every((s) => s.stage !== 'after'));
  });
  test('someone finishing this year', () => {
    const m = yearMap({ ...first, year: 4, finish: 2027, age: 22 }, list, TODAY);
    assert.deepEqual(m.map((s) => s.stage), [4, 'after']);
  });
  test('no card, no map', () => assert.deepEqual([...yearMap(null, list, TODAY)], []));
});

describe('with a friend', () => {
  const full = { ...first, year: 3, gpa: { value: 3.2, scale: 4 }, papers: { cv: true, passport: true, letters: 2 }, freeFrom: '2027-06-01' };
  test('the link holds the major, the year and the languages, and nothing else', () => {
    const code = friendCode(full);
    assert.deepEqual(readFriend(code), { major: 'physics', level: 'bachelor', year: 3, languages: ['ar', 'en'] });
    assert.ok(!/3\.2|passport|EG|18|2027|2030/.test(code), code);
    assert.equal(encodeURIComponent(code), code, 'safe to paste anywhere');
  });
  test('every kind of student comes back the same', () => {
    for (const c of [{ major: 'law', level: 'graduate', languages: ['ar', 'fr'] }, { major: 'computer-eng', level: 'master', languages: [] }, { major: 'other', level: 'bachelor', year: 7, languages: ['ar', 'en', 'fr', 'de'] }]) assert.deepEqual(readFriend(friendCode(c)), c);
  });
  test('a broken or invented link gives nothing', () => {
    for (const x of ['', null, undefined, 'x', 'physics.b9.ar', 'nope.b3.ar', 'physics.b3.zz', '<script>.b3.ar', 'physics.b3.ar.more', 'physics.b.ar', `${'a'.repeat(5000)}.b3.ar`]) assert.equal(readFriend(x), null, String(x).slice(0, 30));
  });
  test('no major, no link', () => assert.equal(friendCode({ level: 'bachelor', year: 1, languages: [] }), null));
  test('both means both: nothing that turns either of them away', () => {
    const friend = { major: 'pharmacy', level: 'bachelor', year: 3, languages: ['ar', 'en'] };
    const out = both(list, full, friend, TODAY);
    assert.ok(out.length > 0);
    for (const r of out) { assert.notEqual(r.mine.verdict, 'no'); assert.notEqual(r.theirs.verdict, 'no'); assert.ok(!r.mine.gone); }
    assert.ok(!out.some((r) => r.mine.programme.id === 'cern-openlab'), 'a computing summer does not take a pharmacist');
  });
});

describe('on screen', () => {
  const at = (screen, id, card = first, lang = 'ar') => String(screenOf(makeContext({ state: { lang, her: false, card, mine: {}, filters: null }, programmes: list, route: { screen, id }, ui: {}, today: TODAY })));
  const clean = (s) => assert.ok(!/undefined|\[object|NaN|>null</.test(s), s.match(/.{60}(undefined|\[object|NaN|>null<).{30}/s)?.[0]);
  test('the map, in both languages', () => { for (const lang of ['ar', 'en']) for (const c of [first, done, { ...first, finish: undefined }]) { const s = at('map', undefined, c, lang); clean(s); assert.match(s, /class="stopyear/); } });
  test('the friend page: with a link, without one, and with a broken one', () => {
    for (const lang of ['ar', 'en']) for (const id of [friendCode({ ...first, major: 'pharmacy', year: 3 }), undefined, 'broken']) clean(at('with', id, { ...first, year: 3 }, lang));
    assert.match(at('with', 'pharmacy.b3.ar-en', { ...first, year: 3 }), /#\/check\//);
    assert.match(at('with', undefined), /data-do="friend-send"/);
  });
  test('the station leads to both', () => { const s = at('station'); assert.ok(s.includes('href="#/map"') && s.includes('href="#/with"')); });
  test('a ride can be made into a picture', () => assert.match(at('check', 'cern-summer', { ...first, year: 3 }), /data-do="story"/));
});

describe('a newcomer who opened someone\'s link', () => {
  test('answers the questions on that same address, and stays there', () => {
    assert.equal(afterQuestions('#/with/physics.b3.ar-en', ''), '#/with/physics.b3.ar-en');
    assert.equal(afterQuestions('#/check/hansen', ''), '#/check/hansen');
    assert.equal(afterQuestions('#/line/erasmus-mundus', ''), '#/line/erasmus-mundus');
    assert.equal(afterQuestions('#/cafe', ''), '#/cafe');
    assert.equal(afterQuestions('#/cafe/abc', ''), '#/cafe/abc');
  });
  test('the address in front of them wins over one from earlier', () => assert.equal(afterQuestions('#/with/physics.b3.ar-en', '#/check/hansen'), '#/with/physics.b3.ar-en'));
  test('someone sent from a ride to the questions gets that ride back', () => assert.equal(afterQuestions('#/start', '#/check/hansen'), '#/check/hansen'));
  test('everyone else goes to the station', () => { for (const h of ['', '#/', '#/start', '#/card', '#/with', '#/station']) assert.equal(afterQuestions(h, ''), '#/station'); });
});
