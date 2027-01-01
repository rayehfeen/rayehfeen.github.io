// The departures: how long a ride still stands here, which one leaves next, and what the whole timetable looks like.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { timeLeft, nextOut, timetable, leavingWithin } from '../public/js/core/times.js';
import { daysLeft } from '../public/js/core/plan.js';
import { judge, roughly } from '../public/js/core/check.js';
import { needsAsking } from '../public/js/core/ask.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { EMPTY_FILTERS } from '../public/js/core/browse.js';
import { leftWords, countWords, shortDate, num } from '../public/js/ui/words.js';
import { tick } from '../public/js/ui/clock.js';
import { homePage } from '../tools/site.mjs';
import { SETTINGS } from '../public/js/settings.js';

// The days here are told from a phone in Cairo, wherever the tests run.
process.env.TZ = 'Africa/Cairo';

const { programmes, updated } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const now = new Date('2026-12-31T10:00:00+02:00');
const coder = { nationality: 'EG', study: 'EG', languages: ['ar', 'en'], major: 'cs', level: 'bachelor', year: 3, finish: 2028, age: 21, gpa: { value: 3.4, scale: 4 }, papers: { cv: true, transcript: true, letters: 1 } };
const pupil = { nationality: 'EG', study: 'EG', languages: ['ar', 'en'], level: 'school', finish: 2027, age: 17, gpa: { value: 93, scale: 100 }, papers: {} };
const r = (id, over = {}) => ({ verdict: 'on', gone: false, notOpenYet: false, unsure: false, opens: null, ...over, programme: { id, kind: 'course', deadline: null, ...over.programme } });
const at = (deadline, noHour) => ({ programme: { deadline, noHour } });

describe('how long is left', () => {
  test('to the minute when their page gives an hour', () => {
    assert.deepEqual(timeLeft({ deadline: '2027-01-04T17:12:30+02:00' }, now), { days: 4, hours: 7, minutes: 12 });
    assert.deepEqual(timeLeft({ deadline: '2026-12-31T10:00:59+02:00' }, now), { days: 0, hours: 0, minutes: 0 });
  });
  test('in days only when their page gives no hour: the hour in our file is ours', () => {
    assert.deepEqual(timeLeft({ deadline: '2027-01-04T23:59:00+02:00', noHour: true }, now), { days: 4 });
    assert.deepEqual(timeLeft({ deadline: '2026-12-31T23:59:00+02:00', noHour: true }, now), { days: 0 });
  });
  test('nothing to count without a date, or after it', () => {
    assert.equal(timeLeft({ deadline: null }, now), null);
    assert.equal(timeLeft({ deadline: '2026-12-31T09:59:00+02:00' }, now), null);
  });
  test('said the way people say it', () => {
    assert.equal(countWords({ days: 4, hours: 7, minutes: 12 }, 'ar'), '٤ أيام و٧ ساعات و١٢ دقيقة');
    assert.equal(countWords({ days: 1, hours: 2, minutes: 1 }, 'ar'), 'يوم وساعتين ودقيقة');
    assert.equal(countWords({ days: 2, hours: 0, minutes: 3 }, 'ar'), 'يومين و٣ دقايق');
    assert.equal(countWords({ days: 0, hours: 1, minutes: 2 }, 'ar'), 'ساعة ودقيقتين');
    assert.equal(countWords({ days: 12, hours: 11, minutes: 0 }, 'ar'), '١٢ يوم و١١ ساعة');
    assert.equal(countWords({ days: 4, hours: 7, minutes: 12 }, 'en'), '4 days, 7 hours and 12 minutes');
    assert.equal(countWords({ days: 1, hours: 1, minutes: 1 }, 'en'), '1 day, 1 hour and 1 minute');
    assert.equal(countWords({ days: 0, hours: 0, minutes: 0 }, 'en'), 'less than a minute');
    assert.equal(countWords({ days: 0, hours: 0, minutes: 0 }, 'ar'), 'أقل من دقيقة');
  });
  test('the last day is called the last day, and hours show once a day is not left', () => {
    const say = (p, lang) => leftWords(p, lang, now);
    assert.equal(say({ deadline: '2026-12-31T23:59:00+02:00', noHour: true }, 'ar'), 'النهارده آخر يوم');
    assert.equal(say({ deadline: '2026-12-31T23:59:00+02:00', noHour: true }, 'en'), 'Last day today');
    assert.equal(say({ deadline: '2027-01-01T23:59:00+02:00', noHour: true }, 'ar'), 'بكرة آخر يوم');
    assert.equal(say({ deadline: '2027-01-01T23:59:00+02:00', noHour: true }, 'en'), 'Last day tomorrow');
    assert.equal(say({ deadline: '2026-12-31T17:30:00+02:00' }, 'ar'), 'فاضل ٧ ساعات');
    assert.equal(say({ deadline: '2026-12-31T17:30:00+02:00' }, 'en'), '7 hours left');
    assert.equal(say({ deadline: '2026-12-31T10:30:00+02:00' }, 'ar'), 'فاضل ٣٠ دقيقة');
    assert.equal(say({ deadline: '2027-01-04T17:12:00+02:00' }, 'ar'), 'فاضل ٤ أيام');
    assert.equal(say({ deadline: null }, 'ar'), '');
  });
});

describe('the next one out', () => {
  const soon = r('soon', { verdict: 'ask', programme: { deadline: '2027-01-02T12:00:00+02:00' } });
  const mine = r('mine', { verdict: 'papers', programme: { deadline: '2027-01-09T12:00:00+02:00' } });
  const later = r('later', { programme: { deadline: '2027-01-20T12:00:00+02:00' } });
  test('is the one that leaves first, even when it still has a question', () => assert.equal(nextOut([later, soon, mine], now).programme.id, 'soon'));
  const waits = (id, opens) => r(id, { notOpenYet: true, opens, programme: { deadline: '2027-01-02T12:00:00+02:00' } });
  test('while nothing is leaving, the first one to open', () => {
    assert.equal(nextOut([waits('w2', '2027-02-05'), waits('w1', '2027-01-05')], now).programme.id, 'w1');
    assert.equal(nextOut([waits('w1', '2027-01-01'), later], now).programme.id, 'later');
  });
  test('never one that has left, is not for them, or has no date', () => {
    assert.equal(nextOut([r('b', { gone: true, programme: { deadline: '2026-12-01T12:00:00+02:00' } }), r('c'), r('d', { verdict: 'no', programme: { deadline: '2027-01-02T12:00:00+02:00' } })], now), null);
  });
});

describe('the timetable', () => {
  const list = [
    r('feb', { programme: { deadline: '2027-02-10T12:00:00+02:00' } }), r('week', { programme: { deadline: '2027-01-05T12:00:00+02:00' } }), r('jan', { programme: { deadline: '2027-01-20T12:00:00+02:00' } }), r('today', { programme: { deadline: '2026-12-31T23:59:00+02:00', noHour: true } }),
    r('always'), r('words', { programme: { window: { ar: 'في الربيع', en: 'In spring' }, round: 'undated' }, unsure: true }), r('opens', { notOpenYet: true, opens: '2027-01-10', programme: { deadline: '2027-01-30T23:59:00+02:00', noHour: true } }), r('opens-first', { notOpenYet: true, opens: '2027-01-04' }),
    r('left', { gone: true, programme: { deadline: '2026-11-01T12:00:00+02:00' } }), r('left-later', { gone: true, programme: { deadline: '2026-12-01T12:00:00+02:00' } }),
  ];
  const t = timetable(list, now);
  const ids = (key) => t.find((p) => p.key === key)?.rows.map((x) => x.programme.id);
  test('this week first, then month by month, each in the order it leaves', () => {
    assert.deepEqual(t.map((p) => p.key), ['week', '2027-01', '2027-02', 'soon', 'always', 'ask', 'left']);
    assert.deepEqual(ids('week'), ['today', 'week']);
    assert.deepEqual(ids('2027-01'), ['jan']);
  });
  test('what has not opened waits by the day it opens', () => assert.deepEqual(ids('soon'), ['opens-first', 'opens']));
  test('open all year and "they never said" are two different things', () => { assert.deepEqual(ids('always'), ['always']); assert.deepEqual(ids('ask'), ['words']); });
  test('the ones that left are last, the latest first', () => assert.deepEqual(ids('left'), ['left-later', 'left']));
  test('every ride in the data stands in exactly one place, on any day', () => {
    for (const day of ['2026-12-31', '2027-02-15', '2027-06-01', '2027-11-20']) {
      const today = new Date(`${day}T09:00:00Z`);
      const all = programmes.map((p) => judge(p, null, {}, today));
      const seen = timetable(all, today).flatMap((p) => p.rows.map((x) => x.programme.id));
      assert.equal(seen.length, all.length, day);
      assert.equal(new Set(seen).size, all.length, day);
    }
  });
  test('counts what leaves within a week', () => assert.equal(leavingWithin(list, 7, now).length, 2));
});

const draw = (card, screen, over = {}, today = now) => { const c = makeContext({ state: { lang: 'ar', her: false, card, mine: {}, filters: null, ...over }, programmes, route: { screen }, ui: {}, today }); return { c, page: String(screenOf(c)) }; };
describe('on the station', () => {
  for (const [who, card] of [['a student', coder], ['a pupil', pupil]]) for (const lang of ['ar', 'en']) {
    test(`${who} sees the next one out and how long is left (${lang})`, () => {
      const { c, page } = draw(card, 'station', { lang });
      const next = nextOut(c.visible, now);
      const sign = page.match(/<a class="outnext".*?<\/a>/s)[0];
      assert.ok(sign.includes(`href="#/check/${next.programme.id}"`));
      assert.ok(sign.includes(next.programme.city[lang]));
      assert.ok(!next.notOpenYet && sign.includes(next.programme.noHour ? leftWords(next.programme, lang, now) : countWords(timeLeft(next.programme, now), lang)), sign);
      assert.match(page, /href="#\/times"/);
    });
  }
  test('the sign follows the lines the student picked', () => {
    const { c, page } = draw(coder, 'station', { filters: { ...EMPTY_FILTERS, kinds: ['internship'] } });
    const next = nextOut(c.visible.filter((x) => x.programme.kind === 'internship'), now);
    assert.ok(page.match(/<a class="outnext".*?<\/a>/s)[0].includes(`#/check/${next.programme.id}"`));
  });
  test('a line where nothing has opened yet says which one opens first, without a countdown', () => {
    const { c, page } = draw(coder, 'station', { filters: { ...EMPTY_FILTERS, kinds: ['masters'] } });
    const next = nextOut(c.visible.filter((x) => x.programme.kind === 'masters'), now);
    const sign = page.match(/<a class="outnext".*?<\/a>/s)[0];
    assert.ok(next.notOpenYet && sign.includes(`#/check/${next.programme.id}"`));
    assert.match(sign, /أول واحد هيفتح/);
    assert.doesNotMatch(sign, /data-until/);
  });
  test('nothing leaving, no sign and no empty strip', () => {
    const c = makeContext({ state: { lang: 'ar', her: false, card: coder, mine: {}, filters: null }, programmes: programmes.filter((p) => p.id === 'cs50'), route: { screen: 'station' }, ui: {}, today: now });
    assert.doesNotMatch(String(screenOf(c)), /outnext/);
  });
});

describe('the departures screen', () => {
  test('asks who you are first, like every screen that names rides', () => assert.equal(needsAsking('times', { card: null }), true));
  for (const [who, card] of [['a student', coder], ['a pupil', pupil]]) for (const lang of ['ar', 'en']) {
    test(`${who} finds every ride that suits them once, with its day (${lang})`, () => {
      const { c, page } = draw(card, 'times', { lang });
      assert.match(page, /on-times/);
      const fits = c.visible.filter((x) => x.verdict !== 'no');
      for (const x of fits) assert.equal(page.split(`data-key="tt-${x.programme.id}"`).length, 2, x.programme.id);
      for (const x of c.visible.filter((y) => y.verdict === 'no')) assert.ok(!page.includes(`data-key="tt-${x.programme.id}"`), x.programme.id);
      assert.doesNotMatch(page, /undefined|\[object|NaN|>null</);
    });
  }
  test('keeps to one line when the student picked one', () => {
    const { c, page } = draw(coder, 'times', { filters: { ...EMPTY_FILTERS, kinds: ['contest'] } });
    for (const x of c.visible.filter((y) => y.verdict !== 'no')) assert.equal(page.includes(`data-key="tt-${x.programme.id}"`), x.programme.kind === 'contest', x.programme.id);
  });
  test('a page that names no opening day never gets one from us: not on the board, the sign, or the road of saved rides', () => {
    const rough = programmes.map((p) => judge(p, coder, {}, now)).filter((x) => x.notOpenYet && roughly(x.programme) && x.verdict !== 'no');
    assert.ok(rough.length > 5);
    for (const lang of ['ar', 'en']) {
      const { page } = draw(coder, 'times', { lang });
      const mine = Object.fromEntries(rough.map((x) => [x.programme.id, { saved: true }]));
      const trips = draw(coder, 'trips', { lang, mine }).page;
      for (const x of rough) {
        const row = page.split(`data-key="tt-${x.programme.id}"`)[1].split('</a>')[0];
        const day = shortDate(x.opens, lang);
        const told = x.programme.window[lang];
        assert.ok(row.includes(told.replaceAll("'", '&#39;')), x.programme.id);
        assert.ok(!row.replace(told.replaceAll("'", '&#39;'), '').includes(`<b>${num(Number(x.opens.slice(8)), lang)}</b>`), `${x.programme.id} is given a day`);
        const stop = trips.split(`data-key="road-${x.programme.id}"`)[1].split('</a>')[0];
        assert.ok(told.includes(day) || !stop.includes(day), `${x.programme.id} is given a day on the road`);
        assert.doesNotMatch(stop, /<small>/, x.programme.id);
      }
      const one = rough.find((x) => !x.programme.window.en.includes(shortDate(x.opens, 'en')));
      const c = makeContext({ state: { lang, her: false, card: coder, mine: {}, filters: null }, programmes: programmes.filter((p) => p.id === one.programme.id), route: { screen: 'station' }, ui: {}, today: now });
      const sign = String(screenOf(c)).match(/<a class="outnext".*?<\/a>/s)[0];
      assert.ok(!sign.includes(shortDate(one.opens, lang)), sign);
    }
  });
  test('the Erasmus line takes one row, not two hundred', async () => {
    const { expand } = await import('../public/js/core/family.js');
    const { families } = JSON.parse(fs.readFileSync(new URL('../public/data/families.json', import.meta.url), 'utf8'));
    const c = makeContext({ state: { lang: 'ar', her: false, card: { ...coder, level: 'graduate', graduated: '2026-07' }, mine: {}, filters: null }, programmes: [...programmes, ...expand(programmes, families, now)], route: { screen: 'times' }, ui: {}, today: now });
    const page = String(screenOf(c));
    assert.equal(page.split('href="#/line/').length, 2);
  });
});

describe('on the ride itself', () => {
  const see = (id, today, lang = 'ar') => String(screenOf(makeContext({ state: { lang, her: false, card: coder, mine: {}, filters: null }, programmes, route: { screen: 'check', id }, ui: {}, today })));
  const timed = programmes.find((p) => p.deadline && !p.noHour && new Date(p.deadline) > now && new Date(p.deadline) - now < 25 * 86400e3);
  test('the time left is written to the minute only when their page gives the hour', () => {
    const page = see(timed.id, now);
    assert.ok(page.includes(countWords(timeLeft(timed, now), 'ar')), timed.id);
    const day = programmes.find((p) => p.noHour && p.deadline && new Date(p.deadline) > now);
    assert.doesNotMatch(see(day.id, now).match(/<p class="when .*?<\/p>/s)[0], /ساع|دقي/);
  });
});

describe('the clock', () => {
  const spot = (until, over = {}) => ({ dataset: { until, ...over }, textContent: '' });
  test('writes the new time on every sign, and says when one has left', () => {
    const a = spot('2027-01-04T17:12:00+02:00');
    const b = spot('2026-12-31T09:00:00+02:00');
    assert.equal(tick([a], 'ar', now), false);
    assert.equal(a.textContent, '٤ أيام و٧ ساعات و١٢ دقيقة');
    assert.equal(tick([a, b], 'ar', now), true, 'one has left, so the screen has to be drawn again');
  });
});

describe('the front page', () => {
  const page = (lang) => homePage({ lang, settings: SETTINGS, programmes, rides: [], updated, fresh: null, today: now });
  test('says how many leave this week, and names none of them before the questions', () => {
    const open = programmes.map((p) => judge(p, null, {}, now)).filter((x) => x.programme.kind !== 'phd');
    const week = leavingWithin(open, 7, now);
    assert.ok(week.length > 2);
    const sign = page('en').match(/<p class="leaving".*?<\/p>/s)[0];
    assert.ok(sign.includes(String(week.length)), sign);
    for (const x of week) assert.ok(!page('en').includes(x.programme.name.en), x.programme.id);
  });
  test('counts a ride with several rounds by the round that matters today', () => {
    const page2 = homePage({ lang: 'en', settings: SETTINGS, programmes: programmes.map((p) => (p.calls ? { ...p, calls: [['2026-01-01', '2026-02-01']], window: undefined, round: undefined } : p)), rides: [], updated, fresh: null, today: now });
    const n = (s) => Number(s.match(/of the (\d+)|out of the (\d+)/)?.slice(1).find(Boolean));
    assert.ok(n(page2) < n(page('en')), 'a programme whose rounds are all over is not counted as open');
  });
});

describe('the days left and the date agree', () => {
  const left = (now, deadline) => daysLeft(deadline, new Date(now));
  test('from the first to the fifteenth is fourteen days, at any hour', () => {
    for (const h of ['00:10', '04:00', '12:00', '23:50']) assert.equal(left(`2027-01-01T${h}:00+02:00`, '2027-01-15T23:59:00-05:00'), 14, h);
  });
  test('tomorrow is one, today is none', () => {
    assert.equal(left('2027-01-01T01:00:00+02:00', '2027-01-02T23:59:00+02:00'), 1);
    assert.equal(left('2027-01-01T01:00:00+02:00', '2027-01-01T23:59:00+02:00'), 0);
  });
  test('a page with no hour: today, tomorrow, then numbers', () => {
    const say = (now) => leftWords({ deadline: '2027-01-03T23:59:00+03:00', noHour: true }, 'en', new Date(now));
    assert.equal(say('2027-01-03T09:00:00+02:00'), 'Last day today');
    for (const h of ['00:30', '12:00', '23:30']) { assert.equal(say(`2027-01-02T${h}:00+02:00`), 'Last day tomorrow', h); assert.equal(say(`2027-01-01T${h}:00+02:00`), '2 days left', h); }
  });
  test('the words say the same number as the day', () => {
    assert.equal(leftWords({ deadline: '2027-01-15T23:59:00-05:00' }, 'en', new Date('2027-01-01T04:00:00+02:00')), '14 days left');
    assert.equal(leftWords({ deadline: '2027-01-03T23:59:00+03:00' }, 'en', new Date('2027-01-01T04:00:00+02:00')), '2 days left');
  });
});
