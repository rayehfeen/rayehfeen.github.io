// The counter of visits: off until the owner turns it on, and never a word about the person.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SETTINGS } from '../public/js/settings.js';
import { counterOf, sourceOf } from '../public/js/core/count.js';
import { appPolicy, homePage, privacyPage } from '../tools/site.mjs';
import { ridePages } from '../tools/ride.mjs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const site = 'https://rayehfeen.github.io';
/** A visitor: where they are, where they came from, and what their browser says. */
function visit(more = {}, code = 'station') {
  const sent = [];
  const c = counterOf({ code, site, href: `${site}/`, referrer: '', phone: false, robot: false, refuses: false, send: (url) => sent.push(new URL(url)), ...more });
  return { ...c, sent, all: () => sent.map((u) => Object.fromEntries([...u.searchParams].filter(([k]) => k !== 'rnd'))) };
}

describe('while it is off', () => {
  test('nothing is sent, and no page names it', () => {
    const v = visit({}, null);
    v.page(); v.screen('station'); v.did('questions');
    assert.equal(v.sent.length, 0);
    const settings = { ...SETTINGS, counter: null };
    const { programmes, updated } = JSON.parse(read('public/data/programmes.json'));
    const today = new Date('2026-12-31T10:00:00+02:00');
    for (const lang of ['ar', 'en']) assert.doesNotMatch(homePage({ lang, settings, programmes, updated, fresh: null, today }) + privacyPage({ lang, settings }) + appPolicy(null, site, null), /goatcounter/i);
    assert.match(String(privacyPage({ lang: 'en', settings })), /no analytics/);
  });
});

describe('once it is on', () => {
  test('counts a page with where it was opened from, and only once from there', () => {
    const v = visit({ href: `${site}/ride/cern-summer/?from=tiktok`, title: 'CERN' });
    v.page(); v.did('official', 'cern-summer');
    assert.equal(v.sent[0].origin + v.sent[0].pathname, 'https://station.goatcounter.com/count');
    assert.deepEqual(v.all(), [{ p: '/ride/cern-summer/', t: 'CERN', r: 'tiktok' }, { p: 'official/cern-summer', e: 'true' }]);
  });
  test('knows an app by the link we gave it, and any other site by its name alone', () => {
    const from = (search, referrer) => sourceOf({ href: `${site}/${search}`, referrer, site });
    for (const app of ['tiktok', 'instagram', 'youtube', 'facebook']) assert.equal(from(`?from=${app}`, 'https://l.facebook.com/l.php?u=secret'), app);
    assert.equal(from('', 'https://www.google.com/search?q=somebody%27s+question'), 'www.google.com');
    assert.equal(from('?from=<b>someone@mail.com', ''), '');
    assert.equal(from('', `${site}/ride/`), '');
    assert.equal(from('', 'not an address'), '');
  });
  test('names a screen of the app, and never what someone wrote or was sent', () => {
    const v = visit({ href: `${site}/app/?lang=ar#/with/v1.cs.3.ar-en` });
    v.screen('with'); v.screen('check', 'cern-summer'); v.screen('card');
    assert.deepEqual(v.all().map((x) => x.p), ['/app/with', '/app/check/cern-summer', '/app/card']);
    assert.ok(!v.sent.join(' ').includes('v1.cs'));
  });
  test('never sends more than the page, its name, where from, and whether it was a step', () => {
    const v = visit({ href: `${site}/?from=tiktok`, title: 'x' });
    v.page(); v.screen('station'); v.did('questions');
    for (const u of v.sent) for (const k of u.searchParams.keys()) assert.ok(['p', 't', 'r', 'e', 'rnd'].includes(k), k);
  });
  test('leaves out the phone app, this computer, robots, and anyone whose browser asks not to be tracked', () => {
    for (const more of [{ phone: true }, { robot: true }, { refuses: true }, { href: 'http://localhost:4173/' }, { href: 'https://someone-else.org/' }]) { const v = visit(more); v.page(); v.did('questions'); assert.equal(v.sent.length, 0, JSON.stringify(more)); }
  });
  const on = { ...SETTINGS, url: site, counter: 'station' };
  test('every page may talk to that one address and no other, and the privacy page says so', () => {
    const { programmes, updated } = JSON.parse(read('public/data/programmes.json'));
    const today = new Date('2026-12-31T10:00:00+02:00');
    const pages = [homePage({ lang: 'ar', settings: on, programmes, updated, fresh: null, today }), ridePages({ settings: on, programmes: programmes.slice(0, 1), rides: [], today }).get('ride/cern-summer/index.html')];
    for (const p of pages) assert.match(String(p), /connect-src &#39;self&#39; https:\/\/station\.goatcounter\.com;|connect-src 'self' https:\/\/station\.goatcounter\.com;/);
    assert.match(appPolicy(null, site, 'station'), /connect-src 'self' https:\/\/rayehfeen\.github\.io https:\/\/station\.goatcounter\.com(;|$)/);
    for (const lang of ['ar', 'en']) { const s = String(privacyPage({ lang, settings: on })); assert.match(s, /GoatCounter/); assert.doesNotMatch(s, /no analytics|ولا أدوات إحصا/); }
  });
  test('no outside code runs for it: the page sends the count itself', () => { for (const f of ['public/index.html', 'public/app/index.html', 'public/js/count.js', 'public/js/core/count.js']) assert.doesNotMatch(read(f), /zgo\.at|<script[^>]+goatcounter/); });
});
