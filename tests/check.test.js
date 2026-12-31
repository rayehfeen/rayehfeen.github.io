import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { judge, sortStation, yearsDoneBy, toFour } from '../public/js/core/check.js';

const TODAY = new Date('2026-12-25T09:00:00+02:00');
const engineer = {
  major: 'electrical-eng', level: 'bachelor', year: 3, gpa: { value: 3.6, scale: 4 },
  nationality: 'EG', study: 'EG', age: 20, languages: ['ar', 'en'],
  freeFrom: '2027-06-01', freeTo: '2027-09-15',
  papers: { cv: true, transcript: true, enrolment: true, letters: 1 },
};
const card = (over = {}) => ({ ...engineer, ...over });
const prog = (over = {}) => ({
  id: 'p', deadline: '2027-01-21T23:59:00+01:00', rules: [], papers: [], paperless: { quote: 'No documents are needed.', src: 'main' }, ...over,
});
const verdict = (p, c, mine) => judge(prog(p), c, mine, TODAY).verdict;

describe('the four answers', () => {
  test('says get on when every rule is met and every paper is ready', () => {
    assert.equal(verdict({ rules: [{ kind: 'gpa', min: 3.5, scale: 4 }], papers: [{ id: 'cv' }] }, card()), 'on');
  });
  test('says papers missing when only a paper is not ready', () => {
    const r = judge(prog({ papers: [{ id: 'cv' }, { id: 'statement' }] }), card(), {}, TODAY);
    assert.equal(r.verdict, 'papers');
    assert.deepEqual(r.missing.map((p) => p.id), ['statement']);
  });
  test('says ask first when the student has not confirmed something only they can know', () => {
    assert.equal(verdict({ rules: [{ kind: 'confirm', id: 'agreement' }] }, card()), 'ask');
  });
  test('says not your route when one rule is not met, even if papers are missing too', () => {
    assert.equal(verdict({ rules: [{ kind: 'gpa', min: 3.8, scale: 4 }], papers: [{ id: 'statement' }] }, card()), 'no');
  });
  test('an unmet rule wins over an unknown one', () => {
    assert.equal(verdict({ rules: [{ kind: 'confirm', id: 'x' }, { kind: 'gpa', min: 3.8, scale: 4 }] }, card()), 'no');
  });
  test('an unknown rule wins over a missing paper', () => {
    assert.equal(verdict({ rules: [{ kind: 'confirm', id: 'x' }], papers: [{ id: 'statement' }] }, card()), 'ask');
  });
});

describe('unknown never counts as yes', () => {
  test('a rule kind the code does not know is asked about, not passed', () => {
    assert.equal(verdict({ rules: [{ kind: 'something-new' }] }, card()), 'ask');
  });
  for (const [name, rule, gap] of [
    ['gpa', { kind: 'gpa', min: 3, scale: 4 }, { gpa: null }],
    ['age', { kind: 'age', min: 18 }, { age: null }],
    ['major', { kind: 'major', yes: ['cs'] }, { major: null }],
    ['level', { kind: 'level', in: ['bachelor'] }, { level: null }],
    ['year', { kind: 'year', min: 3 }, { year: null }],
    ['years done', { kind: 'yearsDone', min: 2 }, { year: null }],
    ['country', { kind: 'country', of: 'study', in: ['EG'] }, { study: null }],
    ['language', { kind: 'language', anyOf: ['en'] }, { languages: [] }],
  ]) {
    test(`an empty ${name} on the card is a question about the card`, () => {
      const r = judge(prog({ rules: [rule] }), card(gap), {}, TODAY);
      assert.equal(r.verdict, 'ask');
      assert.equal(r.rules[0].state, 'card');
    });
  }
});

describe('rules', () => {
  const state = (rule, c = card(), mine) => judge(prog({ rules: [rule] }), c, mine, TODAY).rules[0].state;

  test('grades on the same scale are compared exactly', () => {
    assert.equal(state({ kind: 'gpa', min: 3.6, scale: 4 }), 'met');
    assert.equal(state({ kind: 'gpa', min: 3.61, scale: 4 }), 'unmet');
  });
  test('a low grade on another scale is asked about, never a silent no', () => {
    assert.equal(state({ kind: 'gpa', min: 3.5, scale: 4 }, card({ gpa: { value: 70, scale: 100 } })), 'ask');
  });
  test('a high grade on another scale passes and is marked approximate', () => {
    const r = judge(prog({ rules: [{ kind: 'gpa', min: 3.5, scale: 4 }] }), card({ gpa: { value: 95, scale: 100 } }), {}, TODAY);
    assert.equal(r.rules[0].state, 'met');
    assert.equal(r.rules[0].approx, true);
  });
  test('majors can be accepted, unclear or refused', () => {
    const rule = { kind: 'major', yes: ['physics', 'electrical-eng'], ask: ['maths'], other: 'no' };
    assert.equal(state(rule), 'met');
    assert.equal(state(rule, card({ major: 'maths' })), 'ask');
    assert.equal(state(rule, card({ major: 'law' })), 'unmet');
  });
  test('a major the page never mentions is unclear unless the page closes the list', () => {
    assert.equal(state({ kind: 'major', yes: ['biology'], no: ['pharmacy'] }, card({ major: 'law' })), 'ask');
    assert.equal(state({ kind: 'major', yes: ['biology'], no: ['pharmacy'] }, card({ major: 'pharmacy' })), 'unmet');
  });
  test('"other" as the student major is always asked about', () => {
    assert.equal(state({ kind: 'major', yes: ['cs'], other: 'no' }, card({ major: 'other' })), 'ask');
  });
  test('age limits include both ends', () => {
    assert.equal(state({ kind: 'age', min: 20, max: 20 }), 'met');
    assert.equal(state({ kind: 'age', min: 21 }), 'unmet');
  });
  test('country can look at nationality, place of study, or both', () => {
    const rule = { kind: 'country', of: 'both', in: ['SD'] };
    assert.equal(state(rule, card({ nationality: 'SD', study: 'EG' })), 'unmet');
    assert.equal(state(rule, card({ nationality: 'SD', study: 'SD' })), 'met');
    assert.equal(state({ kind: 'country', of: 'nationality', out: ['EG'] }), 'unmet');
  });
  test('any one of the accepted languages is enough', () => {
    assert.equal(state({ kind: 'language', anyOf: ['fr', 'en'] }), 'met');
    assert.equal(state({ kind: 'language', anyOf: ['fr'] }), 'unmet');
  });
  test('recent graduates pass only where the page accepts them, and only in time', () => {
    const grad = card({ level: 'graduate', graduated: '2026-08' });
    assert.equal(state({ kind: 'level', in: ['bachelor', 'master'] }, grad), 'unmet');
    assert.equal(state({ kind: 'level', in: ['bachelor'], graduateMonths: 6 }, grad), 'met');
    assert.equal(state({ kind: 'level', in: ['bachelor'], graduateMonths: 3 }, grad), 'unmet');
    assert.equal(state({ kind: 'level', in: ['bachelor'], graduateMonths: 6 }, card({ level: 'graduate', graduated: null })), 'card');
  });
  test('year of study counts the year the student is in', () => {
    assert.equal(state({ kind: 'year', min: 3 }), 'met');
    assert.equal(state({ kind: 'year', min: 4 }), 'unmet');
    assert.equal(state({ kind: 'year', min: 4 }, card({ level: 'master', year: 1 })), 'met');
  });
  test('confirmed answers settle a question either way', () => {
    const rule = { kind: 'confirm', id: 'lab' };
    assert.equal(state(rule, card(), { confirmed: { lab: true } }), 'met');
    assert.equal(state(rule, card(), { confirmed: { lab: false } }), 'unmet');
  });
  test('still a student at the end of the summer: the graduation year answers it, and the student answers when that year is the same one', () => {
    const rule = { kind: 'confirm', id: 'enrolled', still: '2027-08-31' };
    const at = (over, mine) => state(rule, card(over), mine);
    assert.equal(at({ finish: 2028 }), 'met');
    assert.equal(at({ finish: 2027 }), 'ask', 'a master\'s may follow');
    assert.equal(at({ finish: 2026 }), 'ask');
    assert.equal(at({ finish: undefined }), 'card', 'a year that was skipped is asked for, never guessed');
    assert.equal(at({ level: undefined, finish: undefined }), 'card');
    assert.equal(at({ level: 'master', year: undefined, finish: 2028 }), 'met');
    assert.equal(at({ level: 'graduate', year: undefined, finish: undefined }), 'ask');
    assert.equal(at({ finish: 2028 }, { confirmed: { enrolled: false } }), 'unmet', 'what the student says comes first');
    assert.equal(judge(prog({ rules: [rule] }), card({ finish: 2028 }), {}, TODAY).rules[0].known, true);
  });
  test('a reminder is shown but does not hold anyone back', () => {
    const r = judge(prog({ rules: [{ kind: 'note', id: 'relatives' }] }), card(), {}, TODAY);
    assert.equal(r.verdict, 'on');
    assert.equal(r.rules[0].state, 'note');
  });
});

describe('years of study finished', () => {
  test('the current year counts once summer comes', () => {
    assert.equal(yearsDoneBy(card(), TODAY, new Date('2026-12-25')), 2);
    assert.equal(yearsDoneBy(card(), TODAY, new Date('2027-06-14')), 3);
    assert.equal(yearsDoneBy(card(), TODAY, new Date('2028-06-14')), 4);
  });
  test('the rule can look at a later date', () => {
    const p = (by) => ({ rules: [{ kind: 'yearsDone', min: 3, by }] });
    assert.equal(verdict(p('2027-06-14'), card()), 'on');
    assert.equal(verdict(p(undefined), card()), 'no');
  });
  test('a no about years says which summer to come back', () => {
    const r = judge(prog({ rules: [{ kind: 'yearsDone', min: 3, by: '2027-06-14' }] }), card({ year: 1 }), {}, TODAY);
    assert.equal(r.verdict, 'no');
    assert.deepEqual(r.rules[0].back, { at: '2029-01', how: 'before' });
  });
  test('master students have finished their first degree', () => {
    assert.equal(verdict({ rules: [{ kind: 'yearsDone', min: 3 }] }, card({ level: 'master', year: 1 })), 'on');
  });
});

describe('papers', () => {
  test('a paper needed only after acceptance is later, not missing', () => {
    const r = judge(prog({ papers: [{ id: 'english', when: 'accepted' }] }), card(), {}, TODAY);
    assert.equal(r.verdict, 'on');
    assert.equal(r.papers[0].state, 'later');
  });
  test('letters are counted against what the student already has', () => {
    const r = judge(prog({ papers: [{ id: 'letter', n: 1 }, { id: 'letter', n: 2 }] }), card(), {}, TODAY);
    assert.deepEqual(r.papers.map((p) => p.state), ['have', 'missing']);
  });
  test('a paper written for one programme is not borrowed from another', () => {
    const p = prog({ id: 'a', papers: [{ id: 'statement' }] });
    assert.equal(judge(p, card(), { papers: { statement: true } }, TODAY).verdict, 'on');
    assert.equal(judge(p, card(), {}, TODAY).verdict, 'papers');
  });
  test('a mark on one programme beats the card, so a paper can be taken back', () => {
    const p = prog({ papers: [{ id: 'letter', n: 1 }] });
    assert.equal(judge(p, card(), { papers: { letter1: false } }, TODAY).verdict, 'papers');
  });
  test('an optional paper never holds anyone back', () => {
    assert.equal(verdict({ papers: [{ id: 'english', optional: true }] }, card()), 'on');
  });
});

describe('tracks', () => {
  const p = prog({
    rules: [{ kind: 'language', anyOf: ['en'] }],
    tracks: [
      { id: 'open', rules: [{ kind: 'major', yes: ['biology'], no: ['pharmacy'], other: 'no' }], papers: [{ id: 'cv' }] },
      { id: 'talents', rules: [{ kind: 'country', of: 'study', in: ['SD'] }], papers: [{ id: 'statement' }] },
    ],
  });
  test('the best track is the answer', () => {
    const r = judge(p, card({ major: 'pharmacy', study: 'SD', nationality: 'SD' }), {}, TODAY);
    assert.equal(r.track, 'talents');
    assert.equal(r.verdict, 'papers');
  });
  test('rules shared by every track still apply', () => {
    assert.equal(judge(p, card({ major: 'biology', languages: ['ar'] }), {}, TODAY).verdict, 'no');
  });
});

describe('dates', () => {
  test('a passed deadline leaves the station', () => {
    const r = judge(prog({ deadline: '2026-12-24T23:59:00+02:00' }), card(), {}, TODAY);
    assert.equal(r.gone, true);
  });
  test('the deadline is read in the programme own time zone', () => {
    const p = prog({ deadline: '2027-01-08T09:00:00+09:00' });
    assert.equal(judge(p, card(), {}, new Date('2027-01-08T01:59:00+02:00')).gone, false);
    assert.equal(judge(p, card(), {}, new Date('2027-01-08T02:01:00+02:00')).gone, true);
  });
  test('a programme with no deadline stays', () => {
    assert.equal(judge(prog({ deadline: null }), card(), {}, TODAY).gone, false);
  });
  test('a call that has not opened yet says so', () => {
    assert.equal(judge(prog({ opens: '2027-01-07' }), card(), {}, TODAY).notOpenYet, true);
    assert.equal(judge(prog({ opens: '2026-12-01' }), card(), {}, TODAY).notOpenYet, false);
  });
  test('a clash with exams is a warning and never changes the answer', () => {
    const r = judge(prog({ start: '2027-05-24', end: '2027-07-23' }), card(), {}, TODAY);
    assert.equal(r.verdict, 'on');
    assert.equal(r.clash, true);
  });
  test('any one session that fits means no clash', () => {
    const r = judge(prog({ sessions: [{ start: '2027-05-24', end: '2027-07-23' }, { start: '2027-07-01', end: '2027-08-31' }] }), card(), {}, TODAY);
    assert.equal(r.clash, false);
  });
});

describe('the station order', () => {
  test('best answer first, then the nearest leaving date, then no date', () => {
    const j = (id, v, deadline) => ({ programme: { id, deadline }, verdict: v });
    const out = sortStation([
      j('no', 'no', '2027-01-01T00:00:00Z'), j('late', 'on', '2027-03-01T00:00:00Z'), j('open', 'on', null),
      j('ask', 'ask', '2027-01-01T00:00:00Z'), j('soon', 'on', '2027-01-05T00:00:00Z'), j('papers', 'papers', '2027-01-01T00:00:00Z'),
    ]);
    assert.deepEqual(out.map((x) => x.programme.id), ['soon', 'late', 'open', 'papers', 'ask', 'no']);
  });
});

test('other grade scales turn into a sensible number out of 4', () => {
  assert.equal(toFour({ value: 3.2, scale: 4 }), 3.2);
  assert.equal(toFour({ value: 5, scale: 5 }), 4);
  assert.ok(Math.abs(toFour({ value: 85, scale: 100 }) - 3.5) < 0.01);
  assert.ok(toFour({ value: 60, scale: 100 }) < 2.2);
});

test('without a card there is no answer at all', () => {
  assert.equal(judge(prog({ rules: [{ kind: 'gpa', min: 3, scale: 4 }] }), null, {}, TODAY).verdict, null);
});

describe('tracks meant for some students only', () => {
  const p = prog({
    tracks: [
      { id: 'open', except: { major: ['medicine'] }, rules: [{ kind: 'major', yes: ['biology'], no: ['pharmacy'] }] },
      { id: 'medicine', only: { major: ['medicine'] }, rules: [{ kind: 'year', min: 4 }] },
      { id: 'talents', only: { study: ['SD'] }, rules: [] },
    ],
  });
  test('a medical student is answered by the medical track, not refused by the other', () => {
    const r = judge(p, card({ major: 'medicine' }), {}, TODAY);
    assert.equal(r.track, 'medicine');
    assert.equal(r.rules[0].rule.kind, 'year');
  });
  test('a track for other countries is never offered', () => {
    const r = judge(p, card({ major: 'pharmacy' }), {}, TODAY);
    assert.equal(r.verdict, 'no');
    assert.equal(r.track, 'open');
  });
});

test('a level the page takes only in special cases is asked about', () => {
  const rule = { kind: 'level', in: ['bachelor'], ask: ['phd'] };
  assert.equal(judge(prog({ rules: [rule] }), card({ level: 'phd' }), {}, TODAY).verdict, 'ask');
});
