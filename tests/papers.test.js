// "Your papers are complete" is the one sentence nobody may get by accident.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { judge, isShared } from '../public/js/core/check.js';
import { answerConfirm, togglePaper, cleanSaved, cardPapers } from '../public/js/core/mine.js';
import { letterFor } from '../public/js/core/letters.js';
import { reason, paperName, paperHelp } from '../public/js/ui/words.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const today = new Date('2026-12-31T09:00:00Z');
const card = { major: 'cs', level: 'bachelor', year: 3, finish: 2028, nationality: 'EG', study: 'EG', age: 21, languages: ['ar', 'en'], papers: {} };
const ride = (over) => ({ id: 'x', kind: 'internship', rules: [{ kind: 'level', in: ['bachelor'], quote: 'q', src: 'main' }], papers: [], sources: { main: 'https://example.org' }, deadline: null, deadlineFrom: { quote: 'q', src: 'main' }, ...over });

describe('a page that does not list its documents', () => {
  test('is a question, not a full set of papers', () => {
    const r = judge(ride(), card, {}, today);
    assert.equal(r.verdict, 'ask');
    assert.equal(r.rules.at(-1).rule.id, 'their-papers');
    assert.doesNotMatch(reason(r, card, 'en', false), /ready/);
    assert.match(reason(r, card, 'en', false), /doesn't list the documents/);
    assert.match(reason(r, card, 'ar', false), /مش كاتبة الورق/);
  });
  test('until the student has looked and has them. "No" keeps it a question and never closes the door', () => {
    const state = (answer) => answerConfirm({ mine: {} }, 'x', 'their-papers', answer).mine.x;
    assert.equal(judge(ride(), card, state(true), today).verdict, 'on');
    assert.equal(judge(ride(), card, state(false), today).verdict, 'ask');
  });
  test('a page that says no documents are needed is believed', () => assert.equal(judge(ride({ paperless: { quote: 'q', src: 'main' } }), card, {}, today).verdict, 'on'));
  test('the ready email asks which documents they want', () => {
    const asked = judge(ride(), card, {}, today).rules.at(-1).rule;
    const { subject, body } = letterFor('programme', { programme: { ...ride(), name: { ar: 'مكان', en: 'Place' }, host: 'Host' }, card, rule: asked, lang: 'en' });
    assert.match(subject, /documents/);
    assert.match(body, /Which ones do I need to send/);
    assert.doesNotMatch(body, /You've seen the documents/);
  });
  test('and one that lists them never asks', () => {
    const r = judge(ride({ papers: [{ id: 'cv', quote: 'q', src: 'main' }] }), card, {}, today);
    assert.equal(r.verdict, 'papers');
    assert.ok(!r.rules.some((x) => x.rule.id === 'their-papers'));
  });
});

describe('in the data', () => {
  test('nobody is called ready for a ride whose documents we never found', () => {
    for (const p of programmes) if (!p.papers?.length && !p.tracks && !p.paperless) {
      const done = Object.fromEntries((p.rules ?? []).filter((r) => r.kind === 'confirm').map((r) => [r.id, true]));
      assert.notEqual(judge(p, card, { confirmed: done }, today).verdict, 'on', p.id);
    }
  });
  test('"no documents" always comes with their own sentence', () => { for (const p of programmes) if (p.paperless) assert.ok(p.paperless.quote?.length > 8 && p.sources[p.paperless.src] && !p.papers?.length, p.id); });
});

describe('the documents on the card', () => {
  const state = { card: { level: 'school', languages: ['ar'], papers: {} }, mine: {} };
  test('one school certificate, birth certificate or SAT result does for every ride, and comes back with a saved copy', () => {
    for (const id of ['school-cert', 'birth', 'sat', 'courses']) {
      const after = togglePaper(state, 'a', { id }, false);
      assert.equal(after.card.papers[id], true, id);
      assert.equal(cleanSaved(after, []).card.papers[id], true, `${id} saved`);
    }
  });
  test('what is written for one place stays with that place', () => { for (const id of ['essays', 'school-report', 'graded-paper', 'referee', 'income']) assert.equal(togglePaper(state, 'a', { id }, false).mine.a.papers[id], true, id); });
  test('a pupil is offered school papers and a student is not', () => {
    assert.ok(cardPapers({ level: 'school' }).includes('school-cert') && !cardPapers({ level: 'school' }).includes('diploma'));
    assert.ok(cardPapers({ level: 'bachelor' }).includes('diploma') && !cardPapers({ level: 'bachelor' }).includes('school-cert'));
    for (const level of ['school', 'bachelor', 'graduate', undefined]) for (const id of cardPapers({ level })) assert.ok(isShared({ id }) && paperName({ id }, 'en'), id);
  });
  test('and editing the card never loses one ticked somewhere else', () => assert.ok(cardPapers({ level: 'bachelor', papers: { courses: true, 'school-cert': true, sat: false } }).join().endsWith('school-cert,courses')));
});

describe('the documents themselves', () => {
  const asked = programmes.flatMap((p) => (p.papers ?? []).map((x) => ({ ...x, of: p.id })));
  test('each has a name and somewhere to get it, in both languages, for students and pupils', () => {
    for (const x of asked) for (const lang of ['ar', 'en']) {
      assert.ok(paperName(x, lang)?.length > 1, `${x.of} ${x.id} ${lang} name`);
      for (const pupil of [false, true]) {
        const help = paperHelp(x, lang, false, pupil);
        assert.ok(help?.who && help.steps?.length, `${x.of} ${x.id} ${lang} pupil ${pupil}: ${JSON.stringify(help)?.slice(0, 80)}`);
      }
    }
  });
});

// Two entries with one name in a list: JavaScript keeps the last and says nothing.
test('no paper is written down twice', () => {
  const source = fs.readFileSync(new URL('../public/js/ui/words.js', import.meta.url), 'utf8');
  for (const start of ["  entry: ['", "    entry: ['"]) {
    const from = source.indexOf(start);
    assert.ok(from > 0, start);
    const block = source.slice(source.lastIndexOf('{', from), source.indexOf('\n  }', from) > 0 ? Math.min(...['\n  }', '\n}'].map((end) => source.indexOf(end, from)).filter((i) => i > 0)) : source.indexOf('\n}', from));
    const names = [...block.matchAll(/(?:^|[\s,{])'?([a-z][a-z-]*)'?: \[/g)].map((m) => m[1]);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
  }
});
