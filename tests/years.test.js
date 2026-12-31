// How the years are counted: medicine has five and then two of internship, engineering starts with a preparatory year, and nobody has a seventh.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { MAJORS } from '../public/js/core/majors.js';
import { yearsOf, keyOf, withYear, follow, settle, isIntern, canSkipPrep } from '../public/js/core/years.js';
import { judge } from '../public/js/core/check.js';
import { cardFrom, cleanSaved } from '../public/js/core/mine.js';
import { STEPS, pickNationality, fillFromCv, finish, draftFrom } from '../public/js/core/ask.js';
import { friendCode, readFriend } from '../public/js/core/friend.js';
import { whoIs, letterFor } from '../public/js/core/letters.js';
import { readCv } from '../public/js/core/cv.js';
import { yearMap } from '../public/js/core/yearmap.js';
import { yearName, ruleLine } from '../public/js/ui/words.js';
import { askView, freshUi } from '../public/js/ui/ask.js';

const TODAY = new Date('2026-12-27T12:00:00Z');
const at = (major, more = {}) => ({ major, level: 'bachelor', study: 'EG', nationality: 'EG', languages: ['ar', 'en'], papers: {}, ...more });
const names = (card) => yearsOf(card).map((_, i) => yearName(i + 1, 'ar', card));
const prog = (rule) => ({ id: 'x', kind: 'internship', name: { ar: 'س', en: 'X' }, city: { ar: 'س', en: 'X' }, papers: [], sources: {}, deadline: '2027-06-01T00:00:00Z', rules: [rule] });
const state = (rule, card) => judge(prog(rule), card, {}, TODAY).rules[0].state;

describe('the years of each faculty in Egypt', () => {
  test('medicine is five years, then two of internship', () => assert.deepEqual(names(at('medicine')), ['سنة أولى', 'سنة تانية', 'سنة تالتة', 'سنة رابعة', 'سنة خامسة', 'أول سنة امتياز', 'تاني سنة امتياز']));
  test('dentistry, pharmacy, physiotherapy and vet are five and one', () => {
    for (const m of ['dentistry', 'pharmacy', 'physiotherapy', 'vet']) assert.deepEqual(yearsOf(at(m)), ['1', '2', '3', '4', '5', 'intern'], m);
  });
  test('nursing and health sciences are four and one', () => {
    for (const m of ['nursing', 'medical-lab']) assert.deepEqual(yearsOf(at(m)), ['1', '2', '3', '4', 'intern'], m);
  });
  test('engineering starts with the preparatory year, and first year comes second', () => {
    for (const m of [...MAJORS.keys()].filter((k) => k.endsWith('-eng') || k === 'architecture' || k === 'arts-design')) assert.deepEqual(names(at(m)), ['إعدادي', 'سنة أولى', 'سنة تانية', 'سنة تالتة', 'سنة رابعة'], m);
  });
  test('a faculty without a preparatory year counts from first', () => assert.deepEqual(yearsOf(at('civil-eng', { prep: false })), ['1', '2', '3', '4', '5']));
  test('the rest are four', () => { for (const m of ['cs', 'law', 'business', 'physics', 'media']) assert.equal(yearsOf(at(m)).length, 4, m); });
  test('nobody anywhere is offered a seventh year', () => {
    for (const study of ['EG', 'SA', 'SY', undefined]) for (const major of [...MAJORS.keys(), undefined]) for (const lang of ['ar', 'en']) for (const [i] of yearsOf({ major, study }).entries()) {
      const name = yearName(i + 1, lang, { major, study, level: 'bachelor' });
      assert.ok(name && !/undefined|سابعة|7th/.test(name), `${major} ${study} ${name}`);
    }
  });
  test('abroad nobody is told about our preparatory year', () => { assert.deepEqual(yearsOf(at('civil-eng', { study: 'JO' })), ['1', '2', '3', '4', '5', '6']); assert.equal(canSkipPrep(at('civil-eng', { study: 'JO' })), false); });
});

describe('what the student pressed stays what it says', () => {
  test('when the major changes', () => {
    const cs = withYear(at('cs'), '3');
    const eng = follow(cs, { ...cs, major: 'civil-eng' });
    assert.equal(cs.year, 3);
    assert.deepEqual([eng.year, eng.prep, keyOf(eng)], [4, true, '3']);
    assert.deepEqual([follow(eng, { ...eng, major: 'cs' }).year, follow(eng, { ...eng, major: 'cs' }).prep], [3, undefined]);
  });
  test('when the country changes', () => {
    const d = pickNationality({ studySet: false, card: withYear({ major: 'civil-eng', level: 'bachelor' }, '3') }, 'JO');
    assert.deepEqual([d.card.year, d.card.prep], [3, undefined]);
  });
  test('when they say there is no preparatory year', () => { const c = withYear(at('civil-eng'), '2'); assert.deepEqual([follow(c, { ...c, prep: false }).year, keyOf(follow(c, { ...c, prep: false }))], [2, '2']); });
  test('a year the new faculty does not have is asked for again', () => { const c = withYear(at('medicine'), '5'); assert.equal(follow(c, { ...c, major: 'cs' }).year, undefined); });
  test('the form', () => {
    assert.deepEqual([cardFrom({ major: 'civil-eng', level: 'bachelor', study: 'EG', year: 'prep' }).card.year, cardFrom({ major: 'civil-eng', level: 'bachelor', study: 'EG', year: '3' }).card.year], [1, 4]);
    assert.deepEqual([cardFrom({ major: 'civil-eng', level: 'bachelor', year: '3', noprep: 'on' }).card.year, cardFrom({ major: 'medicine', level: 'bachelor', year: 'intern2' }).card.year], [3, 7]);
  });
});

describe('cards saved before this', () => {
  test('an engineer who pressed third stays in third', () => { const c = settle(at('civil-eng', { year: 3 })); assert.equal(yearName(c.year, 'ar', c), 'سنة تالتة'); assert.deepEqual(settle(c), c); });
  test('an engineer who counted five years is in the last one', () => assert.equal(keyOf(settle(at('civil-eng', { year: 5 }))), '4'));
  test('a doctor in "seventh" is in the second internship year', () => assert.equal(keyOf(settle(at('medicine', { year: 7 }))), 'intern2'));
  test('a year that does not exist becomes the last one that does', () => assert.equal(settle(at('law', { year: 7 })).year, 4));
  test('a copy brought back is read the same way, once', () => {
    const once = cleanSaved({ card: at('civil-eng', { year: 3 }) }, []).card;
    assert.deepEqual([once.year, once.prep], [4, true]);
    assert.equal(cleanSaved({ card: once }, []).card.year, 4);
  });
});

describe('the rules', () => {
  const third = { kind: 'year', min: 3 };
  test('third year means third year, for an engineer too', () => assert.equal(state(third, withYear(at('civil-eng'), '3')), 'met'));
  test('whether the preparatory year counts is a question for them', () => assert.equal(state(third, withYear(at('civil-eng'), '2')), 'ask'));
  test('and first year is too early either way', () => assert.equal(state(third, withYear(at('civil-eng'), '1')), 'unmet'));
  test('years of study finished do count it', () => assert.equal(state({ kind: 'yearsDone', min: 3 }, withYear(at('civil-eng'), '3')), 'met'));
  test('an intern is not turned away from what takes graduates, they are told to ask', () => {
    const intern = withYear(at('medicine'), 'intern1');
    assert.ok(isIntern(intern) && !isIntern(withYear(at('medicine'), '5')));
    assert.equal(state({ kind: 'degree', need: 'bachelor' }, intern), 'ask');
    assert.equal(state({ kind: 'degree', need: 'bachelor' }, { ...intern, finish: 2028 }), 'ask');
    assert.equal(state({ kind: 'degree', need: 'master' }, intern), 'unmet');
    assert.equal(state({ kind: 'level', in: ['graduate'] }, intern), 'ask');
    assert.equal(state({ kind: 'level', in: ['graduate'] }, withYear(at('medicine'), '5')), 'unmet');
  });
});

describe('a rule that stops at a certain year', () => {
  const upTo3 = { kind: 'year', min: 1, max: 3 };
  const near = (rule, card, country = 'EG') => judge({ ...prog(rule), country }, card, {}, TODAY).rules[0].state;
  test('up to third year takes a third year and turns a fourth away', () => {
    assert.deepEqual(['1', '3', '4'].map((k) => near(upTo3, withYear(at('accounting'), k))), ['met', 'met', 'unmet']);
    assert.equal(near(upTo3, at('accounting', { level: 'graduate' })), 'unmet');
    assert.equal(near(upTo3, withYear(at('medicine'), 'intern1')), 'unmet');
  });
  test('in Egypt an engineer is in the year written on their papers', () => {
    const second = { kind: 'year', min: 2, max: 3 };
    assert.deepEqual(['prep', '1', '2', '3', '4'].map((k) => near(second, withYear(at('civil-eng'), k))), ['unmet', 'unmet', 'met', 'met', 'unmet']);
    assert.equal(near(upTo3, withYear(at('civil-eng'), 'prep')), 'ask', 'nobody said whether the preparatory year is a first year');
  });
  test('abroad, an engineer who only fits without the preparatory year has to ask', () => {
    assert.equal(near(upTo3, withYear(at('civil-eng'), '3'), 'DE'), 'ask');
    assert.equal(near(upTo3, withYear(at('civil-eng'), '2'), 'DE'), 'met');
    assert.equal(near(upTo3, withYear(at('civil-eng'), '4'), 'DE'), 'unmet');
  });
  test('it is said in words', () => {
    const say = (rule, lang) => ruleLine({ rule, state: 'met' }, at('accounting'), lang).what;
    assert.deepEqual([say(upTo3, 'ar'), say(upTo3, 'en')], ['من سنة أولى لحد تالتة', '1st to 3rd year']);
    assert.deepEqual([say({ kind: 'year', min: 2, max: 3 }, 'ar'), say({ kind: 'year', min: 2, max: 3 }, 'en')], ['سنة تانية أو تالتة', '2nd or 3rd year']);
  });
  test('and the letter asks about the right end of it', () => {
    const body = letterFor('programme', { programme: { name: { ar: 'س', en: 'X' }, apply: 'https://x.org' }, card: withYear(at('civil-eng'), '3'), rule: upTo3, lang: 'en' }).body;
    assert.match(body, /preparatory year/);
    assert.ok(!/first-year minimum/.test(body) && /up to third year/.test(body), body);
  });
});

describe('everywhere the year is said', () => {
  test('the major is asked before the year', () => assert.ok(STEPS.indexOf('major') < STEPS.indexOf('level')));
  const view = (card) => String(askView({ draft: { ...draftFrom({}), goals: ['internship'], card, step: 'level' }, lang: 'ar', her: false, programmes: null, today: TODAY, ui: freshUi() }));
  test('the ticket window offers the years of that faculty', () => {
    const med = view({ major: 'medicine', level: 'bachelor' });
    assert.ok(med.includes('value="intern2"') && !med.includes('سابعة') && !med.includes('name="noprep"'));
    const eng = view({ major: 'civil-eng', level: 'bachelor' });
    assert.ok(eng.includes('إعدادي') && eng.includes('name="noprep"') && !eng.includes('خامسة'));
  });
  test('a friend link keeps it', () => {
    const c = withYear(at('civil-eng'), '3');
    const f = readFriend(friendCode(c));
    assert.equal(yearName(f.year, 'ar', f), 'سنة تالتة');
    const old = readFriend('civil-eng.b3.ar');
    assert.equal(yearName(old.year, 'ar', old), 'سنة تالتة');
  });
  test('the letters', () => {
    assert.match(whoIs(withYear(at('civil-eng'), '3'), 'en'), /^third-year/);
    assert.match(whoIs(withYear(at('civil-eng'), 'prep'), 'en'), /^preparatory-year/);
    assert.match(whoIs(withYear(at('medicine'), 'intern1'), 'en'), /internship year of medicine/);
    assert.equal(whoIs(withYear(at('medicine'), 'intern1'), 'ar'), 'طب بشري، أول سنة امتياز');
    const p = { name: { ar: 'س', en: 'X' }, apply: 'https://x.org' };
    assert.match(letterFor('programme', { programme: p, card: withYear(at('civil-eng'), '2'), rule: { kind: 'year', min: 3 }, lang: 'en' }).body, /preparatory year/);
    assert.match(letterFor('programme', { programme: p, card: withYear(at('medicine'), 'intern1'), rule: { kind: 'degree', need: 'bachelor' }, lang: 'en' }).body, /internship/);
  });
  test('a CV', () => {
    const read = (s) => { const r = readCv(s, TODAY); return keyOf({ ...r, level: 'bachelor' }); };
    assert.equal(read('Education\nFaculty of Engineering, Cairo University\nCivil Engineering, third year student'), '3');
    assert.equal(read('Education\nFaculty of Engineering, Cairo University\nCivil Engineering, preparatory year student'), 'prep');
    assert.equal(read('Education\nFaculty of Medicine, Cairo University\nHouse officer'), 'intern1');
    assert.equal(keyOf(fillFromCv({ card: { major: 'civil-eng' }, fromCv: [] }, { level: 'bachelor', year: 3 }).card), '3');
  });
  test('the road ahead names real years and ends', () => {
    const p = [prog({ kind: 'yearsDone', min: 5 }), { ...prog({ kind: 'yearsDone', min: 6 }), id: 'y' }];
    const m = yearMap(withYear(at('medicine', { finish: 2032 }), '3'), p.map((x) => ({ ...x, deadline: undefined })), TODAY);
    for (const s of m) assert.ok(typeof s.stage === 'string' || s.stage <= 7);
    assert.ok(yearMap(withYear(at('cs', { finish: 2033 }), '4'), p, TODAY).every((s) => typeof s.stage === 'string' || s.stage <= 4));
  });
  test('it is dropped with the year when they graduate', () => assert.ok(!('prep' in finish({ ...draftFrom({}), card: { ...withYear(at('civil-eng'), '4'), level: 'graduate' } }).card)));
});
