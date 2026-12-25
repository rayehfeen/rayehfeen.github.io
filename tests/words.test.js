import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { judge } from '../public/js/core/check.js';
import { paperName, paperHelp, ruleLine, reason, levelName, LEVELS } from '../public/js/ui/words.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const PEOPLE = [
  {}, { major: 'medicine', level: 'bachelor', year: 1, finish: 2032, nationality: 'EG', study: 'EG', age: 18, languages: ['ar'] },
  { major: 'cs', level: 'bachelor', year: 4, finish: 2027, nationality: 'SD', study: 'EG', age: 22, languages: ['ar', 'en'], gpa: { value: 3.7, scale: 4 }, workYears: 0 },
  { major: 'law', level: 'graduate', graduated: '2025-07', nationality: 'JO', study: 'JO', age: 24, languages: ['ar', 'en', 'fr'], gpa: { value: 60, scale: 100 }, workYears: 2 },
  { major: 'biology', level: 'mastered', graduated: '2026-06', nationality: 'NG', study: 'DE', age: 36, languages: ['en'], workYears: 5 },
  { major: 'other', level: 'master', finish: 2027, nationality: 'EG', study: 'EG' }, { major: 'physics', level: 'phd', nationality: 'TR', study: 'TR' },
];
const clean = (s, where) => { assert.equal(typeof s, 'string', where); assert.ok(!/undefined|null|NaN|\[object/.test(s), `${where}: ${s}`); };

describe('every programme can be read out to every student', () => {
  for (const p of programmes) {
    test(p.id, () => {
      for (const lang of ['ar', 'en']) for (const her of [false, true]) for (const card of PEOPLE) {
        const r = judge(p, card, {}, TODAY);
        const why = reason(r, card, lang, her);
        clean(why, 'reason');
        assert.ok(why.length > 5, why);
        for (const x of r.rules) { const l = ruleLine(x, card, lang, her); clean(l.what, `${x.rule.kind} what`); clean(l.says ?? '', `${x.rule.kind} says`); assert.ok(l.what); }
        for (const x of r.papers) {
          clean(paperName(x, lang), x.id);
          const h = paperHelp(x, lang, her);
          clean(h.who, x.id);
          assert.ok(h.steps.length, x.id);
        }
      }
    });
  }
});

test('a first-year reads the year to come back, in both languages', () => {
  const card = PEOPLE[1];
  const r = judge(programmes.find((p) => p.id === 'kaust-ms'), { ...card, major: 'physics', finish: 2030 }, {}, TODAY);
  assert.match(reason(r, card, 'en'), /2030/);
  assert.match(reason(r, card, 'ar'), /٢٠٣٠/);
});

test('a call without a day says the window it gives, never "all year"', () => {
  const r = judge(programmes.find((p) => p.id === 'erasmus-mundus'), null, {}, TODAY);
  assert.match(reason(r, null, 'en'), /October to January/);
  assert.ok(!/All year/.test(reason(r, null, 'en')));
});

test('someone who finished a master\'s has a name of their own', () => {
  assert.ok(LEVELS.mastered);
  assert.notEqual(levelName('mastered', 'ar'), levelName('master', 'ar'));
});

test('a list of levels reads as one phrase in English', () => {
  const { what } = ruleLine({ rule: { kind: 'level', in: ['bachelor', 'master'] }, state: 'met' }, { level: 'bachelor' }, 'en', false);
  assert.equal(what, "Bachelor's or master's students");
  assert.equal(ruleLine({ rule: { kind: 'level', in: ['bachelor', 'master', 'phd'] }, state: 'met' }, { level: 'bachelor' }, 'en', false).what, "Bachelor's, master's or PhD students");
});
