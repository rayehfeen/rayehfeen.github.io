// What the site may say about a date: a day, an opening, a closed round, or that their page gives none.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { judge, roughly } from '../public/js/core/check.js';
import { nextStep } from '../public/js/core/plan.js';
import { opinionOf } from '../public/js/core/opinion.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { plate } from '../public/js/ui/bits.js';
import { shortDate } from '../public/js/ui/words.js';
import { closing } from '../public/js/ui/checkpoint.js';
import { dueReminders } from '../public/js/core/plan.js';
import { waiting } from '../public/js/ui/reminders.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const today = new Date('2026-12-31T09:00:00Z');
const card = { level: 'school', finish: 2027, nationality: 'EG', study: 'EG', age: 17, languages: ['ar', 'en'], papers: {} };
const ride = (over) => ({
  id: 'x', kind: 'bachelor', city: { ar: 'القاهرة', en: 'Cairo' }, what: { ar: 'منحة', en: 'A scholarship' }, name: { ar: 'منحة', en: 'A scholarship' }, host: 'Host', country: 'EG', scene: 'cairo', checked: '2026-12-30',
  apply: 'https://example.org', sources: { main: 'https://example.org' }, deadline: null, deadlineFrom: { quote: null, src: 'main' }, length: { ar: '٤ سنين', en: '4 years' }, wants: [], rules: [{ kind: 'level', in: ['school'], quote: 'q', src: 'main' }], papers: [], paperless: { quote: 'No documents are needed.', src: 'main' },
  fare: Object.fromEntries(['housing', 'travel', 'living', 'fees'].map((k) => [k, { who: 'unknown', text: { ar: 'مش مكتوب', en: 'Not stated' }, quote: null, src: 'main' }])),
  window: { ar: 'بعد نتيجة الثانوية', en: 'After the Thanaweya results' }, ...over,
});
const see = (p, lang = 'en') => String(screenOf(makeContext({ state: { lang, her: false, card, mine: {}, filters: null }, programmes: [p], route: { screen: 'check', id: 'x' }, ui: {}, today })));

describe('a page that gives no date', () => {
  test('is something to ask about, never "open all year"', () => {
    const r = judge(ride({ round: 'undated' }), card, {}, today);
    assert.deepEqual([r.gone, r.notOpenYet, r.unsure, r.opens], [false, false, true, null]);
    const page = see(ride({ round: 'undated' }));
    assert.match(page, /Their page doesn&#39;t give a date/);
    assert.match(page, /After the Thanaweya results/);
    assert.doesNotMatch(page, /All year|opened over a month ago/);
    assert.match(see(ride({ round: 'undated' }), 'ar'), /صفحتهم مش كاتبة ميعاد/);
  });
  test('a round their page calls closed is closed, whatever the calendar says', () => {
    const r = judge(ride({ round: 'shut' }), card, {}, today);
    assert.deepEqual([r.gone, r.notOpenYet, r.unsure, r.opens], [true, false, false, null]);
  });
  test('nobody is told to apply today to something without a date', () => {
    const list = [judge(ride({ round: 'undated' }), card, {}, today)];
    assert.notEqual(nextStep(list, {})?.kind, 'apply');
  });
});

describe('a ride with several rounds', () => {
  const rounds = ride({ window: undefined, calls: [['2026-12-22', '2027-01-17'], ['2027-04-06', '2027-05-06']] });
  const on = (day, p = rounds) => judge(p, card, {}, new Date(`${day}T09:00:00Z`));
  test('shows the round that is running, then the next one, and at the end the last day there was', () => {
    const now = on('2026-12-31');
    assert.deepEqual([now.programme.deadline.slice(0, 10), now.programme.noHour, now.gone, now.notOpenYet], ['2027-01-17', true, false, false]);
    const between = on('2027-02-01');
    assert.deepEqual([between.programme.deadline.slice(0, 10), between.opens, between.notOpenYet, between.gone], ['2027-05-06', '2027-04-06', true, false]);
    assert.equal(on('2027-04-20').programme.deadline.slice(0, 10), '2027-05-06');
    const over = on('2027-06-01');
    assert.deepEqual([over.gone, over.programme.deadline.slice(0, 10)], [true, '2027-05-06']);
  });
  test('its last day still counts, to the end', () => assert.equal(on('2027-01-17').gone, false));
  test('keeps its own words when they never named exact days', () => {
    const about = ride({ calls: [['2027-02-01', '2027-02-28']], window: { ar: 'في فبراير', en: 'In February' } });
    assert.equal(on('2026-12-31', about).programme.deadline, null);
    assert.match(see(about), /In February/);
  });
  test('can know the days of this round and only the season of the next', () => {
    const p = ride({ exact: true, calls: [['2026-09-11', '2027-01-06'], ['2027-09-10', null]], window: { ar: 'بيفتح في سبتمبر كل سنة', en: 'Opens every September' } });
    assert.equal(on('2026-12-31', p).programme.deadline.slice(0, 10), '2027-01-06');
    const later = on('2027-02-01', p);
    assert.deepEqual([later.programme.deadline, later.programme.window.en, later.notOpenYet], [null, 'Opens every September', true]);
  });
  test('is reminded of like any other', () => {
    const items = waiting({ lang: 'en', mine: { x: { saved: true } } }, [rounds], new Date('2027-01-15T09:00:00Z'));
    assert.deepEqual(dueReminders(items, [], new Date('2027-01-15T09:00:00Z')).map((i) => i.left), [2]);
  });
});

describe('a page that names no opening day', () => {
  const coder = { nationality: 'EG', study: 'EG', languages: ['ar', 'en'], major: 'cs', level: 'bachelor', year: 3, finish: 2028, age: 21, gpa: { value: 3.4, scale: 4 }, papers: { cv: true, transcript: true, letters: 1 } };
  const rough = programmes.filter((p) => { const r = judge(p, null, {}, today); return r.notOpenYet && roughly(r.programme); });
  test('never gets one from us, on any screen of that ride', () => {
    assert.ok(rough.length > 15);
    for (const lang of ['ar', 'en']) for (const p of rough) for (const screen of ['check', 'ask', 'compare']) {
      const c = makeContext({ state: { lang, her: false, card: coder, mine: {}, compare: [p.id, 'cs50'], filters: null }, programmes, route: { screen, id: p.id }, ui: {}, today });
      const r = c.results.find((x) => x.programme.id === p.id);
      if (!r) continue;
      const day = shortDate(r.opens, lang);
      assert.ok(r.programme.window[lang].includes(day) || !String(screenOf(c)).includes(day), `${screen} ${p.id} ${lang}: ${day}`);
    }
  });
});

describe('every ride in the data', () => {
  // The site is read for years and the data is written once: no date in it may leave a screen with nothing to say.
  const days = Array.from({ length: 26 }, (_, i) => new Date(Date.UTC(2026, 11 + i, 31 - 3 * (i % 9), 9)));
  test('has something to say on any day of the next two years', () => {
    for (const day of days) {
      const c = makeContext({ state: { lang: 'en', her: false, card, mine: {}, filters: null }, programmes: [], route: { screen: 'station' }, ui: {}, today: day });
      for (const p of programmes) {
        const r = judge(p, null, {}, day);
        assert.ok(plate(c, r).big && closing(c, r).line, `${p.id} on ${day.toISOString().slice(0, 10)}`);
      }
    }
  });
  test('is only called open all year when its page gives no round at all', () => {
    for (const day of days) for (const p of programmes) if (p.calls || p.opens || p.round) assert.ok(p.window || judge(p, null, {}, day).programme.deadline, p.id);
  });
  test('says it in words when one of its rounds has no last day', () => {
    for (const p of programmes) if (p.calls?.some(([, to]) => !to)) assert.ok(p.window, p.id);
  });
  test('with words in place of a day says why: its calls, a closed round, or a page without a date', () => {
    for (const p of programmes) if (p.window) assert.ok(p.calls?.length || ['undated', 'shut'].includes(p.round), p.id);
  });
  test('and only a page without a date may have no sentence about it', () => {
    for (const p of programmes) if (!p.blocked && !p.deadlineFrom?.quote && !p.deadlineFrom?.ours) assert.equal(p.round, 'undated', p.id);
    for (const p of programmes) if (p.round) assert.ok(!p.deadline && !p.calls && p.window, p.id);
  });
});

describe('an opening day their page names itself', () => {
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const named = (p) => {
    const [year, month, d] = p.opens.split('-').map(Number);
    const q = [p.deadlineFrom, p.opensFrom].map((x) => x?.quote ?? '').join(' ');
    return new RegExp(`(?<!\\d)(?:${d} ${MONTHS[month - 1]}|${MONTHS[month - 1]} ${d}(?!\\d))`).test(q) && q.includes(String(year));
  };
  test('is marked when their sentence holds it, and only then', () => {
    for (const p of programmes) if (p.window && p.opens) assert.equal(Boolean(p.window.day), named(p), `${p.id} opens ${p.opens}`);
  });
  test('stands on the board as a day, and a month we only expect does not', () => {
    const wait = { opens: '2027-01-04' };
    const words = { ar: 'بيفتح ٤ يناير', en: 'Opens 4 January' };
    const board = (p) => String(screenOf(makeContext({ state: { lang: 'en', her: false, card, mine: {}, filters: null }, programmes: [p], route: { screen: 'times' }, ui: {}, today })));
    assert.doesNotMatch(board(ride({ ...wait, window: { ...words, day: true } })), /out-d rough/);
    assert.match(board(ride({ ...wait, window: words })), /out-d rough/);
  });
  test('is said as a day by the conductor too', () => {
    const p = (day) => judge(ride({ opens: '2027-01-04', window: { ar: 'بيفتح', en: 'Opens', ...(day && { day: true }) } }), card, {}, today);
    const said = (r) => opinionOf({ card, about: null, programme: r.programme, result: r, today }).first.rough;
    assert.equal(said(p(true)), false);
    assert.equal(said(p(false)), true);
  });
});
