// One page for every opportunity, so a search engine and a friend's message can both show it.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { SETTINGS } from '../public/js/settings.js';
import { expand } from '../public/js/core/family.js';
import { HIDDEN } from '../public/js/core/browse.js';
import { linkTo } from '../public/js/core/link.js';
import { shortDate } from '../public/js/ui/words.js';
import { judge } from '../public/js/core/check.js';
import { ridePages, siteMap } from '../tools/ride.mjs';
import { homePage } from '../tools/site.mjs';
import { forPhone } from '../tools/phone-list.mjs';

const read = async (p) => JSON.parse(await readFile(new URL(`../public/data/${p}`, import.meta.url), 'utf8'));
const { programmes, updated } = await read('programmes.json');
const today = new Date('2026-12-31T10:00:00+02:00');
const rides = expand(programmes, (await read('families.json')).families, today);
const every = [...programmes, ...rides];
const shown = every.filter((p) => !HIDDEN.includes(p.kind));
const settings = { ...SETTINGS, url: 'https://example.org' };
const pages = ridePages({ settings, programmes, rides, today });
const plain = (s) => s.replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
const of = (id, lang) => pages.get(`${lang === 'en' ? 'en/' : ''}ride/${id}/index.html`);
const both = (go) => { for (const lang of ['ar', 'en']) for (const p of shown) go(p, lang, of(p.id, lang)); };

describe('a page for every opportunity', () => {
  test('in both languages, and none for a line that is put away', () => {
    both((p, lang, page) => assert.ok(page, `${lang} ${p.id}`));
    for (const p of every.filter((x) => HIDDEN.includes(x.kind))) assert.equal(of(p.id, 'ar'), undefined, p.id);
    assert.equal(pages.size, shown.length * 2 + 2);
  });
  test('has its own name, words and picture for a search engine and for a message', async () => {
    const titles = new Set();
    const pictures = new Set();
    both((p, lang, page) => {
      const title = plain(page.match(/<title>(.*?)<\/title>/)[1]);
      assert.ok(title.includes(p.name[lang]), `${p.id}: ${title}`);
      const about = plain(page.match(/<meta name="description" content="(.*?)"/)[1]);
      assert.ok(about.length > 40 && about.length < 260, `${p.id} ${lang} ${about.length}: ${about}`);
      const here = `https://example.org/${lang === 'en' ? 'en/' : ''}ride/${p.id}/`;
      assert.ok(page.includes(`<link rel="canonical" href="${here}">`), p.id);
      assert.ok(page.includes(`<meta property="og:url" content="${here}">`), p.id);
      assert.ok(page.includes(`hreflang="ar" href="https://example.org/ride/${p.id}/"`) && page.includes(`hreflang="en" href="https://example.org/en/ride/${p.id}/"`), p.id);
      titles.add(`${lang} ${title}`);
      pictures.add(page.match(/og:image" content="https:\/\/example\.org\/([^"]+)"/)[1]);
    });
    assert.equal(titles.size, shown.length * 2, 'two pages share a title');
    for (const p of pictures) await access(new URL(`../public/${p}`, import.meta.url));
    assert.ok(pictures.size > 10);
  });
  test('shows every condition with their own sentence, every paper, and who pays', () => {
    both((p, lang, page) => {
      const text = plain(page);
      for (const r of [...(p.rules ?? []), ...(p.tracks ?? []).flatMap((t) => t.rules ?? [])]) if (r.quote) assert.ok(text.includes(r.quote), `${p.id}: ${r.quote}`);
      for (const k of ['housing', 'travel', 'living', 'fees']) if (p.fare[k]) assert.ok(text.includes(p.fare[k].text[lang]), `${p.id} ${k}`);
      assert.ok(text.includes(shortDate(p.checked, lang)), `${p.id} does not say when it was checked`);
      assert.doesNotMatch(text, /undefined|\[object|>null<|NaN/, p.id);
    });
  });
  test('leads to their official page and to our questions about this ride', () => both((p, lang, page) => {
    const text = plain(page);
    assert.ok(text.includes(`href="${p.apply}"`), p.id);
    assert.ok(text.includes(`${lang === 'en' ? '../../../' : '../../'}app/?lang=${lang}#/check/${p.id}"`), p.id);
  }));
  test('never gives a day or an hour their page does not name', () => both((p, lang, page) => {
    const r = judge(p, null, {}, today);
    if (r.notOpenYet && p.window) assert.ok(p.window[lang].includes(shortDate(r.opens, lang)) || !page.replace(/<q .*?<\/q>/gs, '').includes(shortDate(r.opens, lang)), p.id); // what stands in their own sentence is theirs
    if (p.noHour) assert.ok(!page.includes('data-until'), p.id);
  }));
  test('says the hour in Cairo by name, and the year, because nobody knows whose clock is reading', () => {
    both((p, lang, page) => assert.doesNotMatch(page, /بتوقيتك|your time/, p.id));
    assert.match(of('cern-summer', 'ar'), /آخر ميعاد ٢١ يناير ٢٠٢٧\. بيقفل يوم ٢٢ يناير الساعة ١٢:٥٩ ص بتوقيت القاهرة/);
    assert.match(of('cern-summer', 'en'), /Closes 21 January 2027\. That(&#39;|')s 12:59 am on 22 January in Cairo/);
  });
  test('comes out the same on any computer, wherever its clock is set', async () => {
    const code = `import { createHash } from 'node:crypto'; import { readFileSync } from 'node:fs';
      const at = (p) => new URL(p, ${JSON.stringify(new URL('../', import.meta.url).href)});
      const { ridePages } = await import(at('tools/ride.mjs')); const { programmes } = JSON.parse(readFileSync(at('public/data/programmes.json')));
      const h = createHash('sha256'); for (const [k, v] of ridePages({ settings: { name: { ar: 'x', en: 'x' }, url: 'https://e.org' }, programmes, rides: [], today: new Date('2026-12-31T08:00:00Z') })) h.update(k + v); console.log(h.digest('hex'));`;
    const made = await Promise.all(['UTC', 'Africa/Cairo', 'Asia/Tokyo', 'America/Los_Angeles'].map((TZ) => promisify(execFile)(process.execPath, ['--input-type=module', '-e', code], { env: { ...process.env, TZ } }).then((r) => r.stdout.trim())));
    assert.match(made[0], /^[0-9a-f]{64}$/);
    assert.equal(new Set(made).size, 1);
  });
  test('says so when the ride has left, and stops counting', () => {
    const p = shown.find((x) => x.deadline && !x.calls && !x.window && !x.noHour && !x.of);
    const late = ridePages({ settings, programmes: [p], rides: [], today: new Date(Date.parse(p.deadline) + 864e5) }).get(`ride/${p.id}/index.html`);
    assert.match(late, /طلعت خلاص/);
    assert.ok(!late.includes('data-until'));
    assert.match(of(p.id, 'ar'), /data-until/);
  });
  test('names no other opportunity: nobody is pushed towards a name before the questions', () => {
    for (const p of programmes.filter((x) => !HIDDEN.includes(x.kind)).slice(0, 40)) assert.deepEqual([...new Set([...of(p.id, 'en').matchAll(/\/ride\/([a-z0-9-]+)\//g)].map((m) => m[1]))], [p.id]);
  });
  test('every link inside the site leads somewhere', async () => {
    const known = new Set();
    for (const [path, page] of pages) for (const [, to] of page.matchAll(/(?:href|src)="([^"#?]*)/g)) {
      if (!to || /^(https?:|mailto:|data:)/.test(to)) continue;
      const at = new URL(to, `https://x.org/${path}`).pathname.slice(1);
      const file = at === '' || at.endsWith('/') ? `${at}index.html` : at;
      if (!pages.has(file)) known.add(file);
    }
    for (const f of known) await access(new URL(`../public/${f}`, import.meta.url)).catch(() => assert.fail(`nothing at ${f}`));
  });
});

describe('the list of them all', () => {
  for (const lang of ['ar', 'en']) test(`has every name once, by kind, closed until opened (${lang})`, () => {
    const page = pages.get(`${lang === 'en' ? 'en/' : ''}ride/index.html`);
    const ids = [...page.matchAll(/<li[^>]*><a href="([a-z0-9-]+)\/"/g)].map((m) => m[1]);
    assert.deepEqual([...ids].sort(), shown.map((p) => p.id).sort());
    assert.ok((page.match(/<details/g) ?? []).length >= 9);
    assert.doesNotMatch(page, /<details[^>]* open/);
    assert.match(page, /type="search"/);
  });
  test('ends with where else to look: today\'s new ones, then official lists of whole countries, and says we have not checked those', () => { for (const lang of ['ar', 'en']) {
    const page = pages.get(`${lang === 'en' ? 'en/' : ''}ride/index.html`);
    const part = page.slice(page.indexOf('class="g-more"'));
    assert.ok(page.indexOf('class="g-more"') > page.lastIndexOf('class="g-part'));
    assert.match(part, /app\/\?lang=(ar|en)#\/arrivals/);
    const out = [...part.matchAll(/href="(https:[^"]+)" target="_blank" rel="noopener"/g)].map((m) => m[1]);
    assert.ok(out.length >= 5 && new Set(out).size === out.length);
    assert.match(part, lang === 'ar' ? /ما راجعناش/ : /haven(’|'|&#39;)t checked/);
  } });
  test('the front page has a quiet link to it, at the bottom', () => {
    const page = homePage({ lang: 'ar', settings, programmes, rides, updated, fresh: null, today });
    assert.ok(page.lastIndexOf('href="ride/"') > page.indexOf('<footer'));
  });
});

test('a link to the app shows its name and picture in a message too', async () => {
  const app = await readFile(new URL('../public/app/index.html', import.meta.url), 'utf8');
  assert.match(app, /<meta name="description" content="[^"]{30,}">/);
  assert.match(app, /<meta property="og:title" content="رايح فين؟ [^"]+">/);
  assert.match(app, /<meta property="og:image" content="https:\/\/[^"]+\/icons\/share-ar\.png">/);
  assert.equal(app.match(/og:title/g).length, 1);
});

test('the front page carries the line that proves to Google whose site it is, once there is one', () => {
  const page = (google) => homePage({ lang: 'ar', settings: { ...settings, google }, programmes, rides, updated, fresh: null, today });
  assert.match(page('abc_123-x'), /<head>.*<meta name="google-site-verification" content="abc_123-x">.*<\/head>/s);
  assert.doesNotMatch(page(null), /google-site-verification/);
});

describe('the map for search engines', () => {
  const map = siteMap({ settings, programmes, rides });
  test('names every page once, with the day it was last checked', () => {
    const at = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    assert.equal(new Set(at).size, at.length);
    for (const path of pages.keys()) assert.ok(at.includes(`https://example.org/${path.replace('index.html', '')}`), path);
    for (const path of ['', 'en/', 'privacy/', 'en/privacy/']) assert.ok(at.includes(`https://example.org/${path}`), path);
    const cern = programmes.find((p) => p.id === 'cern-summer');
    assert.ok(map.includes(`<loc>https://example.org/ride/cern-summer/</loc><lastmod>${cern.checked}</lastmod>`));
  });
});

describe('the pages stay out of the phone and the offline copy', () => {
  test('of the phone', () => { for (const f of ['ride/index.html', 'ride/cern-summer/index.html', 'en/ride/cern-summer/index.html', 'sitemap.xml', 'js/ride.js', 'css/ride.css']) assert.equal(forPhone(f), false, f); assert.ok(forPhone('en/index.html')); });
  test('of the offline copy', async () => assert.doesNotMatch(await readFile(new URL('../public/sw.js', import.meta.url), 'utf8'), /'(en\/)?ride\/|ride\.(js|css)|sitemap/));
});

describe('a ride sent to a friend', () => {
  const programme = programmes.find((p) => p.id === 'cern-summer');
  const here = 'http://localhost:4173/app/';
  test('opens its own page, in the language it was sent in', () => {
    assert.equal(linkTo({ programme, here, site: 'https://example.org/', inPhone: true, lang: 'ar' }), 'https://example.org/ride/cern-summer/');
    assert.equal(linkTo({ programme, here, site: 'https://example.org', inPhone: false, lang: 'en' }), 'https://example.org/en/ride/cern-summer/');
  });
  test('and a ride of a line that is put away, which has no page, opens in the app', () => assert.equal(linkTo({ programme: { id: 'x-phd', kind: 'phd', apply: 'https://a.b' }, here, site: 'https://example.org', lang: 'ar' }), 'https://example.org/app/#/check/x-phd'));
});
