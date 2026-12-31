import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { packCard } from '../public/js/core/cardcode.js';
import { togglePaper, answerConfirm, cardFrom, cleanSaved, mark, setStage, stageOf, setNote, hide, undoHide, toggleCompare, isNew, copyOf, tickPaper, visit } from '../public/js/core/mine.js';
import { toHer } from '../public/js/core/her.js';
import { letterFor } from '../public/js/core/letters.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const start = () => ({ card: { major: 'cs', papers: { cv: true, letters: 1 } }, mine: {} });

describe('marking papers', () => {
  test('a paper every programme wants is marked on the card', () => {
    const s = togglePaper(start(), 'cern', { id: 'transcript' }, false);
    assert.equal(s.card.papers.transcript, true);
    assert.deepEqual(s.mine, {});
  });
  test('a paper for one programme is marked on that programme only', () => {
    const s = togglePaper(start(), 'cern', { id: 'statement' }, false);
    assert.equal(s.mine.cern.papers.statement, true);
    assert.ok(!s.card.papers.statement);
  });
  test('a letter belongs to one programme and can be unmarked even if the card has it', () => {
    const s = togglePaper(start(), 'cern', { id: 'letter', n: 1 }, true);
    assert.equal(s.mine.cern.papers.letter1, false);
    assert.equal(s.card.papers.letters, 1);
  });
  test('the old state is left alone', () => {
    const s = start();
    togglePaper(s, 'cern', { id: 'cv' }, true);
    assert.equal(s.card.papers.cv, true);
  });
});

test('pressing the same answer twice takes it back', () => {
  let s = answerConfirm(start(), 'crg', 'agreement', true);
  assert.equal(s.mine.crg.confirmed.agreement, true);
  s = answerConfirm(s, 'crg', 'agreement', true);
  assert.ok(!('agreement' in s.mine.crg.confirmed));
});

describe('the form becomes a card', () => {
  const form = { major: 'cs', level: 'bachelor', year: '3', graduated: '2020-01', gpa: '٣٫٦', scale: '4', nationality: 'EG', study: 'EG', age: '٢١', languages: ['ar', 'en'], freeFrom: '', freeTo: '', papers: ['cv'], letters: '2' };
  test('reads Arabic digits', () => {
    const { card, errors } = cardFrom(form);
    assert.deepEqual(card.gpa, { value: 3.6, scale: 4 });
    assert.equal(card.age, 21);
    assert.deepEqual(errors, []);
  });
  test('leaves empty answers out and drops a date that no longer applies', () => {
    const { card } = cardFrom(form);
    for (const k of ['freeFrom', 'freeTo', 'graduated']) assert.ok(!(k in card), k);
  });
  test('refuses a grade above its scale, dates the wrong way round and an odd age', () => {
    assert.deepEqual(cardFrom({ ...form, gpa: '85' }).errors, ['gpa']);
    assert.deepEqual(cardFrom({ ...form, gpa: 'good' }).errors, ['gpa']);
    assert.deepEqual(cardFrom({ ...form, freeFrom: '2027-08-01', freeTo: '2027-07-01' }).errors, ['free']);
    assert.deepEqual(cardFrom({ ...form, age: '3' }).errors, ['age']);
  });
});

test('a brought back copy keeps only what we know', () => {
  const s = cleanSaved({ card: { major: 'nope', level: 'x', year: 99, gpa: { value: '<b>', scale: 4 }, languages: ['ar', 'zz'], papers: { cv: true, letters: 900 }, evil: 1 }, mine: { cern: { saved: true, evil: 2, papers: { cv: true, bad: 'x' } }, ghost: { saved: true } } }, ['cern']);
  assert.deepEqual(s, { card: { languages: ['ar'], papers: { cv: true, letters: 3 } }, mine: { cern: { saved: true, papers: { cv: true }, confirmed: {} } } });
  assert.equal(cleanSaved(null, []), null);
  assert.equal(cleanSaved({ card: 5 }, []), null);
});

describe('speaking to a woman', () => {
  test('changes the verbs and not the nouns', () => {
    assert.equal(toHer('اطلبه بالإنجليزي، وابعت معاه الـCV'), 'اطلبيه بالإنجليزي، وابعتي معاه الـCV');
    assert.equal(toHer('إنت بتكتبه'), 'إنتي بتكتبيه');
    assert.equal(toHer('الطلب بياخد أسبوع'), 'الطلب بياخد أسبوع');
    for (const [his, hers] of [
      ['هترجع تكمّل البكالوريوس بعد الصيف', 'هترجعي تكمّلي البكالوريوس بعد الصيف'],
      ['مش هتدفع رسوم التقديم لو بتطلب دعم', 'مش هتدفعي رسوم التقديم لو بتطلبي دعم'],
      ['لازم تفضل طالب لحد ما البرنامج يخلص', 'لازم تفضلي طالبة لحد ما البرنامج يخلص'],
      ['مصري ومقيم في مصر', 'مصرية ومقيمة في مصر'],
      ['لو عايش برّه أفريقيا', 'لو عايشة برّه أفريقيا'],
      ['دول منهم بتطلب إنك مخلّص سنتين', 'دول منهم بتطلب إنك مخلّصة سنتين'],
    ]) assert.equal(toHer(his), hers);
  });
  test('and leaves alone what is not about her', () => {
    for (const same of ['عليهم رايح جاي', 'تذكرة رايح وتذكرة راجع', 'المدرسة هي اللي بتقدّم، وميعادها أبدر', 'كل مدرسة بترشّح طالب واحد في السنة', 'التدريب محتاج تفرغ كامل', 'لو جامعتك مش هتدفع', 'محتاجين طالب لسه قدامه دراسة', '١٥٠٠ جنيه مصري']) assert.equal(toHer(same), same);
    assert.equal(toHer('تفضل معاك لو معدلك مانزلش'), 'تفضل معاكي لو معدلك مانزلش');
  });
  test('and her letters are in her voice', () => {
    const programme = { id: 'x', name: { ar: 'برنامج', en: 'P' }, host: 'H', apply: 'https://example.org', deadline: null };
    const t = letterFor('recommendation', { programme, card: { major: 'cs', level: 'master' }, paper: { id: 'letter', n: 1 }, lang: 'ar', her: true });
    assert.match(t.body, /طالبة ماجستير/);
    assert.match(t.body, /محتاجة جواب/);
  });
});

describe('following an application', () => {
  test('it moves through stages, and being sent stops the reminders', () => {
    let s = setStage(start(), 'cern', 'sent');
    assert.equal(stageOf(s.mine.cern), 'sent');
    assert.equal(s.mine.cern.applied, true);
    assert.equal(s.mine.cern.saved, true);
    s = setStage(s, 'cern', 'papers');
    assert.equal(s.mine.cern.applied, false);
    assert.equal(setStage(s, 'cern', 'dancing'), s);
  });
  test('an application marked before stages existed counts as sent', () => {
    assert.equal(stageOf({ saved: true, applied: true }), 'sent');
    assert.equal(stageOf({ saved: true }), 'papers');
    assert.equal(stageOf(undefined), 'papers');
  });
  test('notes are kept as written, up to a limit', () => {
    assert.equal(setNote(start(), 'cern', ' كلمت الدكتور ').mine.cern.note, ' كلمت الدكتور ');
    assert.equal(setNote(start(), 'cern', 'x'.repeat(2000)).mine.cern.note.length, 500);
    assert.ok(!('note' in setNote(setNote(start(), 'cern', 'a'), 'cern', '').mine.cern));
  });
  test('hiding one takes it out of the comparison', () => {
    const s = hide(toggleCompare({ ...start(), compare: [] }, 'cern'), 'cern', true);
    assert.equal(s.mine.cern.hidden, true);
    assert.deepEqual(s.compare, []);
    assert.equal(hide(s, 'cern', false).mine.cern.hidden, false);
  });
  test('three can be compared, a fourth changes nothing', () => {
    let s = { ...start(), compare: [] };
    for (const id of ['a', 'b', 'c']) s = toggleCompare(s, id);
    assert.equal(toggleCompare(s, 'd'), s);
    assert.deepEqual(toggleCompare(s, 'b').compare, ['a', 'c']);
  });
  test('new means added after the last visit', () => {
    assert.equal(isNew({ added: '2026-12-25' }, '2026-12-20'), true);
    assert.equal(isNew({ added: '2026-12-20' }, '2026-12-20'), false);
    assert.equal(isNew({ added: '2026-12-25' }, null), false);
  });
  test('a brought back copy keeps stages, notes and hidden ones', () => {
    let s = setNote(setStage(start(), 'cern', 'interview'), 'cern', 'الأحد');
    s = hide(s, 'riken', true);
    const back = cleanSaved(JSON.parse(JSON.stringify({ card: s.card, mine: s.mine })), ['cern', 'riken']);
    assert.equal(stageOf(back.mine.cern), 'interview');
    assert.equal(back.mine.cern.note, 'الأحد');
    assert.equal(back.mine.riken.hidden, true);
    const bad = cleanSaved({ card: {}, mine: { cern: { stage: 'x', note: 5 } } }, ['cern']).mine.cern;
    assert.ok(!('stage' in bad) && !('note' in bad));
  });
});

test('the saved copy always fits its code: notes are left behind when there is too much', () => {
  const size = (d) => packCard(d).length;
  let s = { ...start(), mine: {} };
  s = setNote(setStage(s, 'cern', 'interview'), 'cern', 'ملاحظة');
  const small = copyOf(s, size);
  assert.equal(small.whole, true);
  assert.equal(small.data.mine.cern.note, 'ملاحظة');
  for (const p of programmes) s = setNote(togglePaper(mark(s, p.id, { saved: true }), p.id, { id: 'statement' }, false), p.id, 'ملاحظة طويلة '.repeat(20));
  const big = copyOf(s, size);
  assert.equal(big.whole, false);
  assert.ok(size(big.data) <= 2900, String(size(big.data)));
  assert.equal(cleanSaved(big.data, programmes.map((p) => p.id)).mine['kaust-ms'].saved, true);
});

describe('ticking a paper in the bag', () => {
  test('counts for every programme, even one where it was marked differently', () => {
    let s = togglePaper(mark(start(), 'cern', { saved: true }), 'cern', { id: 'letter', n: 1 }, true);
    s = tickPaper(s, { id: 'letter', n: 1 }, false);
    assert.equal(s.card.papers.letters, 1);
    assert.ok(!('letter1' in s.mine.cern.papers));
    s = tickPaper(s, { id: 'letter', n: 2 }, false);
    assert.equal(s.card.papers.letters, 2);
    assert.equal(tickPaper(s, { id: 'letter', n: 1 }, true).card.papers.letters, 0);
    assert.equal(tickPaper(s, { id: 'transcript' }, false).card.papers.transcript, true);
    assert.equal(tickPaper(s, { id: 'transcript' }, true).card.papers.transcript, false);
  });
});

describe('what is new since last time', () => {
  test('stays marked all day, then moves on', () => {
    const first = visit({ lastVisit: null }, '2026-12-20');
    assert.equal(first.since, null);
    const next = visit(first, '2026-12-25');
    assert.equal(next.since, '2026-12-20');
    assert.equal(visit(next, '2026-12-25').since, '2026-12-20');
    assert.equal(visit(next, '2026-12-27').since, '2026-12-25');
  });
});

test('undoing a hide brings back that ride only, and keeps what came after', () => {
  const before = toggleCompare({ card: {}, mine: { a: { saved: true } }, compare: [] }, 'a');
  const later = setNote(mark(hide(before, 'a', true), 'b', { saved: true }), 'b', 'typed in those seconds');
  const back = undoHide(later, before, 'a');
  assert.equal(back.mine.a.hidden, false);
  assert.equal(back.mine.a.saved, true);
  assert.equal(back.mine.b.note, 'typed in those seconds');
  assert.deepEqual(back.compare, ['a']);
});
test('a saved copy always fits its picture, however much was marked', async () => {
  const { packCard } = await import('../public/js/core/cardcode.js');
  const size = (d) => packCard(d).length;
  const papers = Object.fromEntries(['cv', 'transcript', 'statement', 'motivation', 'letter1', 'letter2', 'letter3', 'form'].map((k) => [k, true]));
  const full = (n, stage) => ({ card: { major: 'electrical-eng', level: 'bachelor', year: 3, finish: 2028, gpa: { value: 3.4, scale: 4 }, languages: ['ar', 'en'], papers }, mine: Object.fromEntries(Array.from({ length: n }, (_, i) => [`programme-number-${i}`, { saved: true, applied: true, stage, note: 'x'.repeat(400), papers, confirmed: { lab: true, home: true } }])) });
  for (const n of [1, 25, 34, 60]) {
    const out = copyOf(full(n, 'interview'), size);
    assert.ok(size(out.data) <= 2900, `${n}: ${size(out.data)}`);
    assert.equal(out.data.card.major, 'electrical-eng');
    assert.equal(out.whole, n === 1);
  }
  assert.equal(copyOf(full(25, 'interview'), size).data.mine['programme-number-0'].stage, 'interview');
});
