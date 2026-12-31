// Every line has a name, a door and enough rides, each stage meets only its own, and PhDs are put away until the owner wants them back.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KINDS, HIDDEN, shown, cleanFilters, EMPTY_FILTERS } from '../public/js/core/browse.js';
import { LINES } from '../public/js/core/lines.js';
import { cleanDraft, draftFrom, pickStand } from '../public/js/core/ask.js';
import { arrivals, elsewhere } from '../public/js/core/steer.js';
import { kindOf } from '../tools/fresh/sort.mjs';
import { TALK, talk } from '../public/js/ui/talk.js';
import { askView, freshUi } from '../public/js/ui/ask.js';
import { SCENES } from '../public/js/ui/scenes.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { homePage } from '../tools/site.mjs';
import { SETTINGS } from '../public/js/settings.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const { programmes, updated } = read('programmes.json');
const fresh = read('fresh.json');
const checked = read('checked.json');
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const card = { major: 'physics', level: 'mastered', graduated: '2026-07', nationality: 'EG', study: 'EG', age: 24, languages: ['ar', 'en'], papers: {} };
const NINE = ['bachelor', 'internship', 'research', 'exchange', 'course', 'contest', 'fellowship', 'volunteer', 'masters'];
const PHD = /دكتوراه|\bph\.?d/i;
const draw = (screen, { id, topic, lang = 'ar', state = {}, ui = {} } = {}) => String(screenOf(makeContext({ state: { lang, her: false, card, mine: {}, filters: null, ...state }, programmes, fresh, route: { screen, id, topic }, ui, today: TODAY })));

describe('nine lines', () => {
  test('in this order, with a name and a line of help in both languages', () => {
    assert.deepEqual(KINDS, NINE);
    for (const t of Object.values(TALK)) for (const k of NINE) assert.ok(t.kinds[k] && t.ask.goal.notes[k], k);
  });
  test('each line has at least eight rides, and each ride a picture', () => {
    for (const k of NINE) assert.ok(programmes.filter((p) => p.kind === k).length >= 8, `${k}: ${programmes.filter((p) => p.kind === k).length}`);
    for (const p of programmes) assert.ok(SCENES.includes(p.scene), `${p.id}: ${p.scene}`);
  });
  test('research summers stand on the research line, not among the internships', () => {
    for (const id of ['cern-summer', 'kaust-vsrp', 'nus-iris', 'desy-summer', 'crg-internship', 'riken-cbs']) assert.equal(programmes.find((p) => p.id === id).kind, 'research', id);
  });
  test('the front page sells each stage its own lines, and never a PhD', () => {
    for (const lang of ['ar', 'en']) {
      const page = homePage({ lang, settings: SETTINGS, programmes, rides: [], updated, fresh, today: TODAY });
      const sold = [...page.matchAll(/data-goal="(\w+)" data-stand="(\w+)"/g)].map(([, k, stand]) => [stand, k]);
      assert.deepEqual(sold, Object.entries(LINES).flatMap(([stand, kinds]) => kinds.map((k) => [stand, k])));
      assert.ok(![...page.matchAll(/data-goal=[^>]*>.*?<b>([^<]+)<\/b>/g)].some(([, n]) => ['0', '٠'].includes(n)), 'no line without a ride');
      assert.doesNotMatch(page, PHD);
    }
  });
});

describe('PhDs are put away, not thrown away', () => {
  test('none in what is shown', () => {
    assert.deepEqual(HIDDEN, ['phd']);
    assert.ok(programmes.some((p) => p.kind === 'phd'), 'the rides are still in the data');
    assert.ok(shown(programmes).every((p) => p.kind !== 'phd'));
  });
  test('no ride, filter or ad says PhD, even to someone who could take one', () => {
    for (const lang of ['ar', 'en']) {
      const page = draw('station', { lang });
      assert.ok(!programmes.some((p) => p.kind === 'phd' && page.includes(`#/check/${p.id}"`)));
      assert.doesNotMatch(page, /data-value="phd"/);
      assert.doesNotMatch(draw('arrivals', { lang, ui: { arr: { kind: '', all: true, text: '', shown: 400 } } }), /k-phd|data-value="phd"/);
    }
    assert.ok(arrivals(fresh.items, { card, filters: EMPTY_FILTERS, today: TODAY, all: true }).every((x) => x.item.kind !== 'phd'));
    assert.ok(elsewhere({ card, filters: EMPTY_FILTERS }).every((x) => !PHD.test(decodeURIComponent(x.url))));
  });
  test('the questions do not offer one', () => {
    for (const lang of ['ar', 'en']) for (const step of ['goal', 'level']) {
      const view = String(askView({ draft: { ...pickStand(draftFrom({ card: null }), 'done'), step }, lang, her: false, programmes: null, today: TODAY, ui: freshUi() }));
      assert.doesNotMatch(view, PHD, step);
    }
  });
  test('an old choice of "PhD" becomes no choice, so the station is not empty', () => {
    assert.deepEqual(cleanFilters({ ...EMPTY_FILTERS, kinds: ['phd'] }, programmes).kinds, []);
    assert.deepEqual(cleanDraft({ goals: ['phd', 'masters'], card: {} }).goals, ['masters']);
  });
  test('a PhD ride a student already keeps still opens and stays in their applications', () => {
    const state = { mine: { 'embl-phd': { saved: true } } };
    assert.match(draw('trips', { state }), /embl-phd/);
    assert.match(draw('check', { id: 'embl-phd', state }), /EMBL/);
    assert.match(draw('check', { id: 'embl-phd' }), /EMBL/, 'and a link someone sent still works');
  });
});

describe('ads that say research', () => {
  test('a research internship is research', () => {
    for (const title of ['Summer Research Internship 2027', 'Undergraduate Research Intern, Biology', 'Research Intern']) assert.equal(kindOf(title), 'research', title);
    assert.equal(kindOf('Marketing Intern'), 'internship');
    assert.equal(kindOf('Market Research Analyst Intern'), 'internship');
  });
});

describe('what we checked and left out', () => {
  const RESULTS = ['not-egypt', 'closed', 'not-students', 'no-answer'];
  test('every row has a page, a day, a result and a reason in both languages', () => {
    assert.ok(checked.rows.length >= 30, String(checked.rows.length));
    for (const r of checked.rows) {
      assert.ok(r.page.startsWith('https://'), r.name);
      assert.match(r.read, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(RESULTS.includes(r.result) && NINE.includes(r.kind), r.name);
      assert.ok(r.why.ar && r.why.en, r.name);
    }
    assert.equal(new Set(checked.rows.map((r) => r.name)).size, checked.rows.length, 'each name once');
  });
  test('nothing is both on the station and left out', () => {
    const pages = new Set(programmes.flatMap((p) => Object.values(p.sources)));
    for (const r of checked.rows) assert.ok(!pages.has(r.page), r.name);
  });
  test('its page names each one with the reason and a link', () => {
    for (const lang of ['ar', 'en']) {
      const page = draw('checked', { lang, ui: { checked } });
      for (const r of checked.rows) assert.ok(page.includes(r.page.replace(/&/g, '&amp;')) && page.includes(r.why[lang].replace(/'/g, '&#39;')), r.name);
    }
    assert.match(draw('station', {}), /#\/checked/);
    assert.ok(draw('checked', { ui: { checked: null } }).length > 200, 'and it stands while the list is loading');
  });
});
