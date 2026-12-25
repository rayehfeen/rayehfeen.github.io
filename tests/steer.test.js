// Choosing for the student: hundreds of ads go in, a few that make sense come out, each with a reason.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fitOf, arrivals, picks, asksFor, elsewhere } from '../public/js/core/steer.js';
import { EMPTY_FILTERS, possible } from '../public/js/core/browse.js';
import { MAJORS } from '../public/js/core/majors.js';

const TODAY = new Date('2026-12-25T10:00:00Z');
const card = { major: 'cs', level: 'bachelor', year: 3, finish: 2028, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: {} };
const f = (over = {}) => ({ ...EMPTY_FILTERS, ...over });
let n = 0;
const ad = (over = {}) => ({ id: `a${++n}`, kind: 'internship', title: 'Software Intern', org: 'Acme', place: 'Berlin, Germany', country: 'DE', fields: ['computing'], url: 'https://x.org', posted: '2026-12-20', src: 'greenhouse-acme', seen: '2026-12-25', ...over });
const fit = (item, c = card, filters = f()) => fitOf(item, { card: c, filters, today: TODAY });

describe('who an ad suits', () => {
  test('the student\'s own field is in, another field is out, and no field at all suits only what is open to every major', () => {
    assert.equal(fit(ad({ fields: [] })), null, 'a job that names no field is only a maybe');
    const open = fit(ad({ kind: 'scholarship', news: true, fields: [] }));
    assert.ok(open.why.includes('every') && !open.why.includes('field'));
    assert.ok(fit(ad()).score > open.score);
    assert.equal(fit(ad({ fields: ['business'] })), null);
    assert.ok(fit(ad()).why.includes('field'));
  });
  test('every major belongs to a field', () => { for (const id of MAJORS.keys()) if (id !== 'other') assert.ok(['computing', 'engineering', 'health', 'science', 'agriculture', 'business', 'humanities'].some((x) => fit(ad({ fields: [x] }), { ...card, major: id })?.why.includes('field')), id); });
  test('near home, from home and international come first', () => {
    const far = fit(ad()).score;
    assert.ok(fit(ad({ country: 'EG' })).score > far && fit(ad({ country: 'EG' })).why.includes('near'));
    assert.ok(fit(ad({ country: null, remote: true })).score > far);
    assert.ok(fit(ad({ src: 'un' })).score > far);
  });
  test('a company in another country carries the visa question; the UN, a scholarship and home do not', () => {
    assert.equal(fit(ad()).visa, true);
    for (const x of [ad({ country: 'EG' }), ad({ src: 'un' }), ad({ news: true, kind: 'scholarship' })]) assert.equal(fit(x).visa, false);
  });
  test('only for others means not for you', () => {
    assert.equal(fit(ad({ only: ['NG'] })), null);
    assert.ok(fit(ad({ only: ['EG', 'NG'] })));
  });
  test('an ad in German waits for someone who speaks it', () => {
    const x = ad({ title: 'Praktikum im Bereich Software (w/m/div.)' });
    assert.deepEqual(asksFor(x.title).langs, ['de']);
    assert.equal(fit(x), null);
    assert.ok(fit(x, { ...card, languages: ['en', 'de'] }));
    assert.deepEqual(asksFor('Stage - Assistant Chef de Projet H/F').langs, ['fr']);
    assert.deepEqual(asksFor('Software Engineer Intern').langs, []);
  });
  test('a PhD internship is not for a third-year', () => {
    assert.equal(fit(ad({ title: '2027 Summer Intern, PhD, Research' })), null);
    assert.equal(fit(ad({ title: '2027 Summer Intern, MS/PhD, Software' })), null);
    assert.ok(fit(ad({ title: '2027 Summer Intern, BS/MS, Software' })));
    assert.ok(fit(ad({ title: '2027 Summer Intern, PhD, Research' }), { ...card, level: 'phd' }));
  });
  test('the choices made at the window still count', () => {
    assert.equal(fit(ad(), card, f({ kinds: ['masters'] })), null);
    assert.ok(fit(ad({ kind: 'scholarship', news: true, fields: [] }), card, f({ kinds: ['masters'] })));
    assert.equal(fit(ad({ country: 'US' }), card, f({ regions: ['europe'] })), null);
    assert.ok(fit(ad({ country: 'EG' }), card, f({ regions: ['europe'] })), 'home stays');
  });
  test('without a card nothing is claimed to fit', () => assert.equal(fitOf(ad(), { card: null, filters: f(), today: TODAY }), null));
});

describe('the board', () => {
  test('no organisation takes over the first six', () => {
    const many = [...Array.from({ length: 20 }, () => ad({ org: 'Giant', posted: '2026-12-25' })), ...Array.from({ length: 6 }, (_, i) => ad({ org: `Small ${i}`, posted: '2026-11-01' }))];
    const first = arrivals(many, { card, filters: f(), today: TODAY }).slice(0, 6);
    assert.equal(first.filter((x) => x.item.org === 'Giant').length, 2);
  });
  test('nothing is lost by the spreading', () => {
    const many = Array.from({ length: 30 }, () => ad({ org: 'Giant' }));
    assert.equal(arrivals(many, { card, filters: f(), today: TODAY }).length, 30);
  });
  test('"all" shows everything, those that fit first', () => {
    const list = [ad({ fields: ['business'], title: 'Audit Intern' }), ad()];
    const out = arrivals(list, { card, filters: f(), today: TODAY, all: true });
    assert.equal(out.length, 2);
    assert.deepEqual(out.map((x) => Boolean(x.fits)), [true, false]);
  });
  test('kind and words narrow it down', () => {
    const list = [ad(), ad({ kind: 'volunteer', title: 'Volunteer Teacher', org: 'School', fields: [] })];
    assert.equal(arrivals(list, { card, filters: f(), today: TODAY, all: true, kind: 'volunteer' }).length, 1);
    assert.equal(arrivals(list, { card, filters: f(), today: TODAY, all: true, text: 'school' }).length, 1);
  });
  test('an ad whose last day passed is gone even before the robot returns', () => {
    assert.equal(arrivals([ad({ closes: '2026-12-24' })], { card, filters: f(), today: TODAY, all: true }).length, 0);
  });
});

describe('three to start with', () => {
  const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
  const results = possible(programmes, card, TODAY);
  const news = arrivals([ad()], { card, filters: f(), today: TODAY });
  test('an easy one, a paid one, a new one: three different rides', () => {
    const out = picks(results, news);
    assert.deepEqual(out.map((x) => x.why), ['easy', 'dream', 'new']);
    assert.notEqual(out[0].result.programme.id, out[1].result.programme.id);
  });
  test('the easy one asks for the least', () => {
    const [easy] = picks(results, news);
    const cost = (r) => (r.verdict === 'on' ? 0 : r.missing.length) + r.rules.filter((x) => ['ask', 'card'].includes(x.state)).length;
    assert.equal(cost(easy.result), Math.min(...results.map(cost)));
  });
  test('nothing is invented when there is nothing', () => assert.deepEqual(picks([], []), []));
});

describe('the rest of the world, one press away', () => {
  test('searches come filled in from the card, without the student\'s name or answers', () => {
    const links = elsewhere({ card, filters: f({ kinds: ['internship'] }) });
    const li = links.find((x) => x.id === 'linkedin');
    assert.ok(li.url.startsWith('https://www.linkedin.com/jobs/search/?keywords=Computer%20science%20internship'));
    for (const x of links) assert.ok(x.url.startsWith('https://') && !/EG\b|2028|bachelor/.test(x.url), x.url);
  });
});
