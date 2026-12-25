// The conductor's roast: jokes from what the student did, never from who they are, and each with a way out.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { roast, HEATS } from '../public/js/core/roast.js';
import { judge } from '../public/js/core/check.js';
import { MAJORS } from '../public/js/core/majors.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const base = { major: 'cs', level: 'bachelor', year: 3, finish: 2028, nationality: 'EG', study: 'EG', age: 21, languages: ['ar', 'en'], gpa: { value: 3.1, scale: 4 }, papers: {} };
const all = { cv: true, transcript: true, letters: 3, passport: true, english: true, diploma: true, enrolment: true, photo: true };
const go = (over = {}) => {
  const { card = base, mine = {}, ...rest } = over;
  return roast({ card, mine, filters: { kinds: [] }, since: null, results: programmes.map((p) => judge(p, card, mine[p.id], TODAY)), today: TODAY, lang: 'ar', her: false, heat: 1, turn: 0, ...rest });
};
const ids = (r) => r.lines.map((l) => l.id);
const everyTurn = (over) => new Set(Array.from({ length: 8 }, (_, turn) => ids(go({ ...over, turn }))).flat());
const PEOPLE = [
  base, { ...base, papers: all }, { ...base, level: 'graduate', year: undefined, finish: undefined, graduated: '2026-07', papers: { cv: true } }, { major: 'law', level: 'phd', papers: {} },
  { ...base, year: 1, languages: ['ar'], gpa: undefined }, { ...base, finish: 2027, year: 4 }, { major: 'other', level: 'master', papers: all, languages: ['en', 'fr'] },
];
const soon = programmes.find((p) => p.deadline && (Date.parse(p.deadline) - TODAY) / 86400e3 < 15 && Date.parse(p.deadline) > TODAY);
const MINES = [{}, { [soon.id]: { saved: true } }, { icc: { saved: true, stage: 'rejected' }, [soon.id]: { saved: true, stage: 'accepted' } }, Object.fromEntries(programmes.slice(0, 7).map((p) => [p.id, { hidden: true }]))];

describe('what it says', () => {
  test('every line for everyone, in both languages, for a man and a woman, is whole', () => {
    for (const card of PEOPLE) for (const mine of MINES) for (const lang of ['ar', 'en']) for (const her of [false, true]) for (const heat of HEATS) for (const turn of [0, 1, 2]) {
      const r = go({ card, mine, lang, her, heat, turn, since: '2026-11-20' });
      for (const s of [r.open, r.close, ...r.lines.flatMap((l) => [l.text, l.tip])]) {
        assert.ok(typeof s === 'string' && s.length > 8 && !/undefined|null|NaN|\[object|[{}|$]/.test(s), s);
        if (lang === 'en') assert.ok(!/[\u0600-\u06ff]/.test(s), s);
        if (lang === 'ar' && her) assert.ok(!/(?<![\u0621-\u064A])[وف]?إنت(?![\u0621-\u064A])/.test(s), s);
      }
      assert.ok(r.lines.length >= 1 && r.lines.length <= 3);
      assert.equal(new Set(ids(r)).size, r.lines.length, 'no joke twice');
    }
  });
  test('speaks to a woman as a woman, and leaves everything else in the sentence alone', () => {
    const open = (major, her) => go({ card: { ...base, major }, her }).open;
    assert.equal(open('medicine', true), 'بتحفظي ٢٠٦ عضمة، وناسية تطلبي جواب توصية واحد.');
    assert.equal(open('tourism', true), 'بتسفّري الناس كلها، وإنتي لسه واقفة في الموقف.');
    assert.equal(open('education', true), 'بتصحّحي ٤٠ كراسة في ليلة، ومحدش صحّح الـCV بتاعك.');
    assert.equal(open('bioinformatics', true), open('bioinformatics', false));
  });
  test('every major has a joke of its own', () => {
    const said = [...MAJORS.keys()].map((major) => go({ card: { ...base, major }, lang: 'en' }).open);
    assert.equal(new Set(said).size, MAJORS.size);
  });
  test('three heats say three different things', () => assert.equal(new Set(HEATS.map((heat) => go({ heat }).lines[0].text)).size, 3));
  test('every joke ends in a way out inside the app', () => { for (const mine of MINES) for (const l of go({ mine }).lines) assert.match(l.to, /^#\/(station|arrivals|trips|card|ask|check)/); });
});

describe('what it is about', () => {
  test('the missing CV, passport and letters', () => { const s = everyTurn(); for (const k of ['cv', 'passport', 'letters']) assert.ok(s.has(k), k); });
  test('not about papers someone has', () => { const s = everyTurn({ card: { ...base, papers: all } }); for (const k of ['cv', 'passport', 'letters']) assert.ok(!s.has(k), k); });
  test('the nearest last day comes first, by its city', () => {
    const r = go({ mine: { [soon.id]: { saved: true } } });
    assert.equal(r.lines[0].id, 'deadline');
    assert.ok(r.lines[0].text.includes(soon.city.ar));
    assert.equal(r.lines[0].to, `#/check/${soon.id}`);
  });
  test('a rejection gets a hand, not a slap, in every heat', () => {
    const mine = { [soon.id]: { saved: true, stage: 'rejected' } };
    assert.equal(new Set(HEATS.map((heat) => go({ mine, heat }).lines.find((l) => l.id === 'rejected').text)).size, 1);
  });
  test('never about who they are: nationality, being a man or a woman, age or grades change nothing', () => {
    const results = programmes.map((p) => judge(p, base, {}, TODAY));
    const say = (card) => JSON.stringify(go({ card, results }));
    const as = say(base);
    for (const over of [{ nationality: 'SD' }, { study: 'DE' }, { age: 45 }, { gpa: { value: 1.2, scale: 4 } }]) assert.equal(say({ ...base, ...over }), as);
  });
  test('the same student gets something else next time', () => assert.notDeepEqual(ids(go({ turn: 1 })), ids(go({ turn: 0 }))));
});

describe('the screen', () => {
  const page = (over = {}, ui = {}) => String(screenOf(makeContext({ state: { lang: 'en', her: false, card: base, mine: {}, links: {}, ...over }, programmes, route: { screen: 'roast' }, ui, today: TODAY })));
  test('draws in both languages with the three heats and a way to share', () => {
    for (const lang of ['ar', 'en']) for (const her of [true, false]) {
      const s = page({ lang, her });
      assert.doesNotMatch(s, /undefined|\[object|NaN/);
      assert.equal((s.match(/data-do="heat"/g) ?? []).length, 3);
      assert.match(s, /data-do="roast-picture"/);
    }
  });
});
