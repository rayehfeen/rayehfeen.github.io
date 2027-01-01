import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readCv } from '../public/js/core/cv.js';
import { packCard, unpackCard } from '../public/js/core/cardcode.js';
import { calendarFile } from '../public/js/core/ics.js';
import { nextStep, dueReminders, daysLeft } from '../public/js/core/plan.js';
import { letterFor, questionForAi } from '../public/js/core/letters.js';
import { docxText } from '../public/js/core/docx.js';
import { makeContext } from '../public/js/ui/context.js';
import zlib from 'node:zlib';

// The days here are told from a phone in Cairo, wherever the tests run.
process.env.TZ = 'Africa/Cairo';

const TODAY = new Date('2026-12-25T09:00:00+02:00');

describe('reading a CV', () => {
  const english = `Sara Example\nsara@example.com | +20 100 000 0000\nEducation\nB.Sc. in Computer Engineering, Cairo University, Egypt\nSep 2024 - Present   CGPA: 3.62 / 4.0\nLanguages: Arabic (native), English (IELTS 7.0), German (A2)\nProjects: a pharmacy management system for a law office`;
  test('finds the major in the education line, not in a project', () => assert.equal(readCv(english, TODAY).major, 'computer-eng'));
  test('finds the grade and its scale', () => assert.deepEqual(readCv(english, TODAY).gpa, { value: 3.62, scale: 4 }));
  test('works out the year from the start date', () => {
    const r = readCv(english, TODAY);
    assert.equal(r.level, 'bachelor');
    assert.equal(r.year, 3);
  });
  test('finds languages and an English certificate', () => {
    const r = readCv(english, TODAY);
    assert.deepEqual(r.languages.sort(), ['ar', 'de', 'en']);
    assert.equal(r.papers.english, true);
  });
  test('finds the country of study', () => assert.equal(readCv(english, TODAY).study, 'EG'));
  test('never keeps a name, an email or a phone number', () => {
    const kept = JSON.stringify(readCv(english, TODAY));
    for (const secret of ['Sara', 'example.com', '100 000']) assert.ok(!kept.includes(secret));
  });
  test('reads an Arabic CV with Arabic numbers', () => {
    const r = readCv('الجنسية: مصرية\nكلية الصيدلة، جامعة الإسكندرية، الفرقة الرابعة\nالمعدل التراكمي: ٨٧٫٥٪\nاللغات: العربية والإنجليزية', TODAY);
    assert.equal(r.major, 'pharmacy');
    assert.equal(r.year, 4);
    assert.deepEqual(r.gpa, { value: 87.5, scale: 100 });
    assert.equal(r.nationality, 'EG');
    assert.equal(r.study, 'EG');
  });
  test('an explicit year wins over dates', () => assert.equal(readCv('Fourth-year medical student, Faculty of Medicine\n2021 - Present', TODAY).year, 4));
  test('tells a master student from a bachelor one', () => {
    assert.equal(readCv("Master's student in Physics, 2026 - Present\nBSc Physics 2021 - 2025", TODAY).level, 'master');
    assert.equal(readCv('PhD candidate in Chemistry', TODAY).level, 'phd');
  });
  test('leaves out what it did not find instead of guessing', () => {
    const r = readCv('Hello world, I like football', TODAY);
    for (const k of ['major', 'gpa', 'year', 'level', 'nationality', 'study', 'age']) assert.ok(!(k in r), k);
  });
  test('a number that is not a grade is not taken for one', () => {
    assert.ok(!('gpa' in readCv('GPA available on request. 2024 projects: 3', TODAY)));
  });
});

describe('the saved copy of the card', () => {
  const kept = { card: { major: 'cs', gpa: { value: 3.1, scale: 4 }, languages: ['ar'] }, mine: { 'nus-iris': { saved: true, papers: { statement: true } } } };
  test('comes back exactly as it was', () => assert.deepEqual(unpackCard(packCard(kept)), kept));
  test('refuses a damaged or foreign code', () => {
    assert.equal(unpackCard('https://example.com'), null);
    const code = packCard(kept);
    assert.equal(unpackCard(code.slice(0, -6) + 'AAAAAA'), null);
  });
});

describe('calendar file', () => {
  const file = calendarFile([{ id: 'nus-iris', title: 'سنغافورة, آخر ميعاد', at: '2027-01-08T23:59:00+08:00', url: 'https://example.org' }], TODAY);
  test('puts the deadline at the right moment in universal time', () => assert.match(file, /DTEND:20270108T155900Z/));
  test('reminds a week before and a day before', () => {
    assert.match(file, /TRIGGER:-P7D/);
    assert.match(file, /TRIGGER:-P1D/);
  });
  test('escapes commas and keeps every line short enough for phones', () => {
    assert.match(file.replace(/\r\n /g, ''), /سنغافورة\\, آخر/);
    for (const line of file.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  });
});

describe('the next step', () => {
  const r = (id, verdict, deadline, missing = [], rules = []) => ({ programme: { id, deadline }, verdict, missing, rules, gone: false, notOpenYet: false });
  test('starts with the nearest deadline', () => {
    const step = nextStep([r('late', 'on', '2027-03-01T00:00:00Z'), r('soon', 'on', '2027-01-05T00:00:00Z')], {}, TODAY);
    assert.deepEqual([step.kind, step.result.programme.id], ['apply', 'soon']);
  });
  test('asks for letters before anything you can write yourself', () => {
    const step = nextStep([r('a', 'papers', '2027-01-08T00:00:00Z', [{ id: 'statement', key: 'statement' }, { id: 'letter', n: 2, key: 'letter2' }])], {}, TODAY);
    assert.equal(step.paper.key, 'letter2');
  });
  test('sends a question first when something is unknown', () => {
    const step = nextStep([r('a', 'ask', null, [{ id: 'cv', key: 'cv' }], [{ state: 'ask', rule: { kind: 'confirm', id: 'agreement' } }])], {}, TODAY);
    assert.equal(step.kind, 'ask');
  });
  test('skips what is already sent, closed or not possible', () => {
    const list = [r('sent', 'on', null), { ...r('gone', 'on', null), gone: true }, r('no', 'no', null)];
    assert.equal(nextStep(list, { sent: { applied: true } }, TODAY), null);
  });
});

describe('reminders', () => {
  const items = [{ id: 'a', at: '2027-01-01T09:00:00+02:00' }, { id: 'b', at: '2027-06-01T00:00:00Z' }];
  test('fire once for each mark: 14, 7, 3 and 1 days', () => {
    const due = dueReminders(items, [], TODAY);
    assert.deepEqual(due.map((d) => d.key), ['a:7']);
    assert.deepEqual(dueReminders(items, ['a:7'], TODAY), []);
  });
  test('never fire after the deadline', () => assert.deepEqual(dueReminders([{ id: 'x', at: '2026-12-24T00:00:00Z' }], [], TODAY), []));
  test('a deadline just after midnight is a day away', () => assert.equal(daysLeft('2026-12-26T01:00:00+02:00', TODAY), 1));
});

describe('ready letters', () => {
  const programme = { id: 'x', name: { ar: 'برنامج', en: 'Some Programme' }, host: 'HOST', apply: 'https://example.org/p', deadline: '2027-01-08T23:59:00+08:00' };
  const card = { major: 'cs', level: 'bachelor', year: 3, study: 'EG' };
  test('ask a professor, with the date the letter is needed by', () => {
    const t = letterFor('recommendation', { programme, card, paper: { id: 'letter', n: 2, by: '2027-01-15' }, lang: 'en' });
    assert.match(t.body, /15 January 2027/);
    assert.match(t.body, /Some Programme/);
    assert.match(t.body, /https:\/\/example\.org\/p/);
  });
  test('ask the programme about exactly the unclear rule, in English', () => {
    const t = letterFor('programme', { programme, card, rule: { kind: 'major' }, lang: 'ar' });
    assert.match(t.body, /computer science/);
    assert.match(t.body, /third-year/);
  });
  test('leave blanks for names instead of inventing them', () => {
    assert.match(letterFor('programme', { programme, card, rule: { kind: 'major' }, lang: 'en' }).body, /\[your name\]/);
  });
  test('the question for your own AI carries the rules and the source', () => {
    const q = questionForAi({ programme, card, question: 'Which professor?', result: { rules: [{ state: 'ask', rule: { kind: 'gpa', min: 3.5, scale: 4, quote: 'Minimum GPA 3.5' } }], papers: [] }, lang: 'en' });
    for (const part of ['Which professor?', 'Minimum GPA 3.5', 'https://example.org/p', 'computer science']) assert.ok(q.includes(part), part);
  });
});

test('reads the words out of a Word file', async () => {
  const xml = Buffer.from('<w:document><w:body><w:p><w:r><w:t>Cairo &amp; Giza</w:t></w:r></w:p><w:p><w:r><w:t>GPA</w:t><w:tab/><w:t>3.4</w:t></w:r></w:p></w:body></w:document>');
  const name = Buffer.from('word/document.xml'); const data = zlib.deflateRawSync(xml);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt16LE(name.length, 26);
  const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(8, 10); cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(xml.length, 24); cen.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + name.length, 12); end.writeUInt32LE(30 + name.length + data.length, 16);
  const zip = Buffer.concat([local, name, data, cen, name, end]);
  assert.equal(await docxText(new Uint8Array(zip).buffer), 'Cairo & Giza\nGPA 3.4');
});

test('the reminder rules need nothing else, because the background part gets a plain copy of them', async () => {
  const { readFile } = await import('node:fs/promises');
  assert.doesNotMatch(await readFile(new URL('../public/js/core/plan.js', import.meta.url), 'utf8'), /^import /m);
});

test('a closing day without an hour is a whole day in the calendar', () => {
  const file = calendarFile([{ id: 'kth', title: 'x', at: '2027-01-15T23:59:00+01:00', allDay: true, url: 'https://example.org' }], new Date('2026-12-25'));
  assert.match(file, /DTSTART;VALUE=DATE:20270115\r\nDTEND;VALUE=DATE:20270116/);
  assert.ok(!/DTSTART:/.test(file));
});

describe('answers are kept while nothing changed', () => {
  const p = { id: 'x', kind: 'internship', city: { ar: 'أ', en: 'A' }, what: { ar: 'و', en: 'w' }, name: { ar: 'ن', en: 'n' }, host: 'h', country: 'CH', deadline: '2027-01-21T12:00:00Z', rules: [], papers: [{ id: 'cv' }, { id: 'motivation' }] };
  const state = { lang: 'en', her: false, card: { level: 'bachelor', papers: { cv: true } }, mine: {}, filters: null };
  const at = (s, today = '2027-01-21T11:59:10Z') => makeContext({ state: s, programmes: [p], route: { screen: 'station' }, today: new Date(today) }).results[0];
  test('drawing again does not ask again', () => assert.equal(at(state), at({ ...state, lang: 'ar' }, '2027-01-21T11:59:50Z')));
  test('a new card, a new mark or a passed deadline asks again', () => {
    assert.equal(at(state).verdict, 'papers');
    assert.equal(at({ ...state, mine: { x: { papers: { motivation: true } } } }).verdict, 'on');
    assert.equal(at({ ...state, card: { ...state.card, papers: {} } }).missing.length, 2);
    assert.equal(at(state).gone, false);
    assert.equal(at(state, '2027-01-21T12:00:30Z').gone, true);
  });
});
