// The conductor's one-liner under «ورقك ناقص»: now and then, one, and only about a paper that is missing. Never a page of its own.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { quip, QUIPS } from '../public/js/core/quip.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const day = (n) => new Date(Date.parse('2026-12-28T09:00:00+02:00') + n * 86400e3);
const PAPERS = Object.keys(QUIPS);
const visits = (missing) => programmes.flatMap((p) => Array.from({ length: 30 }, (_, n) => quip({ id: p.id, papers: PAPERS, missing, today: day(n), lang: 'ar', her: false })));

describe('when it speaks', () => {
  test('sometimes, not always: about one visit in three when every paper is missing, fewer after that', () => {
    const all = visits(PAPERS);
    const share = all.filter(Boolean).length / all.length;
    assert.ok(share > 0.27 && share < 0.4, String(share));
  });
  test('never when nothing is missing, or when the missing paper has no joke', () => {
    assert.ok(visits([]).every((q) => q === null));
    assert.ok(visits(['photo', 'statement']).every((q) => q === null));
  });
  test('only about a paper that is missing', () => {
    for (const key of PAPERS) for (const said of visits([key]).filter(Boolean)) assert.ok(QUIPS[key].some(([ar]) => ar === said || ar.includes('{')), said);
  });
  test('bringing the paper silences him, and no other joke takes its place', () => {
    let spoke = 0;
    for (const p of programmes) for (let n = 0; n < 10; n++) {
      const say = (missing) => quip({ id: p.id, papers: PAPERS, missing, today: day(n), lang: 'en' });
      const first = say(PAPERS);
      const about = PAPERS.find((key) => QUIPS[key].some(([, en]) => en === first));
      if (first) { spoke++; assert.equal(say(PAPERS.filter((key) => key !== about)), null); }
      for (const key of PAPERS) assert.ok([first, null].includes(say(PAPERS.filter((k) => k !== key))));
    }
    assert.ok(spoke > 0);
  });
  test('the same words all day, so a redraw never changes them', () => {
    for (const p of programmes) assert.equal(quip({ id: p.id, papers: PAPERS, missing: PAPERS, today: new Date('2026-12-28T08:00:00+02:00'), lang: 'ar' }), quip({ id: p.id, papers: PAPERS, missing: PAPERS, today: new Date('2026-12-28T21:00:00+02:00'), lang: 'ar' }));
  });
});

describe('what it says', () => {
  test('every line is whole and short in both languages, for a man and a woman', () => {
    for (const key of PAPERS) for (const lang of ['ar', 'en']) for (const her of [false, true]) for (let n = 0; n < 60; n++) {
      const s = quip({ id: 'x', papers: [key], missing: [key], today: day(n), lang, her });
      if (s === null) continue;
      assert.ok(s.length > 8 && s.length < 75 && !/[{}|]|undefined/.test(s), s);
      assert.equal(/[\u0600-\u06ff]/.test(s), lang === 'ar', s);
    }
  });
});

describe('where it is', () => {
  const card = { major: 'biology', level: 'bachelor', year: 3, finish: 2028, nationality: 'EG', study: 'EG', age: 21, languages: ['ar', 'en'], papers: {} };
  const page = (screen, id, today = day(0)) => String(screenOf(makeContext({ state: { lang: 'ar', her: false, card, mine: {}, links: {} }, programmes, route: { screen, id }, today })));
  test('under the stamp of a ride whose papers are missing, at most once', () => {
    const pages = programmes.flatMap((p) => [0, 1, 2, 3].map((n) => page('check', p.id, day(n))));
    const withOne = pages.filter((s) => s.includes('class="quip"'));
    assert.ok(withOne.length > 0 && withOne.length < pages.length / 2, `${withOne.length} of ${pages.length}`);
    for (const s of withOne) { assert.equal(s.split('class="quip"').length, 2); assert.ok(s.includes('ورقك ناقص')); }
  });
  test('the old page, its heats and every way to it are gone', () => {
    for (const screen of ['station', 'trips', 'card', 'arrivals']) assert.ok(!/roast|حفلة التبّاع|يحفّل|من غير رحمة/.test(page(screen)), screen);
    for (const f of ['public/index.html', 'public/en/index.html', 'public/sw.js']) assert.ok(!/roast|حفّل|حفلة/i.test(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')), f);
  });
});
