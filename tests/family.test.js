import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readPage, readChoices, readCount, titleOf, build, stillTrue } from '../tools/families/erasmus.mjs';
import { MAJORS } from '../public/js/core/majors.js';

const card = (url, name, about) => `<article\n class="ecl-card"><div class="ecl-content-block__title"><a\n  href="${url}"\n class="x"><span\n class="ecl-link__label">${name}</span><span class="icon"></span></a></div><div class="ecl-content-block__description"><p>${about}</p></div></article>`;
const PAGE = `<h2>Projects <span> (200)</span></h2>
 <select name="studies_for_emjmd[]" multiple><option\n value="1008"\n >Agro (AGR)</option><option value="23" >Information Science and Engineering (ENG)</option></select>
 ${card('https://www.emsex.eu/', 'European Master&#039;s in Sexology', 'EMSEX - Project overview<br /><a href="https://erasmus-plus.ec.europa.eu/projects/search/details/101325621">x</a>')}
 ${card('http://ipcv.eu/', 'Image Processing &amp; Computer Vision ai', 'IPCVai - project overview  <a href="https://erasmus-plus.ec.europa.eu/projects/search/details/101127924">x</a>')}
 ${card('https://nowhere.eu/', 'No project number', 'X')}
 ${card('javascript:alert(1)', 'Trick', 'T - project overview https://erasmus-plus.ec.europa.eu/projects/search/details/101000001')}`;

describe('reading the EU list', () => {
  test('takes the name, the address and the project number, and nothing half-read', () => {
    assert.deepEqual(readPage(PAGE), [
      { project: '101325621', name: "European Master's in Sexology", short: 'EMSEX', url: 'https://www.emsex.eu/' },
      { project: '101127924', name: 'Image Processing & Computer Vision ai', short: 'IPCVai', url: 'http://ipcv.eu/' },
    ]);
    assert.equal(readCount(PAGE), 200);
    assert.deepEqual(readChoices(PAGE, 'studies_for'), [['1008', 'Agro (AGR)'], ['23', 'Information Science and Engineering (ENG)']]);
  });
  test('a long official name gets a short title', () => {
    assert.equal(titleOf('Erasmus Mundus Joint Master in Food Innovation and Product Design'), 'Food Innovation and Product Design');
    assert.equal(titleOf("European Master's in Sexology"), 'Sexology');
    assert.equal(titleOf('Quantum Technologies and Engineering Erasmus Mundus Master Plus'), 'Quantum Technologies and Engineering');
    assert.equal(titleOf('EUROPHOTONICS'), 'EUROPHOTONICS');
  });
});

describe('putting the list together', () => {
  const rows = readPage(PAGE);
  const facts = { 101325621: { fields: ['PSY', 'SOC'], countries: ['PT', 'IT'], year: 2026, months: 24 }, 101127924: { fields: ['ENG', 'IT'], countries: ['HU'], year: 2023, months: 24 } };
  const hand = { 101325621: { ar: 'علم الجنس', majors: ['psychology'], closes: '2027-02-28', pay: 'grant', quote: 'application deadline: 28th february 2027.', src: 'https://www.emsex.eu/apply' } };
  test('what was read by hand comes with its sentence; the rest says less', () => {
    const [a, b] = build({ rows, facts, hand, before: [], today: '2026-12-25' });
    assert.deepEqual([a.id, a.title, a.ar, a.closes, a.pay, a.majors], ['em-101325621', 'Sexology', 'علم الجنس', '2027-02-28', 'grant', ['psychology']]);
    assert.ok(a.quote && a.src);
    assert.equal(b.closes, undefined);
    assert.equal(b.pay, 'ask', 'chosen in 2023: four intakes may have ended before 2027');
    assert.ok(b.majors.includes('cs'), 'nobody has read this one, so its field stands in');
    assert.equal(b.url, 'https://ipcv.eu/');
  });
  test('a date without its sentence is not a date', () => {
    const [a] = build({ rows, facts, hand: { 101325621: { ...hand[101325621], quote: '' } }, before: [], today: '2026-12-25' });
    assert.equal(a.closes, undefined);
  });
  test('one that left the EU list stays for whoever saved it, marked as gone', () => {
    const old = { id: 'em-1', name: 'Old', title: 'Old', short: 'OLD', url: 'https://old.eu/', majors: [], countries: [] };
    const out = build({ rows, facts, hand, before: [old], today: '2026-12-25' });
    assert.equal(out.find((r) => r.id === 'em-1').left, '2026-12-25');
    assert.equal(build({ rows, facts, hand, before: [{ ...old, left: '2026-12-01' }], today: '2026-12-25' }).find((r) => r.id === 'em-1').left, '2026-12-01');
  });
  test('what was read last winter is not believed the next autumn', () => {
    const [a] = build({ rows, facts, hand, read: '2026-12-25', before: [], today: '2027-08-20' });
    assert.deepEqual([a.closes, a.quote, a.src, a.pay], [undefined, undefined, undefined, 'grant']);
    assert.equal(a.ar, 'علم الجنس', 'what it teaches does not change with the year');
    const [b] = build({ rows, facts, hand: { 101325621: { ...hand[101325621], read: '2027-08-18' } }, read: '2026-12-25', before: [], today: '2027-08-20' });
    assert.equal(b.closes, '2027-02-28', 'one that was read again keeps its own day');
  });
  test('a page that suddenly lists far fewer is a broken page, not news', () => {
    const before = Array.from({ length: 10 }, (_, i) => ({ id: `em-${i}`, name: 'x' }));
    assert.throws(() => build({ rows, facts, hand, before, today: '2026-12-25' }), /only 2/);
  });
  test('a sentence that is gone from its page takes its date with it; a page that will not open does not', () => {
    const page = '<p>Application deadline: <b>28th February 2027</b>. Good luck to every applicant.</p>'.padEnd(600, ' a');
    assert.equal(stillTrue(hand[101325621], page), true);
    assert.equal(stillTrue(hand[101325621], page.replace('28th', '10th')), false);
    assert.equal(stillTrue(hand[101325621], null), true);
    assert.equal(stillTrue(hand[101325621], '<p>Just a moment... checking your browser</p>'.padEnd(900, ' b')), true);
  });
});

const { updated, families } = JSON.parse(fs.readFileSync(new URL('../public/data/families.json', import.meta.url), 'utf8'));
const handRead = JSON.parse(fs.readFileSync(new URL('../tools/families/erasmus.json', import.meta.url), 'utf8')).read;
const roundOf = (day) => (day.slice(5) >= '08-15' ? Number(day.slice(0, 4)) : Number(day.slice(0, 4)) - 1);
describe('the list we ship', () => {
  const rides = families.find((f) => f.id === 'erasmus-mundus').rides;
  test('is whole, and every ride can be followed to its own page', () => {
    assert.ok(rides.filter((r) => !r.left).length >= 100, `${rides.length}`);
    assert.equal(new Set(rides.map((r) => r.id)).size, rides.length);
    for (const r of rides) {
      assert.match(r.url, /^https:\/\//, r.id);
      assert.ok(r.name && r.title && r.short, r.id);
      assert.ok(r.majors.length && r.majors.every((m) => MAJORS.has(m)), `${r.id} ${r.majors}`);
      assert.ok(['grant', 'waiver', 'self', 'ask'].includes(r.pay), r.id);
      for (const c of r.countries) assert.match(c, /^[A-Z]{2}$/);
    }
  });
  test('every closing date has its sentence and its page', () => {
    const dated = rides.filter((r) => r.closes);
    // From the middle of August until someone reads the pages again, hardly any date is known, and that is right.
    if (roundOf(updated) === roundOf(handRead)) assert.ok(dated.length >= 100, `${dated.length}`);
    for (const r of dated) { assert.match(r.closes, /^20\d\d-\d\d-\d\d$/); assert.ok(r.quote.split(' ').length <= 30, r.id); assert.match(r.src, /^https?:\/\//); }
  });
  test('whoever says there are no scholarships shows where it is written', () => {
    for (const r of rides.filter((x) => ['self', 'waiver'].includes(x.pay))) assert.ok(r.payQuote && r.paySrc, r.id);
  });
});
