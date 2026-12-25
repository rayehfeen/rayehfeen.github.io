import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { judge } from '../public/js/core/check.js';
import { EMPTY_FILTERS, applyFilters, countsFor, cleanFilters, whichToDrop, sortBy, sections, possible, placeOf, regionOf, REGIONS, isFiltered } from '../public/js/core/browse.js';
import { bag } from '../public/js/core/bag.js';
import { cardFrom, cleanSaved } from '../public/js/core/mine.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const t = (ar, en = ar) => ({ ar, en });
const fare = (who) => Object.fromEntries(['housing', 'travel', 'living'].map((k) => [k, { who, text: t(k) }]));
const result = (id, { programme = {}, ...over } = {}) => ({ programme: { id, kind: 'internship', country: 'DE', city: t('برلين', 'Berlin'), what: t('تدريب', 'Internship'), name: t('اسم', 'Name'), host: 'Host', fare: fare('them'), deadline: '2027-03-01T00:00:00Z', ...programme }, verdict: 'on', gone: false, papers: [], missing: [], rules: [], ...over });
const LIST = [
  result('a'), result('b', { programme: { kind: 'masters', country: 'SE', fare: { ...fare('you'), fees: { who: 'you', text: t('fees') } }, deadline: '2027-01-10T00:00:00Z' }, verdict: 'papers' }),
  result('c', { programme: { kind: 'phd', country: null, fare: fare('unknown'), deadline: null }, verdict: 'ask' }), result('d', { programme: { kind: 'masters', country: 'JP', fare: { ...fare('them'), fees: { who: 'them', text: t('fees') } }, city: t('طوكيو', 'Tokyo') }, verdict: 'no' }),
  result('e', { programme: { country: 'SA' }, gone: true }),
];
const ids = (rs) => rs.map((r) => r.programme.id).join('');
const f = (over) => ({ ...EMPTY_FILTERS, ...over });

describe('filters', () => {
  test('nothing chosen shows everything', () => assert.equal(ids(applyFilters(LIST, EMPTY_FILTERS)), 'abcde'));
  test('kind, money and verdict each narrow the list', () => {
    assert.equal(ids(applyFilters(LIST, f({ kinds: ['masters'] }))), 'bd');
    assert.equal(ids(applyFilters(LIST, f({ money: 'full' }))), 'ade');
    assert.equal(ids(applyFilters(LIST, f({ verdicts: ['on', 'papers'] }))), 'abe');
  });
  test('a page that does not say who pays never passes as paid', () => {
    assert.ok(!ids(applyFilters(LIST, f({ money: 'some' }))).includes('c'));
  });
  test('a region covers its countries; a country stands on its own; both together add up', () => {
    assert.equal(ids(applyFilters(LIST, f({ regions: ['europe'] }))), 'abc');
    assert.equal(ids(applyFilters(LIST, f({ countries: ['JP'] }))), 'd');
    assert.equal(ids(applyFilters(LIST, f({ regions: ['arab'], countries: ['JP'] }))), 'cde');
  });
  test('places all over the world pass any region, but not a single country', () => {
    assert.ok(ids(applyFilters(LIST, f({ regions: ['asia'] }))).includes('c'));
    assert.ok(!ids(applyFilters(LIST, f({ countries: ['DE'] }))).includes('c'));
    assert.equal(ids(applyFilters(LIST, f({ countries: ['world'] }))), 'c');
  });
  test('search finds a city in either language, whatever the letter form', () => {
    assert.equal(ids(applyFilters(LIST, f({ text: 'TOKYO' }))), 'd');
    assert.equal(ids(applyFilters(LIST, f({ text: 'طوكيو' }))), 'd');
    assert.equal(ids(applyFilters([result('x', { programme: { city: t('أوكيناوا', 'Okinawa') } })], f({ text: 'اوكيناوا' }))), 'x');
  });
  test('search finds a country by its name', () => assert.equal(ids(applyFilters(LIST, f({ text: 'السويد' }))), 'b'));
  test('counts say what each choice would give with the other choices kept', () => {
    const kinds = countsFor(LIST, f({ money: 'full', kinds: ['phd'] }), 'kinds');
    assert.deepEqual([kinds.get('internship'), kinds.get('masters'), kinds.get('phd') ?? 0], [2, 1, 0]);
    assert.equal(countsFor(LIST, EMPTY_FILTERS, 'countries').get('world'), 1);
    assert.equal(countsFor(LIST, EMPTY_FILTERS, 'money').get('full'), 3);
  });
  test('an empty list names the choice that hides the most', () => {
    const x = f({ kinds: ['phd'], money: 'full' });
    assert.equal(applyFilters(LIST, x).length, 0);
    assert.deepEqual(whichToDrop(LIST, x), { field: 'kinds', count: 3 });
    assert.equal(whichToDrop(LIST, EMPTY_FILTERS), null);
    assert.deepEqual(whichToDrop(LIST, f({ countries: ['FR'] })), { field: 'places', count: 5 });
  });
  test('saved filters for things that are gone, or nonsense, are dropped', () => {
    const x = cleanFilters({ kinds: ['masters', 'cooking'], countries: ['ZZ', 'JP'], regions: ['mars'], money: 'free', verdicts: 7, text: 5 }, programmes);
    assert.deepEqual(x, f({ kinds: ['masters'], countries: ['JP'] }));
    assert.deepEqual(cleanFilters(null, programmes), EMPTY_FILTERS);
    assert.ok(!isFiltered(cleanFilters({ countries: ['ZZ'] }, programmes)));
  });
  test('every programme belongs to a place the filter knows', () => {
    for (const p of programmes) assert.ok(['world', 'home'].includes(placeOf(p)) || REGIONS.includes(regionOf(placeOf(p)) ?? placeOf(p)), p.id);
  });
});

describe('order', () => {
  test('by deadline: soonest first, no date last', () => assert.equal(ids(sortBy(LIST, 'deadline')), 'badec'));
  test('by money: fully paid first, unknown before nothing paid', () => assert.equal(ids(sortBy(LIST, 'money')).slice(-2), 'cb'));
  test('by fit: ready first, not possible last', () => assert.equal(ids(sortBy(LIST.slice(0, 4), 'fit')), 'abcd'));
  test('sections split by verdict and leave out the empty ones', () => {
    assert.deepEqual(sections(LIST).map((s) => [s.key, ids(s.results)]), [['on', 'a'], ['papers', 'b'], ['ask', 'c'], ['no', 'd'], ['gone', 'e']]);
    assert.deepEqual(sections([LIST[0]]).map((s) => s.key), ['on']);
  });
});

describe('what is still possible', () => {
  const count = (card) => possible(programmes, card, TODAY).length;
  test('each answer can only narrow it, never widen it', () => {
    const steps = [{}, { level: 'bachelor' }, { major: 'cs' }, { year: 4 }, { finish: 2027 }, { nationality: 'EG', study: 'EG' }, { gpa: { value: 3.2, scale: 4 } }, { languages: ['ar', 'en'] }, { age: 22 }];
    let card = {};
    let before = count(card);
    for (const s of steps) { card = { ...card, ...s }; const now = count(card); assert.ok(now <= before, JSON.stringify(s)); before = now; }
    assert.ok(before >= 8);
  });
  test('a card saved before these questions existed still judges: unknown is asked, not decided', () => {
    const old = { major: 'cs', level: 'bachelor', year: 5, gpa: { value: 3.6, scale: 4 }, nationality: 'EG', study: 'EG', age: 22, languages: ['ar', 'en'], papers: { cv: true, letters: 1 } };
    const r = judge(programmes.find((p) => p.id === 'kaust-ms'), old, {}, TODAY);
    assert.equal(r.verdict, 'ask');
    assert.equal(r.rules.find((x) => x.rule.kind === 'degree').state, 'card');
  });
  test('skipped grade, country and year never become a yes or a no', () => {
    for (const p of programmes) {
      const r = judge(p, { major: 'cs', level: 'bachelor' }, {}, TODAY);
      for (const x of r.rules) if (['gpa', 'country', 'year', 'yearsDone', 'degree', 'age', 'language', 'work'].includes(x.rule.kind) && !(x.rule.kind === 'degree' && x.rule.need === 'master')) assert.equal(x.state, 'card', `${p.id} ${x.rule.kind}`);
    }
  });
});

describe('the paper bag', () => {
  const paper = (id, state, n) => ({ id, n, state, key: id === 'letter' ? `letter${n}` : id });
  const rs = [
    { ...result('a'), verdict: 'papers', papers: [paper('cv', 'have'), paper('passport', 'missing')] },
    { ...result('b'), verdict: 'papers', papers: [paper('cv', 'have'), paper('passport', 'missing'), paper('letter', 'missing', 1)] },
    { ...result('c'), verdict: 'ask', papers: [paper('letter', 'missing', 1), paper('english', 'optional')] },
  ];
  test('one line per paper, with who still needs it', () => {
    const b = bag(rs);
    assert.deepEqual(b.map((x) => x.key), ['passport', 'letter1', 'cv']);
    assert.deepEqual(b[0].needs, ['a', 'b']);
    assert.deepEqual(b[2].done, ['a', 'b']);
  });
  test('it knows which paper is the last thing in the way', () => {
    assert.deepEqual(bag(rs)[0].opens, ['a']);
    assert.deepEqual(bag(rs)[1].opens, []);
  });
  test('papers nobody is waiting for are left out', () => assert.ok(!bag(rs).some((x) => x.key === 'english')));
});

describe('the new answers on the card', () => {
  test('the form keeps a graduation year, work experience and a finished master\'s', () => {
    const { card, errors } = cardFrom({ level: 'bachelor', year: '4', finish: '2027', workYears: '1.5' });
    assert.deepEqual([card.finish, card.workYears, errors.length], [2027, 1.5, 0]);
    assert.equal(cardFrom({ level: 'mastered', graduated: '2026-07', finish: '2027' }).card.finish, undefined);
    assert.equal(cardFrom({ level: 'mastered', graduated: '2026-07' }).card.graduated, '2026-07');
    assert.equal(cardFrom({ level: 'master', finish: '2028' }).card.finish, 2028);
    assert.equal(cardFrom({ level: 'bachelor', workYears: '' }).card.workYears, undefined);
    assert.equal(cardFrom({ level: 'bachelor', workYears: '0' }).card.workYears, 0);
  });
  test('a brought back copy keeps them, and refuses nonsense', () => {
    assert.deepEqual(cleanSaved({ card: { level: 'mastered', finish: 2028, workYears: 2 } }, []).card, { level: 'mastered', finish: 2028, workYears: 2, languages: [], papers: { letters: 0 } });
    const bad = cleanSaved({ card: { finish: 'soon', workYears: 900 } }, []).card;
    assert.ok(!('finish' in bad) && !('workYears' in bad));
  });
});
