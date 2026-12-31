// The website when it lives under a longer address, such as someone.github.io/station.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lostPage, homePage } from '../tools/site.mjs';
import { expand } from '../public/js/core/family.js';
import { judge } from '../public/js/core/check.js';
import { SETTINGS } from '../public/js/settings.js';
import { namesIn } from '../tools/apk.mjs';

const links = (html) => [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);

describe('the lost page', () => {
  test('finds its own files from any depth', () => assert.ok(links(lostPage({ settings: { ...SETTINGS, url: null } })).every((l) => l.startsWith('/') && !l.startsWith('//'))));
  test('and under a longer address too', () => {
    const all = links(lostPage({ settings: { ...SETTINGS, url: 'https://someone.github.io/station' } })).filter((l) => !l.startsWith('https:'));
    assert.ok(all.length > 6);
    for (const l of all) assert.ok(l.startsWith('/station/'), l);
  });
});

describe('the front page', () => {
  test('counts the master\'s that wait on a line, once each, and never the closed ones', () => {
    const read = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}.json`, import.meta.url), 'utf8'));
    const { programmes, updated } = read('programmes');
    const today = new Date('2026-12-25T09:00:00Z');
    const { families } = JSON.parse(readFileSync(new URL('./families-2026.json', import.meta.url), 'utf8'));
    const rides = expand(programmes, families, today);
    const masters = (rides) => Number(String(homePage({ lang: 'en', settings: SETTINGS, programmes, rides, updated, fresh: null, today })).match(/data-goal="masters" data-stand="done"[^>]*, (\d+) programmes"/)[1]);
    const open = rides.filter((p) => judge(p, null, {}, today).gone === false).length;
    assert.ok(open > 150);
    assert.equal(masters(rides), masters([]) - 1 + open);
  });
});

describe('the line for online jobs', () => {
  const page = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8');
  test('has its new name in the menu and on its own part of the page, still marked coming soon', () => {
    for (const [file, name, soon] of [['index.html', 'خط الواي فاي', 'قريبًا'], ['en/index.html', 'The Wi-Fi Line', 'Coming soon']]) {
      const p = page(file);
      assert.ok(p.includes(`<a href="#wifi">${name}<sup class="soon">${soon}</sup></a>`), `${file}: menu`);
      assert.match(p, new RegExp(`id="wifi"[\\s\\S]*?<h2>${name}</h2>`));
      assert.doesNotMatch(p, /بيجام|pyjama/i);
    }
  });
});

test('the Android button leads to a real app file, in both languages, and says why the phone asks', () => {
  for (const lang of ['ar', 'en']) {
    const s = readFileSync(new URL(`../public/${lang === 'ar' ? '' : 'en/'}index.html`, import.meta.url), 'utf8');
    const link = s.match(/href="([^"]+\.apk)"/)?.[1];
    assert.equal(link, `${lang === 'ar' ? '' : '../'}${SETTINGS.androidFile}`);
    assert.match(s, lang === 'ar' ? /مش من المتجر/ : /not the Play Store/);
  }
  const file = readFileSync(new URL(`../public/${SETTINGS.androidFile}`, import.meta.url));
  assert.equal(file.toString('latin1', 0, 2), 'PK');
  assert.ok(namesIn(file).includes('classes.dex'));
});

test('the front page shows the café, and only when there is one', () => {
  const { programmes, updated } = JSON.parse(readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
  const page = (lang, firebase) => String(homePage({ lang, settings: { ...SETTINGS, firebase }, programmes, rides: [], updated, fresh: null, today: new Date('2026-12-25T09:00:00Z') }));
  for (const lang of ['ar', 'en']) {
    const on = page(lang, { apiKey: 'k', with: ['google'] });
    assert.ok(on.includes('id="cafe"')); assert.ok(on.includes('href="#cafe"')); assert.ok(on.includes(`app/?lang=${lang}#/cafe`));
    const off = page(lang, null);
    assert.ok(!off.includes('cafe"') && !off.includes('#/cafe'));
  }
});
