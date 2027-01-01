import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SCENES, scene } from '../public/js/ui/scenes.js';
import { DRAWN, drawing, pictureFile } from '../tools/scenes.mjs';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { EMPTY_FILTERS } from '../public/js/core/browse.js';
import { judge, thisRound } from '../public/js/core/check.js';
import { setStage, setNote, toggleCompare, mark } from '../public/js/core/mine.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const today = new Date('2026-12-25T09:00:00+02:00');
const blank = { lang: 'ar', her: false, card: null, mine: {}, reminded: [], filters: null, sort: 'fit', compare: [], look: null, lastVisit: null };
const draw = (state, screen, id, more = {}) => { const c = makeContext({ state: { ...blank, ...state }, programmes, route: { screen, id, topic: more.topic }, ui: more.ui, today }); return String(screenOf(c)); };
const papers = { cv: true, transcript: true, letters: 2, passport: true, english: true, diploma: true, enrolment: true, photo: true };
const PEOPLE = {
  old: { major: 'cs', level: 'bachelor', year: 3, papers: { cv: true } },
  engineer: { major: 'electrical-eng', level: 'bachelor', year: 5, finish: 2027, gpa: { value: 3.6, scale: 4 }, nationality: 'EG', study: 'EG', age: 22, languages: ['ar', 'en'], workYears: 0, papers },
  first: { major: 'medicine', level: 'bachelor', year: 1, finish: 2033, nationality: 'EG', study: 'EG', languages: ['ar'], papers: {} },
  lawyer: { major: 'law', level: 'graduate', graduated: '2026-07', gpa: { value: 85, scale: 100 }, nationality: 'SD', study: 'EG', age: 24, languages: ['ar', 'en'], workYears: 2, papers },
  master: { major: 'biology', level: 'master', finish: 2027, nationality: 'JO', study: 'DE', papers: {} },
  mastered: { major: 'cs', level: 'mastered', graduated: '2026-07', gpa: { value: 3.7, scale: 4 }, nationality: 'EG', study: 'EG', age: 26, languages: ['ar', 'en'], papers },
  other: { major: 'other', level: 'graduate', papers: {} }, doctor: { major: 'physics', level: 'phd', nationality: 'MA', study: 'FR', languages: ['fr'], papers: {} },
};
const clean = (s, where) => assert.ok(!/undefined|\[object|NaN|>null</.test(s), `${where}: ${s.match(/.{60}(undefined|\[object|NaN|>null<).{30}/s)?.[0]}`);

test('every programme has a picture of its destination', () => {
  for (const p of programmes) assert.ok(SCENES.includes(p.scene), `${p.id}: ${p.scene}`);
  assert.deepEqual(DRAWN, SCENES, 'every name has a drawing, and every drawing a name');
  for (const k of SCENES) {
    assert.match(String(drawing(k)), /^<svg.*<\/svg>$/s);
    assert.match(pictureFile(k), /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"[^>]* width="400" height="240"/);
    assert.match(String(scene(k)), new RegExp(`^<img [^>]*src="[^"]*pics/${k}\\.svg" alt=""[^>]*>$`), 'one light part on the page, whatever is drawn in it');
  }
});

describe('every screen draws for everyone, in both languages', () => {
  for (const [who, card] of Object.entries(PEOPLE)) {
    test(who, () => {
      for (const lang of ['ar', 'en']) for (const her of [false, true]) {
        let state = { ...blank, lang, her, card };
        const saved = programmes.filter((_, i) => i % 3 === 0).map((p) => p.id);
        const stages = ['papers', 'sent', 'interview', 'accepted', 'rejected'];
        saved.forEach((id, i) => { state = setStage(state, id, stages[i % 5]); });
        state = setNote(state, saved[0], '<b>x</b>');
        for (const id of saved.slice(0, 3)) state = toggleCompare(state, id);
        for (const s of ['station', 'trips', 'compare', 'card', 'ask']) clean(draw(state, s), `${who} ${lang} ${s}`);
        for (const p of programmes) clean(draw(state, 'check', p.id), `${who} ${lang} check ${p.id}`);
        assert.ok(!draw(state, 'check', saved[0]).includes('<b>x</b>'));
      }
    });
  }
});

describe('the menu', () => {
  const nav = (s) => s.slice(s.indexOf('<nav class="nav"'), s.indexOf('</nav>'));
  test('the conductor has no page of his own, and an old link to it lands on the station', () => {
    for (const lang of ['ar', 'en']) {
      const s = draw({ lang, card: PEOPLE.engineer }, 'station');
      assert.ok(!nav(s).includes('#/ask'));
      assert.match(draw({ lang, card: PEOPLE.engineer }, 'ask'), /on-station/);
    }
  });
  test('the emails and steps for one ride are still there, opened from that ride, with the way back', () => {
    const s = draw({ lang: 'en', card: PEOPLE.engineer }, 'ask', 'cern-summer');
    assert.match(s, /on-ask/); assert.ok(s.includes('href="#/check/cern-summer"')); assert.ok(!s.includes('pick-programme')); assert.ok(!s.includes('Conductor<'));
    assert.match(nav(s), /nav-station" aria-current="page"/);
  });
  test('no page sends anyone to help without saying which ride', () => {
    for (const f of ['public/js/ui/checkpoint.js', 'public/js/ui/trips.js', 'public/js/ui/station.js']) assert.ok(!/'#\/ask'/.test(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')), f);
  });
  test('the café is in the menu once sign-in is on', () => {
    assert.ok(nav(draw({ card: PEOPLE.engineer }, 'station', undefined, { ui: { signIn: ['google'], cafeOpen: true } })).includes('href="#/cafe"'));
    assert.ok(!nav(draw({ card: PEOPLE.engineer }, 'station', undefined, { ui: { signIn: null } })).includes('#/cafe'));
  });
});

describe('the station', () => {
  test('programmes that do not fit are folded away, with the reason', () => {
    const s = draw({ lang: 'en', card: PEOPLE.first }, 'station');
    const fold = s.slice(s.indexOf('data-key="fold-no"'));
    assert.ok(s.includes('data-key="fold-no"'));
    assert.ok(fold.includes('#/check/kaust-ms'));
    assert.ok(!s.slice(0, s.indexOf('data-key="fold-no"')).includes('#/check/kaust-ms'));
  });
  test('filters show how many each choice gives and only what is chosen', () => {
    const s = draw({ lang: 'en', card: PEOPLE.engineer, filters: { ...EMPTY_FILTERS, kinds: ['masters'] } }, 'station');
    assert.match(s, /data-field="kinds" data-value="fellowship"[^>]*>[^<]*<b>\d+<\/b>/);
    assert.ok(s.includes('#/check/kaust-ms'));
    assert.ok(!s.includes('#/check/cern-summer'));
  });
  test('an empty result names the filter to drop', () => {
    const s = draw({ lang: 'en', card: PEOPLE.engineer, filters: { ...EMPTY_FILTERS, kinds: ['masters'], text: 'zzzz' } }, 'station');
    assert.match(s, /data-do="drop" data-field="text"/);
  });
  test('the headline counts and the parked bus follow the choices below them', () => {
    const s = draw({ lang: 'en', card: PEOPLE.engineer, filters: { ...EMPTY_FILTERS, kinds: ['masters'] } }, 'station');
    const said = [...s.match(/<div class="yard-t">.*?<\/div>/s)[0].matchAll(/(\d+) (?:ready|need|worth asking)/g)].reduce((n, m) => n + Number(m[1]), 0);
    assert.equal(said, Number(s.match(/role="status"><strong>(\d+) of/)[1]));
    const bus = s.match(/data-key="yard-bus"/) && s.match(/class="yard-bus" href="#\/check\/([^"]+)"/)[1];
    if (bus) assert.equal(programmes.find((p) => p.id === bus).kind, 'masters');
  });
  test('sorted by closing day, all rides stand in one line, whatever is missing', () => {
    const s = draw({ lang: 'en', card: PEOPLE.engineer, sort: 'deadline' }, 'station');
    const order = [...s.slice(0, s.indexOf('data-key="fold-no"')).matchAll(/data-key="ride-([^"]+)"/g)].map((m) => thisRound(programmes.find((p) => p.id === m[1]), today).deadline ?? '9999');
    assert.ok(order.length > 3);
    assert.deepEqual(order.map((d) => Date.parse(d) || Infinity), order.map((d) => Date.parse(d) || Infinity).sort((a, b) => a - b));
  });
  test('hidden ones wait in their own fold', () => {
    const s = draw({ lang: 'en', card: PEOPLE.engineer, mine: { 'kaust-ms': { hidden: true } } }, 'station');
    assert.ok(s.indexOf('#/check/kaust-ms') > s.indexOf('data-key="fold-hidden"'));
  });
  test('a programme added since the last visit is marked, and nothing is on the first visit', () => {
    const at = (lastVisit) => draw({ lang: 'en', card: PEOPLE.engineer }, 'station', undefined, { ui: { since: lastVisit } });
    assert.ok(at('2026-12-24').includes('class="fresh"'));
    assert.ok(!at(null).includes('class="fresh"'));
    assert.ok(!at('2026-12-25').includes('class="fresh"'));
  });
  test('an unknown fare is called unknown, never paid', () => {
    const s = draw({ lang: 'en', card: PEOPLE.engineer }, 'check', 'wfp-internship');
    assert.ok(!/Fully paid/.test(s) || programmes.find((p) => p.id === 'wfp-internship').fare.living.who === 'them');
  });
});

describe('the checkpoint', () => {
  test('a shared link opens without a card, shows the rules and gives no verdict', () => {
    const s = draw({ lang: 'en' }, 'check', 'desy-summer');
    assert.ok(s.includes('Hamburg'));
    assert.ok(s.includes('#/start'));
    assert.ok(!/class="stamp"/.test(s));
  });
  test('a closing day without an hour does not invent one', () => {
    const s = draw({ lang: 'en', card: PEOPLE.engineer }, 'check', 'kaust-ms');
    assert.ok(!/11:59|9:59|10:59/.test(s));
    assert.match(draw({ lang: 'en', card: PEOPLE.engineer }, 'check', 'ista-phd'), /\d:00 [ap]m your time/, 'the hour is shown in the reader\'s own clock, whatever it is');
  });
  test('an unanswered detail links to its own question on the card', () => assert.ok(draw({ lang: 'en', card: PEOPLE.old }, 'check', 'turkiye-masters').includes('#/card/finish')));
});

test('the board puts each application under its stage', () => {
  let state = mark({ ...blank, lang: 'en', card: PEOPLE.engineer }, 'kaust-ms', { saved: true });
  state = setStage(state, 'cern-summer', 'interview');
  const s = draw(state, 'trips');
  const at = (k) => s.indexOf(`data-stage="${k}"`);
  assert.ok(s.indexOf('#/check/kaust-ms', at('papers')) < at('sent'));
  assert.ok(s.indexOf('#/check/cern-summer', at('interview')) < at('accepted'));
});

test('an unknown address falls back to the station, an unknown programme does not break', () => {
  assert.ok(draw({ lang: 'en', card: PEOPLE.engineer }, 'check', 'nope').length > 200);
});

describe('found by the review', () => {
  test('a shared link to a ride that is gone asks first instead of a blank page', () => {
    for (const id of ['no-such-ride', undefined, '']) assert.equal(makeContext({ state: { ...blank }, programmes, route: { screen: 'check', id }, today }).screen, 'start');
    assert.equal(makeContext({ state: { ...blank, card: PEOPLE.engineer }, programmes, route: { screen: 'check', id: 'no-such-ride' }, today }).screen, 'station');
  });
  test('the station can show one status only', () => {
    const all = draw({ lang: 'en', card: PEOPLE.engineer }, 'station');
    assert.match(all, /data-do="verdict"/);
    const s = draw({ lang: 'en', card: PEOPLE.engineer, filters: { ...EMPTY_FILTERS, verdicts: ['ask'] }, sort: 'deadline' }, 'station');
    assert.ok(!/class="ride (on|papers)/.test(s) && /class="ride ask/.test(s));
    assert.match(s, /data-field="verdicts" data-value="ask"/);
  });
  test('a programme we could not re-check says so', () => {
    assert.match(draw({ lang: 'en', card: PEOPLE.engineer }, 'check', 'nus-iris'), /couldn&#39;t open their page/i);
    assert.ok(!/couldn&#39;t open their page/i.test(draw({ lang: 'en', card: PEOPLE.engineer }, 'check', 'cern-summer')));
  });
  test('every screen still draws when an undated call is over, between rounds or unclear', () => {
    for (const day of ['2027-04-10', '2027-09-03', '2028-01-10']) for (const lang of ['ar', 'en']) for (const p of programmes.filter((x) => x.window)) for (const screen of ['check', 'station', 'trips']) {
      const c = makeContext({ state: { ...blank, lang, card: PEOPLE.mastered, mine: { [p.id]: { saved: true } } }, programmes, route: { screen, id: p.id }, today: new Date(`${day}T12:00:00Z`) });
      assert.ok(!/undefined|null|NaN|1970/.test(String(screenOf(c)).replace(/data-none/g, '')), `${p.id} ${day} ${screen}`);
    }
  });
  test('an unclear call is checked, not "hop on now"', () => {
    const c = makeContext({ state: { ...blank, lang: 'en', card: { ...PEOPLE.mastered, major: 'biology' }, mine: {} }, programmes, route: { screen: 'check', id: 'embl-phd' }, today: new Date('2027-06-01T12:00:00Z') });
    assert.match(String(screenOf(c)), /Check if it&#39;s still open/);
  });
  test('typing a grade before the programmes load does not break the window', async () => {
    const { counterText } = await import('../public/js/ui/ask.js');
    const { draftFrom } = await import('../public/js/core/ask.js');
    const draft = { ...draftFrom({ card: null, filters: null }), goals: ['research'] };
    assert.equal(counterText({ draft, lang: 'en', her: false, programmes: null, today }), '');
    assert.match(counterText({ draft, lang: 'en', her: false, programmes, today }), new RegExp(`^${programmes.filter((p) => p.kind === 'research' && !judge(p, null, {}, today).gone).length} `));
  });
});
