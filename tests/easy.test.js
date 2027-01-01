// What a new student meets after the questions: never an empty station because of how a wish was asked.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { EMPTY_FILTERS, applyFilters, cleanFilters } from '../public/js/core/browse.js';
import { finish, draftFrom, stillPossible } from '../public/js/core/ask.js';
import { money, moneyFits } from '../public/js/core/money.js';
import { nextOut } from '../public/js/core/times.js';
import { picks, arrivals, fitOf } from '../public/js/core/steer.js';
import { judge } from '../public/js/core/check.js';
import { reason } from '../public/js/ui/words.js';
import { askView, freshUi } from '../public/js/ui/ask.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const now = new Date('2027-01-01T10:00:00+02:00');
const engineer = { nationality: 'EG', study: 'EG', languages: ['ar', 'en'], major: 'mechanical-eng', level: 'bachelor', year: 3, finish: 2029, age: 20, gpa: { value: 3.2, scale: 4 }, papers: { letters: 0 } };
const draft = (over) => ({ ...draftFrom({ card: engineer, filters: { ...EMPTY_FILTERS } }), ...over });
const station = (filters, lang = 'ar', card = engineer) => { const c = makeContext({ state: { lang, her: false, card, mine: {}, filters }, programmes, route: { screen: 'station' }, ui: {}, today: now }); return { c, page: String(screenOf(c)) }; };
const idsIn = (html) => [...html.matchAll(/href="#\/check\/([\w-]+)"/g)].map((m) => m[1]);

describe('who pays is a wish, and it puts rides in order without hiding any', () => {
  const { filters } = finish(draft({ goals: ['research'], money: 'full' }));
  test('the answer is kept as a wish, and the filter above the rides stays open', () => assert.deepEqual([filters.wish, filters.money], ['full', 'any']));
  test('an engineer after research sees it all, and the ones that pay everything stand first', () => {
    const { c, page } = station(filters);
    const open = applyFilters(c.visible.filter((r) => !r.gone && r.verdict !== 'no'), { ...EMPTY_FILTERS, kinds: ['research'] });
    const shown = new Set(idsIn(page));
    for (const r of open) assert.ok(shown.has(r.programme.id), r.programme.id);
    const full = open.filter((r) => money(r.programme) === 'full' && !r.notOpenYet).map((r) => r.programme.id);
    const results = page.slice(page.indexOf('id="results"'));
    const other = results.indexOf('data-part="partly"');
    assert.ok(full.length && other > 0);
    for (const id of full) assert.ok(results.indexOf(`#/check/${id}"`) < other, id);
  });
  test('each of the others says what it pays, under a heading that says so', () => {
    for (const lang of ['ar', 'en']) assert.match(station(filters, lang).page, lang === 'ar' ? /مش مغطيين كل حاجة/ : /Not everything covered/);
  });
  test('when nothing pays everything, the page says it and still shows what there is', () => {
    const { page } = station(finish(draft({ goals: ['course'], money: 'full' })).filters);
    assert.match(page, /مفيش منحة كاملة/);
    assert.ok(idsIn(page.slice(page.indexOf('id="results"'))).length > 3);
  });
  test('the count under the questions does not fall because of the wish', () => {
    const count = (m) => stillPossible(programmes, draft({ goals: ['internship'], money: m }), now).length;
    assert.equal(count('full'), count('any'));
  });
  test('the strict filter above the rides is still there for who wants it', () => {
    const { c } = station({ ...EMPTY_FILTERS });
    assert.ok(applyFilters(c.visible, { ...EMPTY_FILTERS, money: 'full' }).every((r) => moneyFits(money(r.programme), 'full')));
  });
  test('whoever answered before this change gets the wish too, and the questions remember it', () => {
    const old = cleanFilters({ kinds: ['internship'], regions: [], countries: [], money: 'full', verdicts: [], text: '' }, programmes);
    assert.deepEqual([old.wish, old.money], ['full', 'any']);
    assert.equal(draftFrom({ card: engineer, filters: old }).money, 'full');
    const chosen = cleanFilters({ ...EMPTY_FILTERS, wish: 'any', money: 'full' }, programmes);
    assert.deepEqual([chosen.wish, chosen.money], ['any', 'full']);
  });
});

describe('few rides left', () => {
  test('the station offers to drop the choice that hides the most', () => {
    const few = { ...EMPTY_FILTERS, kinds: ['internship'], countries: ['CH'] };
    const { c, page } = station(few);
    const left = applyFilters(c.visible.filter((r) => !r.gone && r.verdict !== 'no'), few).length;
    assert.ok(left > 0 && left <= 3, String(left));
    assert.match(page, /class="nudge"/);
    assert.match(page, /data-do="drop" data-field="places"/);
  });
});

describe('the next one out is really the next one', () => {
  const r = (id, verdict, deadline) => ({ verdict, gone: false, notOpenYet: false, programme: { id, deadline } });
  test('a ride with a question that leaves first is the next one', () => assert.equal(nextOut([r('march', 'papers', '2027-03-01T23:59:00+01:00'), r('week', 'ask', '2027-01-08T23:59:00+01:00')], now).programme.id, 'week'));
});

describe('"just in" fits the student', () => {
  const ad = (over) => ({ id: over.title, kind: 'scholarship', org: 'News', fields: [], url: 'https://example.org', posted: '2026-12-31', seen: '2026-12-31', news: true, ...over });
  const filters = { ...EMPTY_FILTERS };
  const fresh = (items) => arrivals(items, { card: engineer, filters, today: now });
  const open = station(filters).c.visible.filter((r) => !r.gone && r.verdict !== 'no');
  test('an ad in their own field goes before one that names no field', () => {
    const list = fresh([ad({ title: 'Theories of Architecture Fellowship Program' }), ad({ title: 'Mechanical Engineering Scholarship', fields: ['engineering'] })]);
    assert.equal(picks(open, list).find((x) => x.why === 'new').item.title, 'Mechanical Engineering Scholarship');
  });
  test('an ad that names a subject that is not theirs is not offered first', () => assert.ok(!picks(open, fresh([ad({ title: 'Theories of Architecture Fellowship Program' })])).some((x) => x.why === 'new')));
  test('an ad open to every subject still can be', () => assert.ok(picks(open, fresh([ad({ title: 'Government Scholarship for All Majors 2027' })])).some((x) => x.why === 'new')));
});

describe('the questions speak to who is answering', () => {
  const ask = (level, lang) => String(askView({ draft: draft({ card: { ...engineer, level }, step: 'major' }), lang, her: false, programmes: null, today: now, ui: freshUi() }));
  test('a graduate is asked what they studied', () => {
    assert.match(ask('graduate', 'en'), /What did you study\?/);
    assert.match(ask('graduate', 'ar'), /درست إيه؟/);
    assert.match(ask('bachelor', 'en'), /What are you studying\?/);
  });
});

describe('the first question', () => {
  const first = (over = {}) => String(askView({ draft: { ...draftFrom({ card: null }), ...over }, lang: 'ar', her: false, programmes: null, today: now, ui: freshUi() }));
  test('has no "continue" before there is anything to continue with, so nothing covers the answers', () => {
    assert.doesNotMatch(first(), /window-foot/);
    assert.match(first({ card: { level: 'bachelor' } }), /window-foot/);
  });
});

describe('an empty list', () => {
  test('is not called ready rides above it', () => {
    const { page } = station({ ...EMPTY_FILTERS, kinds: ['course'], money: 'full' }, 'en');
    assert.match(page.slice(0, page.indexOf('id="results"')), /Nothing matches those filters/);
  });
});

describe('the official page', () => {
  const sheet = (id, over = {}) => { const c = makeContext({ state: { lang: 'en', her: false, card: { ...engineer, ...over }, mine: {}, filters: { ...EMPTY_FILTERS } }, programmes, route: { screen: 'check', id }, ui: {}, today: now }); return { r: c.result, page: String(screenOf(c)) }; };
  test('is one clear button away, also while a paper or a question is still open', () => {
    for (const p of programmes.slice(0, 80)) {
      const { r, page } = sheet(p.id);
      if (!r || r.gone || r.verdict === 'no') continue;
      assert.match(page.slice(page.indexOf('panelbox now'), page.indexOf('panelbox now') + 2600), /class="btn[^"]*"[^>]*data-official/, `${p.id} ${r.verdict}`);
    }
  });
});

describe('the paid one is one that can still be caught', () => {
  const r = (id, deadline, missing) => ({ verdict: missing ? 'papers' : 'on', gone: false, notOpenYet: false, rules: [], papers: [], missing: Array(missing).fill({ key: 'cv' }), programme: { id, kind: 'masters', deadline, fare: { housing: { who: 'them' }, travel: { who: 'them' }, living: { who: 'them' }, fees: { who: 'them' } } } });
  const dream = (list) => picks(list, [], false, now).find((x) => x.why === 'paid')?.result.programme.id;
  const easy = r('easy', '2027-05-01T23:59:00+02:00', 0);
  test('three papers missing and three days left is not a suggestion when another has time', () => assert.equal(dream([easy, r('rush', '2027-01-03T23:59:00+03:00', 3), r('time', '2027-03-01T23:59:00+01:00', 3)]), 'time'));
  test('it stays when it is the only one', () => assert.equal(dream([easy, r('rush', '2027-01-03T23:59:00+03:00', 3)]), 'rush'));
});

describe('an advert that names its branch of engineering', () => {
  const ad = (title, fields = ['engineering']) => ({ id: title, kind: 'internship', title, fields, url: 'https://a.test', posted: '2026-12-31', news: true });
  const card = (major) => ({ level: 'y3', major, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], age: 20 });
  const fit = (title, major, fields) => fitOf(ad(title, fields), { card: card(major), filters: { kinds: [], regions: [], money: 'any' }, today: now });
  const first = (title, major) => picks([], [{ item: ad(title), fits: fit(title, major) }]).length;
  test('is not the one picked out for another branch', () => {
    for (const t of ['Theories of Architecture Fellowship Program 2027', 'Short Term Internship 2027 - Civil Engineering', 'Software Engineering Intern']) assert.equal(first(t, 'mechanical-eng'), 0, t);
  });
  test('and comes before the others for its own', () => {
    assert.equal(first('Short Term Internship 2027 - Mechanical Engineering', 'mechanical-eng'), 1);
    assert.ok(fit('Technical Studentship - Mechanical Engineering', 'mechanical-eng').score > fit('Engineering Intern III', 'mechanical-eng').score);
    assert.ok(fit('Engineering Intern III', 'mechanical-eng').score > fit('Summer 2027 Civil Engineering Internship', 'mechanical-eng').score);
  });
  test('a word used for something else names no branch', () => {
    assert.equal(first('Civil Affairs Intern', 'mechanical-eng'), 1);
    assert.equal(first('Computer Architecture Intern', 'computer-eng'), 1);
  });
});

describe('a pupil and the year school ends', () => {
  const bachelors = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8')).programmes.filter((p) => p.kind === 'bachelor');
  const pupil = (finish) => ({ nationality: 'EG', study: 'EG', languages: ['ar', 'en'], level: 'school', finish, age: 17, gpa: { value: 93, scale: 100 }, papers: {} });
  const at = (id, finish) => judge(bachelors.find((p) => p.id === id), pupil(finish), {}, now);
  test('nobody starts university this autumn when school ends in a later year', () => {
    for (const p of bachelors) for (const finish of [2028, 2029]) { const r = judge(p, pupil(finish), {}, now); if (!r.gone) assert.equal(r.verdict, 'no', `${p.id} ${finish}`); }
  });
  test('and it says when their turn comes', () => {
    assert.equal(at('yale-college', 2028).rules.find((r) => r.state === 'unmet').back.at.slice(0, 4), '2028');
    assert.match(reason(at('yale-college', 2029), pupil(2029), 'en'), /^Not yet: finishing school by 2027\. Come back before .*2029$/);
  });
  test('the class that finishes this year and last year is not touched', () => {
    for (const finish of [2026, 2027]) assert.equal(at('yale-college', finish).verdict, 'papers');
  });
  test('a round that closes in the autumn is for the next class', () => {
    const p = { ...bachelors.find((x) => x.id === 'yale-college'), deadline: '2027-11-15T23:59:00-05:00' };
    assert.equal(judge(p, pupil(2028), {}, now).verdict, 'papers');
  });
});

describe('just in', () => {
  const ad = (title) => ({ item: { id: title, kind: 'scholarship', title, fields: [] }, fits: { why: ['yours'], score: 5 } });
  const shown = (title, her) => picks([], [ad(title)], false, now, her).length;
  test('a grant for women is picked out only for a student who said so', () => {
    for (const t of ['Thriving Girls Fellowship 2027', 'Research Grant for African Women', 'Women in Tech Scholarship']) { assert.equal(shown(t, false), 0, t); assert.equal(shown(t, true), 1, t); }
    assert.equal(shown('Young Leaders Fellowship 2027', false), 1);
  });
});

describe('a pupil who is early for a bachelor', () => {
  const young = { nationality: 'EG', study: 'EG', languages: ['ar', 'en'], level: 'school', finish: 2029, age: 15, gpa: { value: 93, scale: 100 }, papers: {} };
  const open = { ...EMPTY_FILTERS, kinds: ['bachelor'] };
  test('is told their turn is coming, and gets the map instead of an empty list', () => {
    const { page } = station(open, 'en', young);
    assert.match(page, /early for a bachelor/); assert.match(page, /class of 2029/); assert.match(page, /class="btn" href="#\/map"/);
    assert.match(station(open, 'ar', young).page, /دفعة ٢٠٢٩/);
  });
  test('nobody else is', () => {
    assert.doesNotMatch(station(open, 'en', { ...young, finish: 2027 }).page, /early for a bachelor/);
    assert.doesNotMatch(station({ ...EMPTY_FILTERS, kinds: ['contest'] }, 'en', young).page, /early for a bachelor/);
  });
});
