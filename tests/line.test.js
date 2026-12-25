import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { expand, suits, lineOf } from '../public/js/core/family.js';
import { judge } from '../public/js/core/check.js';
import { money } from '../public/js/core/money.js';
import { EMPTY_FILTERS, applyFilters, countsFor, cleanFilters, placeOf } from '../public/js/core/browse.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/${f}.json`, import.meta.url), 'utf8'));
const { programmes } = read('programmes');
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const base = { id: 'em-1', name: 'Erasmus Mundus Joint Master in Robots', title: 'Robots', ar: 'الروبوتات', short: 'ROBO', url: 'https://robo.eu/', majors: ['electrical-eng', 'cs'], countries: ['FR', 'IT'], year: 2026, months: 24, pay: 'grant' };
const RIDES = [
  { ...base, closes: '2027-02-10', quote: 'deadline: 10 february 2027', src: 'https://robo.eu/apply' },
  { ...base, id: 'em-2', short: 'SOON', closes: '2027-01-08', quote: 'by 8 january 2027', src: 'https://robo.eu/apply', countries: ['ES'] },
  { ...base, id: 'em-3', short: 'NODATE', year: 2023, pay: 'ask' },
  { ...base, id: 'em-4', short: 'PAST', closes: '2026-12-01', quote: 'december 1, 2026', src: 'https://robo.eu/apply' },
  { ...base, id: 'em-5', short: 'SELF', closes: '2027-01-02', quote: '2 january 2027', src: 'https://robo.eu/apply', pay: 'self', payQuote: 'self-funded students only', paySrc: 'https://robo.eu/fees' },
  { ...base, id: 'em-6', short: 'LAW', majors: ['law'], closes: '2027-01-05', quote: '5 january 2027', src: 'https://robo.eu/apply' },
  { ...base, id: 'em-7', short: 'LATER', opens: '2027-01-27' },
  { ...base, id: 'em-8', short: 'LEFT', left: '2026-12-20' },
];
const FAMILY = [{ id: 'erasmus-mundus', source: 'https://eu.example/list', updated: '2026-12-25', rides: RIDES }];
const rides = expand(programmes, FAMILY, TODAY);
const ride = (short) => rides.find((p) => p.city.en === short);
const final = { major: 'electrical-eng', level: 'bachelor', year: 5, finish: 2027, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: {} };
const first = { ...final, year: 1, finish: 2031 };
const all = { passport: true, transcript: true, cv: true, english: true, enrolment: true, diploma: true, letters: 2 };
const letter = { papers: { motivation: true } };
const at = (card, mine = {}, today = TODAY) => rides.map((p) => judge(p, card, mine[p.id], today));
const names = (list) => list.map((r) => r.programme.city.en);

describe('a master\'s on the line', () => {
  test('stands on its own, with its own page and its own day', () => {
    const p = ride('ROBO');
    assert.deepEqual([p.of, p.kind, p.apply, p.what.ar, p.what.en, placeOf(p)], ['erasmus-mundus', 'masters', 'https://robo.eu/', 'الروبوتات', 'Robots', 'europe']);
    assert.match(p.deadline, /^2027-02-10T23:59:00\+01:00$/);
    assert.equal(p.sources[p.deadlineFrom.src], 'https://robo.eu/apply');
    assert.ok(p.noHour);
  });
  test('is a question until the student has read its page, whatever their card says', () => {
    const r = judge(ride('ROBO'), { ...final, papers: all }, letter, TODAY);
    assert.equal(r.verdict, 'ask');
    assert.equal(judge(ride('ROBO'), { ...final, papers: all }, { ...letter, confirmed: { course: true } }, TODAY).verdict, 'on');
    assert.equal(judge(ride('ROBO'), final, { confirmed: { course: true } }, TODAY).verdict, 'papers', 'a bare card is missing the usual papers');
    assert.equal(judge(ride('ROBO'), final, { confirmed: { course: false } }, TODAY).verdict, 'no');
  });
  test('whether scholarships are left is a question of its own when the EU chose it long ago', () => {
    assert.equal(judge(ride('NODATE'), { ...final, papers: all }, { confirmed: { course: true } }, TODAY).verdict, 'ask');
    assert.equal(judge(ride('NODATE'), { ...final, papers: all }, { ...letter, confirmed: { course: true, seats: true } }, TODAY).verdict, 'on');
    assert.equal(ride('ROBO').rules.some((r) => r.id === 'seats'), false);
  });
  test('money says only what we know', () => {
    assert.deepEqual(['ROBO', 'NODATE', 'SELF'].map((s) => money(ride(s))), ['full', 'ask', 'none']);
    assert.equal(ride('SELF').fare.fees.quote, 'self-funded students only');
  });
  test('a first-year is told when to come back', () => {
    const r = judge(ride('ROBO'), first, {}, TODAY);
    assert.equal(r.verdict, 'no');
    assert.match(r.rules.find((x) => x.state === 'unmet').back.at, /^2031/);
  });
  test('one with no known day never says it is open all year, and turns to the next autumn once winter is over', () => {
    const p = ride('NODATE');
    assert.ok(p.window.ar && p.window.en && p.calls);
    assert.deepEqual([judge(p, final, {}, TODAY).gone, judge(p, final, {}, TODAY).unsure], [false, true]);
    const [later] = expand(programmes, [{ ...FAMILY[0], rides: [RIDES[2]] }], new Date('2027-06-01T00:00:00Z'));
    const r = judge(later, { ...final, level: 'graduate' }, {}, new Date('2027-06-01T00:00:00Z'));
    assert.deepEqual([r.gone, r.notOpenYet, r.opens], [false, true, '2027-10-01']);
    assert.equal(later.rules.find((x) => x.kind === 'degree').by, '2028-08-31');
  });
  test('one that opens later says so', () => assert.equal(judge(ride('LATER'), final, {}, TODAY).opens, '2027-01-27'));
  test('one that left the EU list is shut', () => assert.equal(judge(ride('LEFT'), final, {}, TODAY).gone, true));
});

describe('the line', () => {
  test('puts the student\'s own field first, nearest day first, unpaid last', () => {
    const line = lineOf(at(final), { ...EMPTY_FILTERS }, final);
    assert.deepEqual(names(line.fit), ['SOON', 'ROBO', 'LATER', 'NODATE', 'SELF']);
    assert.deepEqual(names(line.rest), ['LAW']);
    assert.deepEqual(names(line.shut), ['PAST', 'LEFT']);
    assert.equal(line.known, true);
  });
  test('without a major it guesses nothing', () => {
    for (const major of [undefined, 'other']) {
      const card = { ...final, major };
      const line = lineOf(at(card), EMPTY_FILTERS, card);
      assert.equal(line.known, false);
      assert.equal(line.fit.length, 6);
      assert.equal(suits(ride('LAW'), card), 1);
    }
  });
  test('someone whose degree comes too late has nobody on the line', () => {
    const line = lineOf(at(first), EMPTY_FILTERS, first);
    assert.deepEqual([line.fit.length, line.rest.length], [0, 6]);
  });
  test('follows the same choices as the station', () => {
    assert.deepEqual(names(lineOf(at(final), { ...EMPTY_FILTERS, countries: ['ES'] }, final).fit), ['SOON']);
    assert.deepEqual(names(lineOf(at(final), { ...EMPTY_FILTERS, countries: ['IT'], money: 'full' }, final).fit), ['ROBO', 'LATER']);
    assert.deepEqual(names(lineOf(at(final), { ...EMPTY_FILTERS, kinds: ['phd'] }, final).fit), []);
    assert.deepEqual(names(lineOf(at(final), { ...EMPTY_FILTERS, text: 'روبوتات soon' }, final).fit), ['SOON']);
    assert.deepEqual(names(lineOf(at(final), { ...EMPTY_FILTERS, text: 'اسبانيا' }, final).fit), ['SOON'], 'a country name finds what passes through it');
  });
  test('a country chosen from the line is a real choice', () => {
    assert.equal(countsFor(at(final), EMPTY_FILTERS, 'countries').get('IT'), 7);
    assert.deepEqual(cleanFilters({ countries: ['IT', 'ZZ'] }, rides).countries, ['IT']);
    assert.equal(applyFilters(at(final), { ...EMPTY_FILTERS, countries: ['europe'] }).length, rides.length);
  });
});

describe('when the list is broken the station still opens', () => {
  for (const [why, families] of Object.entries({ 'no file': undefined, 'not a list': { a: 1 }, 'an unknown family': [{ id: 'mars', rides: RIDES }], 'no rides': [{ id: 'erasmus-mundus' }] })) {
    test(why, () => assert.deepEqual(expand(programmes, families, TODAY), []));
  }
  test('half a ride is left out, the others stay', () => {
    assert.equal(expand(programmes, [{ ...FAMILY[0], rides: [null, { id: 'em-9' }, { ...base, url: 'javascript:alert(1)' }, RIDES[0]] }], TODAY).length, 1);
  });
});

test('every real master\'s can be judged, and says who pays, for every kind of student', () => {
  const real = expand(programmes, read('families').families, TODAY);
  assert.ok(real.length >= 100);
  for (const p of real) for (const card of [final, first, { level: 'phd' }, {}]) {
    const r = judge(p, card, {}, TODAY);
    assert.ok(['ask', 'no'].includes(r.verdict), `${p.id} ${r.verdict}`);
    assert.ok(['full', 'part', 'ask', 'none'].includes(money(p)));
  }
});
