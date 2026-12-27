// Volunteering: the fourth line. Unpaid work must say exactly what is covered, and what it costs.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { judge } from '../public/js/core/check.js';
import { money, moneyFits } from '../public/js/core/money.js';
import { KINDS } from '../public/js/core/browse.js';
import { TALK } from '../public/js/ui/talk.js';
import { SCENES } from '../public/js/ui/scenes.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const card = { major: 'law', level: 'bachelor', year: 2, finish: 2028, nationality: 'EG', study: 'EG', age: 20, languages: ['ar', 'en'], papers: {} };
const all = programmes.filter((p) => p.kind === 'volunteer');
const by = (id) => all.find((p) => p.id === id);
const see = (id, over = {}) => judge(by(id), { ...card, ...over }, {}, TODAY);

test('volunteering is one of the lines, named in both languages', () => {
  assert.ok(KINDS.includes('volunteer'));
  for (const t of Object.values(TALK)) assert.ok(t.kinds.volunteer && t.ask.goal.notes.volunteer);
});
test('at least nine to choose from: farms, sport, heritage, and some from home', () => {
  assert.ok(all.length >= 9, String(all.length));
  for (const id of ['wwoof', 'fifa-volunteers', 'world-heritage', 'solidarity-corps', 'zooniverse']) assert.ok(by(id), id);
  for (const p of all) assert.ok(SCENES.includes(p.scene), `${p.id}: ${p.scene}`);
});
describe('who may go', () => {
  test('European Solidarity Corps takes people living in Egypt, 18 to 30', () => {
    assert.notEqual(see('solidarity-corps').verdict, 'no');
    assert.equal(see('solidarity-corps', { age: 31 }).verdict, 'no');
    assert.equal(see('solidarity-corps', { study: 'NG' }).verdict, 'no');
  });
  test('ICYE sends only from countries with a member: by nationality or by where you live', () => {
    assert.equal(see('icye').verdict, 'no');
    assert.notEqual(see('icye', { nationality: 'MA' }).verdict, 'no');
    assert.notEqual(see('icye', { study: 'DE' }).verdict, 'no');
  });
  test('any major and any year may volunteer at a cup, from 18', () => {
    assert.notEqual(see('fifa-volunteers').verdict, 'no');
    assert.equal(see('fifa-volunteers', { age: 17 }).verdict, 'no');
  });
});
describe('what it costs', () => {
  test('something done from home costs nothing, and says so', () => {
    const home = { housing: { who: 'none' }, travel: { who: 'none' }, living: { who: 'none' } };
    assert.equal(money({ kind: 'volunteer', fare: home }), 'home');
    for (const wish of ['full', 'some', 'any']) assert.ok(moneyFits('home', wish));
    for (const t of Object.values(TALK)) assert.ok(t.station.level.home && t.check.pays.none);
    assert.equal(money(by('zooniverse')), 'home');
  });
  test('the Corps pays for everything; a farm covers bed and food only; a fee is never hidden', () => {
    assert.equal(money(by('solidarity-corps')), 'full');
    assert.equal(money(by('wwoof')), 'part');
    assert.equal(by('helpx').fare.fees.who, 'you');
    assert.equal(by('icye').fare.fees.who, 'you');
  });
});
test('advice of ours never passes as the organiser\'s rule', () => {
  const ours = programmes.flatMap((p) => p.rules.filter((r) => r.ours).map((r) => [p, r]));
  assert.ok(ours.length >= 3);
  for (const [, r] of ours) assert.ok(!('quote' in r));
  for (const p of programmes) if (!p.blocked) for (const r of p.rules) if (!r.quote) assert.ok(r.ours, `${p.id}: ${r.id ?? r.kind} has neither a sentence nor "ours"`);
  const state = { lang: 'en', her: false, card, mine: {} };
  const c = makeContext({ state, programmes, route: { screen: 'check', id: 'wwoof' }, today: TODAY });
  const page = String(screenOf(c));
  assert.match(page, /Our advice, not one of their rules/);
});
