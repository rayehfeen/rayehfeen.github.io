// What an independent review found: places where the app said more than it knew.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { judge } from '../public/js/core/check.js';
import { money } from '../public/js/core/money.js';
import { quotesOf } from '../tools/quotes.mjs';
import { ruleLine, reason, words } from '../public/js/ui/words.js';
import { fieldOf } from '../public/js/ui/checkpoint.js';
import { cardFrom, cleanSaved } from '../public/js/core/mine.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const by = (id) => programmes.find((p) => p.id === id);
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const papers = { cv: true, transcript: true, enrolment: true, passport: true, english: true, diploma: true, photo: true, letters: 3 };
const engineer = { major: 'cs', level: 'bachelor', year: 4, finish: 2027, gpa: { value: 3.8, scale: 4 }, nationality: 'EG', study: 'EG', age: 22, languages: ['ar', 'en', 'fr', 'de'], workYears: 2, papers };

describe('when to come back', () => {
  const back = (id, card, today = TODAY) => judge(by(id), { ...engineer, ...card }, {}, today).rules.find((r) => r.back)?.back;
  const cases = [
    ['oist-internship', { year: 1, finish: 2030 }, { at: '2028-04', how: 'before' }],
    ['imprs-is', { level: 'master', finish: 2029 }, { at: '2029-09', how: 'in' }],
    ['schwarzman', { year: 2, finish: 2029 }, { at: '2028-04', how: 'in' }],
    ['kaust-ms', { year: 2, finish: 2029 }, { at: '2029-01', how: 'before' }],
    ['aalto-masters', { year: 1, finish: 2030 }, { at: '2030-01', how: 'before' }],
    ['turkiye-masters', { year: 2, finish: 2029 }, { at: '2029-01', how: 'in' }],
    ['erasmus-mundus', { year: 2, finish: 2029 }, { at: '2028-10', how: 'in' }],
    ['cern-summer', { year: 2, finish: 2029 }, { at: '2028-01', how: 'before' }],
    ['icc-internship', { year: 2, finish: 2029 }, { at: '2029', how: 'in' }],
    ['kaust-vsrp', { year: 1, finish: 2030 }, { at: '2028-09', how: 'in' }],
    ['who-internship', { major: 'medicine', year: 2, finish: 2029 }, { at: '2028-06', how: 'in' }],
  ];
  for (const [id, card, want] of cases) test(`${id}, finishing ${card.finish}`, () => assert.deepEqual(back(id, card), want));
  test('in spring the summer that is coming counts', () => {
    assert.deepEqual(back('who-internship', { major: 'medicine', year: 3, finish: 2029 }, new Date('2027-03-01')), { at: '2027-06', how: 'in' });
  });
  test('nobody is sent to a call that is already closed', () => {
    for (const p of programmes) for (const finish of [2027, 2028, 2029, 2030, 2031, 2032]) for (const level of ['bachelor', 'master']) {
      const rule = p.rules.find((r) => r.kind === 'degree' && r.by);
      const card = { ...engineer, level, finish, year: level === 'bachelor' ? Math.max(1, 2031 - finish) : undefined };
      const r = rule && judge(p, card, {}, TODAY).rules.find((x) => x.rule === rule);
      if (!r?.back || !p.deadline) continue;
      const k = Number(r.back.at.slice(0, 4)) - Number((p.opens ?? p.deadline).slice(0, 4));
      const limit = (n) => `${Number(rule.by.slice(0, 4)) + n}${rule.by.slice(4)}`;
      assert.ok(`${finish}-07-01` <= limit(k), `${p.id} ${finish}: that call does not take them yet`);
      assert.ok(k === 1 || `${finish}-07-01` > limit(k - 1), `${p.id} ${finish}: an earlier call takes them`);
    }
  });
  test('it is said with a month, in both languages', () => {
    const line = (id, card, lang, her) => { const c = { ...engineer, ...card }; return ruleLine(judge(by(id), c, {}, TODAY).rules.find((r) => r.back), c, lang, her).says; };
    assert.equal(line('kaust-ms', { year: 2, finish: 2029 }, 'en'), 'Come back before January 2029');
    assert.equal(line('schwarzman', { year: 2, finish: 2029 }, 'en'), 'Come back in April 2028');
    assert.equal(line('icc-internship', { year: 2, finish: 2029 }, 'en'), 'Come back in 2029');
    assert.equal(line('kaust-ms', { year: 2, finish: 2029 }, 'ar'), 'ارجع قبل يناير ٢٠٢٩');
    assert.equal(line('schwarzman', { year: 2, finish: 2029 }, 'ar', true), 'ارجعي في أبريل ٢٠٢٨');
  });
});

describe('when someone graduated', () => {
  const who = { kind: 'level', in: ['bachelor'], graduateMonths: 18 };
  const state = (graduated, rule = who) => judge({ rules: [rule], papers: [] }, { level: 'graduate', graduated }, {}, TODAY).rules[0].state;
  test('a year alone is enough only when every month of it gives the same answer', () => {
    assert.equal(state('2026'), 'met');
    assert.equal(state('2023'), 'unmet');
    assert.equal(state('2025'), 'card');
  });
  test('with the month it is an answer', () => {
    assert.equal(state('2025-01'), 'unmet');
    assert.equal(state('2025-09'), 'met');
  });
  test('the missing month is asked for, in the right place', () => {
    const card = { ...engineer, major: 'law', level: 'graduate', graduated: '2025' };
    const r = judge(by('who-internship'), card, {}, TODAY);
    const row = r.rules.find((x) => x.rule.kind === 'level');
    assert.equal(row.state, 'card');
    assert.equal(fieldOf(row.rule, card), 'graduated');
    assert.equal(fieldOf(row.rule, { level: undefined }), 'level');
    const only = { ...r, verdict: 'ask', rules: [row] };
    assert.match(reason(only, card, 'en'), /graduation date/);
    assert.match(reason(only, card, 'ar'), /تاريخ تخرجك/);
  });
  test('the card keeps a year alone, or a year with its month', () => {
    assert.equal(cardFrom({ level: 'graduate', graduated: '2025', graduatedMonth: '' }).card.graduated, '2025');
    assert.equal(cardFrom({ level: 'graduate', graduated: '2025', graduatedMonth: '03' }).card.graduated, '2025-03');
    const kept = (graduated) => cleanSaved({ card: { graduated } }, []).card.graduated;
    assert.deepEqual([kept('2025'), kept('2025-03'), kept('2025-13'), kept('soon')], ['2025', '2025-03', undefined, undefined]);
  });
});

describe('a question that was skipped is never a silent yes or no', () => {
  const VALUES = {
    nationality: ['EG', 'SD', 'SY', 'UA', 'JO', 'IN', 'DE', 'SG', 'US'], study: ['EG', 'SD', 'SY', 'DE', 'JP'], gpa: [{ value: 2, scale: 4 }, { value: 4, scale: 4 }], age: [18, 24, 31, 40],
    languages: [['ar'], ['ar', 'en', 'fr', 'de', 'es', 'it', 'tr']], workYears: [0, 2, 5], finish: [2027, 2029, 2032], year: [1, 3, 5], graduated: ['2020-01', '2025-01', '2025-12', '2026-11'],
  };
  const PEOPLE = {
    pharmacist: { ...engineer, major: 'pharmacy' }, engineer, vet: { ...engineer, major: 'vet', year: 2, finish: 2030 }, lawyer: { ...engineer, major: 'law', level: 'graduate', graduated: '2026-07' },
    master: { ...engineer, level: 'master', year: undefined }, mastered: { ...engineer, major: 'economics', level: 'mastered', graduated: '2025-07' }, doctor: { ...engineer, major: 'medicine', year: 5, nationality: 'SD', study: 'SD' },
  };
  for (const [name, card] of Object.entries(PEOPLE)) {
    test(name, () => {
      for (const p of programmes) for (const [field, values] of Object.entries(VALUES)) {
        if (card[field] === undefined) continue;
        const all = new Set(values.map((v) => judge(p, { ...card, [field]: v }, {}, TODAY).verdict));
        const { [field]: gone, ...rest } = card;
        const { verdict } = judge(p, rest, {}, TODAY);
        if (verdict === 'no') assert.deepEqual([...all], ['no'], `${p.id} without ${field}: a silent no`);
        if (['on', 'papers'].includes(verdict)) assert.ok(!all.has('no') && !all.has('ask'), `${p.id} without ${field}: a silent yes`);
      }
    });
  }
  test('Vienna asks a pharmacist for the country instead of refusing', () => {
    const { nationality, study, ...card } = PEOPLE.pharmacist;
    const r = judge(by('vbc-summer'), card, {}, TODAY);
    assert.equal(r.verdict, 'ask');
    assert.deepEqual(r.rules.filter((x) => x.state === 'card').map((x) => fieldOf(x.rule, card)).sort(), ['nationality', 'study']);
  });
});

describe('who pays', () => {
  test('a master\'s or PhD whose page says nothing about fees is never "fully paid"', () => {
    const fare = { housing: { who: 'them' }, travel: { who: 'them' }, living: { who: 'them' } };
    assert.equal(money({ kind: 'phd', fare }), 'part');
    assert.equal(money({ kind: 'masters', fare: { ...fare, fees: { who: 'unknown' } } }), 'part');
    assert.equal(money({ kind: 'internship', fare }), 'full');
  });
  test('every master\'s and PhD has a line about fees', () => {
    for (const p of programmes) if (['masters', 'phd'].includes(p.kind)) assert.ok(p.fare.fees?.who && p.fare.fees.text.ar && p.fare.fees.text.en, p.id);
  });
  test('money they pay always comes with their own sentence, unless the page is marked as not re-checked', () => {
    for (const p of programmes) if (!p.blocked) for (const [k, f] of Object.entries(p.fare)) if (['them', 'part'].includes(f.who)) assert.ok(f.quote, `${p.id} ${k}`);
  });
  test('costs out of a salary or grant are marked the same way everywhere, and that salary is quoted', () => {
    for (const p of programmes) for (const [k, f] of Object.entries(p.fare)) {
      if (/out of (your|the|their) (salary|grant|stipend|monthly)/i.test(f.text.en)) assert.equal(f.who, 'pay', `${p.id} ${k}`);
      if (f.who === 'pay') assert.ok(p.fare.living.who === 'them' && p.fare.living.quote, `${p.id} ${k}`);
    }
  });
  test('rules without a sentence exist only on the page we could not re-check', () => {
    for (const p of programmes) if (!p.blocked) for (const f of quotesOf(p)) if (!f.quote) assert.ok(/^fare/.test(f.where) || (f.where === 'deadline' && p.round === 'undated'), `${p.id}: ${f.where}`);
  });
});

describe('calls without an exact closing day', () => {
  const at = (id, day) => { const r = judge(by(id), { ...engineer, level: 'mastered', graduated: '2026-07', major: 'biology' }, {}, new Date(`${day}T12:00:00Z`)); return [r.notOpenYet, r.gone, Boolean(r.unsure), r.opens ?? null]; };
  test('before, during, between and after', () => {
    assert.deepEqual(at('world-bank', '2026-12-25'), [true, false, false, '2027-01-01']);
    assert.deepEqual(at('world-bank', '2027-02-28'), [false, false, false, null]);
    assert.deepEqual(at('world-bank', '2027-04-10'), [true, false, false, '2027-07-01']);
    assert.deepEqual(at('world-bank', '2027-09-02'), [false, true, false, null]);
    assert.deepEqual(at('erasmus-mundus', '2026-12-25'), [false, false, false, null]);
    assert.deepEqual(at('erasmus-mundus', '2027-02-02'), [false, true, false, null]);
  });
  test('a call that opened a month ago with no closing day is a question, not "apply now"', () => {
    assert.deepEqual(at('embl-phd', '2027-02-10'), [false, false, false, null]);
    assert.deepEqual(at('embl-phd', '2027-06-01'), [false, false, true, null]);
  });
  test('every such programme says when its calls are, or that its page gives no day', () => {
    for (const p of programmes) if (p.window) assert.ok(p.calls?.length || p.round, p.id);
  });
});

test('no text under 14px and no button under 44px in the style sheets', () => {
  for (const file of ['app', 'start', 'site', 'base']) {
    const css = fs.readFileSync(new URL(`../public/css/${file}.css`, import.meta.url), 'utf8');
    for (const [all, size] of css.matchAll(/(?:font-size:|font:[^;}]*?\s)(\.\d+)rem/g)) assert.ok(Number(size) >= 0.875, `${file}: ${all}`);
    for (const [all, name, size] of css.matchAll(/([^{}]*)\{[^{}]*?min-height:([\d.]+)rem/g)) if (!/seek/.test(name) && /btn|button|\.chosen|\.pick|\.act|\.chip|\.tick|\.toast|select|input|summary|\.nav a|\.square|\.lang/.test(name)) assert.ok(Number(size) >= 2.75, `${file}: ${all.slice(0, 90)}`);
  }
});

describe('a document they ask for later', () => {
  test('its page says when, in both languages, for every ride', () => {
    for (const p of programmes) for (const x of p.papers ?? []) if (x.when === 'accepted') assert.ok(x.note?.ar && x.note?.en, `${p.id}: ${x.id} is wanted later, and nothing says when`);
  });
  test('the tag promises no acceptance: some ask in a second stage, or only if you reach the finals', () => {
    assert.equal(words('ar').later, 'بعدين');
    assert.equal(words('en').later, 'Later');
  });
});
