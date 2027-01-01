// Choosing for the student: hundreds of ads go in, a few that make sense come out, each with a reason.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fitOf, arrivals, picks, asks, asksFor, elsewhere } from '../public/js/core/steer.js';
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
  test('every major belongs to a field', () => { for (const id of MAJORS.keys()) if (id !== 'other') assert.ok(['computing', 'engineering', 'health', 'science', 'agriculture', 'business', 'humanities'].some((x) => fit(ad({ title: 'Intern', fields: [x] }), { ...card, major: id })?.why.includes('field')), id); });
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

describe('what the ad itself says decides', () => {
  const abroad = { ...card, study: 'DE' };
  test('a place closed to anyone without local papers is not offered to someone from outside', () => {
    assert.equal(fit(ad({ need: 'permit', says: 'No visas.' })), null);
    assert.equal(fit(ad({ need: 'citizen', at: 'US', country: 'DE' }), abroad), null, 'studying there is not a passport');
    assert.equal(fit(ad({ need: 'local' })), null);
    assert.ok(fit(ad({ need: 'permit' }), abroad), 'a student there may have the right to work');
    assert.ok(fit(ad({ need: 'local' }), abroad));
    assert.ok(fit(ad({ need: 'citizen' }), { ...card, nationality: 'DE' }));
    assert.equal(fit(ad({ need: 'local', at: 'IE' }), abroad), null, 'the country in the sentence counts, not the one on the ad');
  });
  test('without a nationality on the card nobody is turned away, but they are told', () => {
    const { nationality, study, ...none } = card;
    assert.ok(fit(ad({ need: 'permit' }), none).care.includes('permit'));
  });
  test('the degree and the year, from the ad and the card', () => {
    assert.equal(fit(ad({ levels: ['phd'] })), null);
    assert.equal(fit(ad({ levels: ['master', 'phd'] })), null);
    assert.ok(fit(ad({ levels: ['bachelor', 'master'] })));
    assert.equal(fit(ad({ grad: [2026, 2027] })), null, 'graduates in 2028');
    assert.ok(fit(ad({ grad: [2027, 2028] })).why.includes('grad'));
    assert.ok(fit(ad({ grad: [2028, null] })).why.includes('grad'));
    const { finish, ...unsure } = card;
    assert.ok(fit(ad({ grad: [2027, 2028] }), unsure).care.includes('grad'), 'no year on the card: say it, do not guess');
  });
  test('the final year only', () => {
    assert.equal(fit(ad({ src: 'un', country: 'CH', last: 1 })), null, 'two years to go');
    assert.ok(fit(ad({ src: 'un', country: 'CH', last: 1 }), { ...card, year: 4, finish: 2027 }));
    assert.ok(fit(ad({ last: 2 })), 'finishes in 2028: the year before last');
    const { finish, year, ...unsure } = card;
    assert.ok(fit(ad({ last: 1 }), unsure).care.includes('last'));
    assert.ok(fit(ad({ last: 1 }), { ...unsure, level: 'master' }).care.length === 0, 'a master’s student is past it');
  });
  test('the same day counts in the summer: the academic year ends with it', () => {
    const july = (item, c) => fitOf(item, { card: c, filters: f(), today: new Date('2027-07-10T10:00:00Z') });
    const october = (item, c) => fitOf(item, { card: c, filters: f(), today: new Date('2027-10-10T10:00:00Z') });
    const c = { ...card, year: 3, finish: 2028 };
    assert.equal(july(ad({ last: 1, posted: '2027-07-01' }), c), null);
    assert.ok(october(ad({ last: 1, posted: '2027-10-01' }), c));
  });
  test('a place for students is not offered to someone who finished', () => {
    const done = { ...card, level: 'graduate', year: undefined, finish: undefined };
    assert.equal(fit(ad({ student: true }), done), null);
    assert.ok(fit(ad(), done));
  });
  test('the language of the text counts, not only of the title', () => {
    assert.equal(fit(ad({ lang: 'fr' })), null);
    assert.ok(fit(ad({ lang: 'fr' }), { ...card, languages: ['ar', 'en', 'fr'] }));
  });
  test('money is said both ways, and unpaid goes down the list', () => {
    const [paid, silent, unpaid] = [true, undefined, false].map((pay) => fit(ad({ pay })));
    assert.ok(paid.why.includes('paid') && paid.score > silent.score);
    assert.ok(unpaid.care.includes('unpaid') && unpaid.score < silent.score);
  });
  test('a company that brings people over is asked nothing about visas', () => {
    assert.ok(fit(ad()).visa);
    const good = fit(ad({ visa: true, housing: true }));
    assert.ok(!good.visa && good.why.includes('visa') && good.why.includes('housing'));
  });
});

describe('a scholarship for a first degree', () => {
  const pupil = { level: 'school', finish: 2027, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: {} };
  const one = ad({ kind: 'bachelor', title: 'High Fliers Undergraduate Scholarship 2027 in UK', news: true, fields: [], country: 'GB' });
  test('is for someone finishing school, though its title never says "high school"', () => assert.ok(fit(one, pupil)));
  test('is not put in front of someone already in university', () => assert.equal(fit(one), null));
  test('keeps to the nationality it names', () => assert.equal(fit({ ...one, only: ['NG'] }, pupil), null));
});

test('an ad that asks for money to apply says so, to everyone who sees it', () => {
  const one = ad({ kind: 'scholarship', news: true, fields: [], fee: 'HK$300' });
  assert.ok(fit(one).care.includes('fee'));
  assert.ok(asks(one).includes('fee'));
  assert.ok(!asks(ad()).includes('fee'));
});

describe('an ad that gives its ages', () => {
  const pupil = { level: 'school', finish: 2027, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: {} };
  const camp = (over = {}) => ad({ kind: 'exchange', title: 'Culture Camp 2027', news: true, fields: [], ages: [17, 40], ...over });
  test('reaches someone still in high school when they are old enough', () => {
    assert.ok(fit(camp(), { ...pupil, age: 17 }));
    assert.ok(fit(camp(), pupil), 'most are seventeen in their last year');
    assert.equal(fit(camp(), { ...pupil, age: 15 }), null);
    assert.equal(fit(camp({ ages: [18, 35] }), pupil), null);
    assert.equal(fit(camp({ ages: undefined }), pupil), null, 'an ad that names neither ages nor high school stays a maybe');
    assert.equal(fit(camp({ kind: 'internship', fields: ['computing'] }), pupil), null, 'a job is not for pupils because of an age');
  });
  test('is closed to whoever is outside them, and says them to whoever gave no age', () => {
    assert.equal(fit(camp({ ages: [15, 17] }), { ...card, age: 21 }), null);
    assert.ok(!fit(camp(), { ...card, age: 21 }).care.includes('ages'));
    assert.ok(fit(camp()).care.includes('ages'));
    assert.ok(asks(camp()).includes('ages'));
  });
});
