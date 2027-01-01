import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../public/js/core/check.js';
import { money, moneyFits } from '../public/js/core/money.js';

const TODAY = new Date('2026-12-25T10:00:00Z');
const state = (rule, card) => judge({ rules: [rule], papers: [] }, card, {}, TODAY).rules[0];

describe('needing a degree', () => {
  const bsc = { kind: 'degree', need: 'bachelor', by: '2027-09-01' };
  const msc = { kind: 'degree', need: 'master', by: '2027-09-01' };
  test('a graduate has a first degree', () => assert.equal(state(bsc, { level: 'graduate' }).state, 'met'));
  test('a final-year student will have it in time', () => assert.equal(state(bsc, { level: 'bachelor', finish: 2027 }).state, 'met'));
  test('a first-year student is told which year to come back', () => {
    const r = state(bsc, { level: 'bachelor', finish: 2029 });
    assert.deepEqual([r.state, r.back.at], ['unmet', '2029']);
  });
  test('someone who did not say when they finish is asked, not refused', () => assert.equal(state(bsc, { level: 'bachelor' }).state, 'card'));
  test('a programme that starts in January does not accept a degree that comes in June', () => assert.equal(state({ kind: 'degree', need: 'bachelor', by: '2027-01-15' }, { level: 'bachelor', finish: 2027 }).state, 'unmet'));
  test('a master student has a first degree, and a master only when it is finished', () => {
    assert.equal(state(bsc, { level: 'master' }).state, 'met');
    assert.equal(state(msc, { level: 'master', finish: 2028 }).back.at, '2028');
    assert.equal(state(msc, { level: 'master', finish: 2027 }).state, 'met');
    assert.equal(state(msc, { level: 'mastered' }).state, 'met');
  });
  test('a bachelor student or graduate does not have a master', () => {
    assert.equal(state(msc, { level: 'graduate' }).state, 'unmet');
    assert.ok(!('back' in state(msc, { level: 'graduate' })));
    assert.equal(state(msc, { level: 'bachelor', finish: 2027 }).state, 'unmet');
  });
  test('a call that closes before summer sends a June graduate to the call after it', () => {
    const r = state({ kind: 'degree', need: 'bachelor', by: '2027-05-11' }, { level: 'bachelor', finish: 2027 });
    assert.deepEqual([r.state, r.back.at], ['unmet', '2028']);
  });
  test('some doctorates take a strong first degree: a question, not a yes', () => {
    assert.equal(state({ ...msc, ask: ['graduate'] }, { level: 'graduate' }).state, 'ask');
  });
  test('nothing about the level is a question', () => assert.equal(state(bsc, {}).state, 'card'));
});

test('work experience counts only when it is stated', () => {
  const rule = { kind: 'work', min: 2 };
  assert.equal(state(rule, { workYears: 1 }).state, 'unmet');
  assert.equal(state(rule, { workYears: 2 }).state, 'met');
  assert.equal(state(rule, {}).state, 'card');
  assert.equal(state(rule, { workYears: 0 }).state, 'unmet');
});

test('someone with a master is a recent graduate too', () => {
  const rule = { kind: 'level', in: ['bachelor'], graduateMonths: 12 };
  assert.equal(state(rule, { level: 'mastered', graduated: '2026-07' }).state, 'met');
  assert.equal(state(rule, { level: 'mastered', graduated: '2024-07' }).state, 'unmet');
});

test('open to every major but a few', () => {
  const rule = { kind: 'major', no: ['medicine'], other: 'yes' };
  assert.equal(state(rule, { major: 'law' }).state, 'met');
  assert.equal(state(rule, { major: 'other' }).state, 'met');
  assert.equal(state(rule, { major: 'medicine' }).state, 'unmet');
  assert.equal(state(rule, {}).state, 'card');
});

test('an age counted on a later day has a year that is a question', () => {
  const rule = { kind: 'age', min: 17, max: 26, ask: [27] };
  assert.deepEqual([26, 27, 28].map((age) => state(rule, { age }).state), ['met', 'ask', 'unmet']);
});

describe('money', () => {
  const p = (housing, travel, living, fees) => ({ fare: { housing: { who: housing }, travel: { who: travel }, living: { who: living }, ...(fees && { fees: { who: fees } }) } });
  test('full only when living, housing and any fees are covered, and their page does not leave the trip to you', () => {
    assert.equal(money(p('them', 'them', 'them')), 'full');
    assert.equal(money(p('them', 'you', 'them', 'them')), 'part');
    assert.equal(money(p('them', 'unknown', 'them', 'them')), 'full');
    assert.equal(money(p('them', 'them', 'them', 'you')), 'part');
  });
  test('rent paid out of a salary that covers it is still full', () => {
    assert.equal(money(p('pay', 'unknown', 'them', 'them')), 'full');
    assert.equal(money(p('pay', 'unknown', 'part')), 'part');
    assert.equal(money(p('unknown', 'unknown', 'them')), 'part');
  });
  test('part when some of it is covered', () => {
    assert.equal(money(p('you', 'you', 'them')), 'part');
    assert.equal(money(p('unknown', 'unknown', 'them')), 'part');
    assert.equal(money(p('you', 'part', 'you')), 'part');
  });
  test('none only when their page says so', () => assert.equal(money(p('you', 'you', 'you')), 'none'));
  test('a page that says nothing is a question, never paid', () => {
    assert.equal(money(p('unknown', 'unknown', 'unknown')), 'ask');
    assert.equal(money(p('you', 'ask', 'you')), 'ask');
  });
  test('aid that depends on what the family earns is called that, and still counts for who wants a full one', () => {
    assert.equal(money({ kind: 'bachelor', need: true, ...p('them', 'unknown', 'them', 'them') }), 'need');
    assert.ok(moneyFits('need', 'full') && moneyFits('need', 'some'));
  });
  test('wishes', () => {
    assert.ok(moneyFits('full', 'full') && !moneyFits('part', 'full') && !moneyFits('ask', 'full'));
    assert.ok(moneyFits('part', 'some') && moneyFits('full', 'some') && !moneyFits('none', 'some') && !moneyFits('ask', 'some'));
    assert.ok(moneyFits('none', 'any') && moneyFits('ask', undefined));
  });
});
