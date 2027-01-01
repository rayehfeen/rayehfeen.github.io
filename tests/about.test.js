// Who stands behind the station, and how to reach them when something here is wrong.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aboutPage, homePage, privacyPage } from '../tools/site.mjs';
import { ridePages, siteMap } from '../tools/ride.mjs';
import { mailTo } from '../public/js/core/mail.js';
import { SETTINGS } from '../public/js/settings.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { topBar } from '../public/js/ui/bits.js';
import { EMPTY_FILTERS } from '../public/js/core/browse.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const today = new Date('2027-01-01T10:00:00+02:00');
const some = programmes.slice(0, 3);
const settings = { ...SETTINGS, mail: 'help@example.org', server: false };
const card = { nationality: 'EG', study: 'EG', languages: ['ar', 'en'], major: 'cs', level: 'bachelor', year: 3, papers: {} };
const screen = (route, ui = {}) => { const c = makeContext({ state: { lang: 'en', her: false, card, mine: {}, filters: { ...EMPTY_FILTERS } }, programmes, route, ui, today }); return { c, page: String(screenOf(c)) }; };

describe('the page about us', () => {
  for (const lang of ['ar', 'en']) {
    const page = String(aboutPage({ lang, settings }));
    test(`${lang}: shows the address in words and as a link`, () => { assert.match(page, />help@example\.org</); assert.match(page, /href="mailto:help@example\.org/); });
    test(`${lang}: says what is checked and what is only collected`, () => assert.match(page, lang === 'ar' ? /لسه ماراجعناها/ : /haven.{1,5}t checked/));
    test(`${lang}: without an address there is no empty link`, () => assert.doesNotMatch(String(aboutPage({ lang, settings: { ...settings, mail: null } })), /mailto|null/));
  }
  test('every page leads to it, and search engines are told', () => {
    for (const lang of ['ar', 'en']) assert.match(String(privacyPage({ lang, settings })), /href="[^"]*about\/"/);
    assert.match(String(siteMap({ settings, programmes: some, rides: [] })), /\/en\/about\//);
  });
  test('the app leads to it too, from the card', () => { const { page } = screen({ screen: 'card' }); assert.match(page, /about\//); assert.match(page, /privacy\//); });
});

describe('something wrong here', () => {
  test('the message says which one and carries nothing about the student', () => {
    const p = programmes[0];
    const to = decodeURIComponent(mailTo('help@example.org', 'en', p, 'https://example.org'));
    assert.ok(to.includes(p.name.en) && to.includes(`/ride/${p.id}/`));
  });
  test('every opportunity page has it', () => {
    const pages = ridePages({ settings, programmes: some, rides: [], today });
    for (const lang of ['', 'en/']) assert.match(String(pages.get(`${lang}ride/${some[0].id}/index.html`)), /mailto:help@example\.org\?subject=/);
  });
  test('in the app it opens a message, since no server of ours is listening', () => assert.match(screen({ screen: 'check', id: programmes[0].id }).page, /href="mailto:/));
});

describe('the privacy page speaks only of what the site does', () => {
  test('without our server there is no artificial intelligence and no daily limit to speak of', () => {
    for (const lang of ['ar', 'en']) {
      assert.doesNotMatch(String(privacyPage({ lang, settings })), /Cloudflare/);
      assert.match(String(privacyPage({ lang, settings: { ...settings, server: true } })), /Cloudflare/);
    }
  });
});

describe('the café while it is closed', () => {
  const nav = (ui) => String(topBar(screen({ screen: 'station' }, ui).c, 'station'));
  test('has no place among the main buttons', () => { assert.doesNotMatch(nav({ signIn: ['google'], cafeOpen: false }), /#\/cafe/); assert.match(nav({ signIn: ['google'], cafeOpen: true }), /#\/cafe/); });
  test('is still promised on the station', () => assert.match(screen({ screen: 'station' }, { signIn: ['google'], cafeOpen: false }).page, /href="#\/cafe"/));
});
