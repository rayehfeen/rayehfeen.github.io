import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAJORS } from '../public/js/core/majors.js';
import { judge } from '../public/js/core/check.js';
import { KINDS, HIDDEN } from '../public/js/core/browse.js';
import { quotesOf, pageText, holds } from '../tools/quotes.mjs';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const student = (over = {}) => ({
  major: 'electrical-eng', level: 'bachelor', year: 3, gpa: { value: 3.6, scale: 4 }, nationality: 'EG', study: 'EG', age: 20,
  languages: ['ar', 'en'], freeFrom: '2027-06-10', freeTo: '2027-09-20', papers: { cv: true, transcript: true, enrolment: true, letters: 1 }, ...over,
});
const answer = (id, s, mine) => judge(programmes.find((p) => p.id === id), s, mine, TODAY);

describe('every programme is complete', () => {
  for (const p of programmes) {
    test(p.id, () => {
      const everyRule = [...p.rules, ...(p.tracks ?? []).flatMap((t) => t.rules)];
      for (const r of everyRule.filter((x) => x.kind === 'major')) {
        for (const m of [...(r.yes ?? []), ...(r.no ?? []), ...(r.ask ?? [])]) assert.ok(MAJORS.has(m), `unknown major ${m}`);
      }
      for (const r of everyRule.filter((x) => ['confirm', 'note'].includes(x.kind))) assert.ok(r.text.ar && r.text.en, r.id);
      for (const t of [p.city, p.what, p.name, p.length]) assert.ok(t.ar && t.en);
      for (const k of ['housing', 'travel', 'living']) assert.ok(p.fare[k].text.ar && p.fare[k].text.en && p.fare[k].who, k);
      for (const f of quotesOf(p)) assert.ok(p.sources[f.src], `${f.where} names a missing source`);
      if (p.deadline) assert.ok(/[+-]\d\d:\d\d$/.test(p.deadline), 'deadline needs its time zone');
      assert.ok(p.apply.startsWith('https://'));
    });
  }
});

describe('what a student can choose from', () => {
  const kinds = (k) => programmes.filter((p) => p.kind === k);
  test('at least 8 of each kind, each with the day it was added', () => {
    const all = [...KINDS, ...HIDDEN];
    for (const k of all) assert.ok(kinds(k).length >= 8, `${k}: ${kinds(k).length}`);
    assert.ok(programmes.every((p) => all.includes(p.kind)));
    for (const p of programmes) assert.match(p.added, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Set(programmes.map((p) => p.id)).size, programmes.length);
  });
  test('a programme without a fixed deadline says when it opens, or is open all year', () => {
    for (const p of programmes) if (p.opens && !p.deadline) assert.ok(p.window?.ar && p.window?.en, p.id);
  });
  const open = (k, s) => kinds(k).filter((p) => judge(p, s, {}, TODAY).verdict !== 'no').map((p) => p.id);
  test('a final-year engineer from Egypt has master\'s to aim for', () => {
    assert.ok(open('masters', student({ year: 5, finish: 2027 })).length >= 4);
  });
  test('a first-year is told the year to come back, not just no', () => {
    const r = judge(programmes.find((p) => p.id === 'radboud-scholarship'), student({ year: 1, finish: 2030 }), {}, TODAY);
    assert.equal(r.verdict, 'no');
    assert.equal(r.rules.find((x) => x.state === 'unmet').back.at, '2030-01');
  });
  test('a master\'s holder in computing has PhDs to aim for', () => {
    assert.ok(open('phd', student({ major: 'cs', level: 'mastered', graduated: '2026-07' })).length >= 4);
  });
  test('students outside science have a road in every kind', () => {
    assert.ok(open('internship', student({ major: 'business', year: 4, finish: 2027 })).length >= 3);
    assert.ok(open('masters', student({ major: 'law', level: 'graduate', graduated: '2026-07' })).length >= 3);
    assert.ok(open('phd', student({ major: 'politics', level: 'mastered' })).length >= 1);
  });
  test('Florence is open to Sudan and closed to Egypt, as their list says', () => {
    const at = (nationality) => judge(programmes.find((p) => p.id === 'eui-fellowship'), student({ major: 'law', level: 'mastered', nationality }), {}, TODAY).verdict;
    assert.equal(at('EG'), 'no');
    assert.notEqual(at('SD'), 'no');
  });
});

describe('five made-up students get the answers the official pages give', () => {
  test('third-year engineer: Geneva yes, Vienna no', () => {
    const s = student({ finish: 2029 });
    assert.equal(answer('cern-summer', s).verdict, 'on');
    assert.equal(answer('cern-summer', student({ finish: 2027 })).verdict, 'ask', 'they want a student until the summer ends');
    assert.equal(answer('nus-iris', s).verdict, 'papers');
    assert.deepEqual(answer('nus-iris', s).missing.map((p) => p.key), ['statement', 'letter2']);
    assert.equal(answer('kaust-vsrp', student()).verdict, 'papers');
    assert.equal(answer('crg-internship', student()).verdict, 'ask');
    assert.equal(answer('vbc-summer', student()).verdict, 'no');
  });
  test('pharmacy student in Egypt: Vienna names pharmacy as not accepted', () => {
    const r = answer('vbc-summer', student({ major: 'pharmacy' }));
    assert.equal(r.verdict, 'no');
    assert.equal(r.track, 'open');
  });
  test('pharmacy student in Sudan: Vienna has a track for them', () => {
    const r = answer('vbc-summer', student({ major: 'pharmacy', nationality: 'SD', study: 'SD' }));
    assert.equal(r.track, 'talents');
    assert.equal(r.verdict, 'ask');
  });
  test('fourth-year medical student with lab months: Vienna opens after two questions', () => {
    const s = student({ major: 'medicine', year: 4 });
    assert.equal(answer('vbc-summer', s).verdict, 'ask');
    assert.equal(answer('vbc-summer', s, { confirmed: { lab: true, 'phd-plan': true } }).verdict, 'papers');
    assert.equal(answer('vbc-summer', student({ major: 'medicine', year: 3 })).verdict, 'no');
  });
  test('second-year law student: labs are closed, UNICEF is open to them', () => {
    const s = student({ major: 'law', year: 2, gpa: { value: 82, scale: 100 } });
    assert.equal(answer('cern-summer', s).verdict, 'no');
    assert.equal(answer('kaust-vsrp', s).verdict, 'no');
    assert.equal(answer('unicef-internship', s, { confirmed: { vacancy: true, 'their-papers': true } }).verdict, 'on');
  });
});

describe('the sentence check', () => {
  test('reads words, not markup, and forgives spacing and curly quotes', () => {
    const t = pageText('<script>var a="secret";</script><p>You are a <b>Bachelor&rsquo;s</b>&nbsp; student</p>');
    assert.ok(holds(t, "You are a Bachelor's student"));
    assert.ok(!holds(t, 'secret'));
    assert.ok(!holds(t, 'You are a PhD student'));
  });
});
