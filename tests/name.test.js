// The name is «رايح فين؟». It asks a question, so what follows it reads as the answer.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SETTINGS, after } from '../public/js/settings.js';

const page = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8');
const title = (f) => /<title>(.*?)<\/title>/.exec(page(f))[1];

describe('the name', () => {
  test('is on every page, on the phone icon and in the app', () => {
    assert.match(title('index.html'), /^رايح فين؟ /);
    assert.match(title('en/index.html'), /^Rayeh Feen: /);
    assert.equal(title('app/index.html'), 'رايح فين؟');
    assert.match(title('404.html'), /رايح فين؟/);
    assert.equal(JSON.parse(page('manifest.webmanifest')).short_name, 'رايح فين؟');
  });
  test('the old name is not the name of anything any more', () => {
    for (const f of ['index.html', 'en/index.html', 'privacy/index.html', 'en/privacy/index.html', '404.html', 'app/index.html', 'manifest.webmanifest']) {
      assert.doesNotMatch(page(f).replaceAll(SETTINGS.url, '').replaceAll(`"${new URL(SETTINGS.url).pathname}/`, '"'), /mawqaf/i, f); // the web address may still hold it
      assert.doesNotMatch(page(f), /class="name"[^>]*>الموقف</, f);
    }
  });
  test('no colon follows its question mark', () => {
    assert.equal(after('ar', 'جنيف'), 'رايح فين؟ جنيف');
    assert.equal(after('en', 'Geneva'), 'Rayeh Feen: Geneva');
  });
  test('the big line of the Arabic page is the name, so the corner does not say it a second time', () => {
    const p = page('index.html');
    assert.match(p, /<h1>رايح فين؟<\/h1>/);
    assert.match(p, /<a class="name bare" href="\.\/" aria-label="رايح فين؟">/);
    assert.match(page('en/index.html'), /<a class="name" href="\.\/">.*?Rayeh Feen<\/a>/);
  });
  test('it can name a file', () => assert.match(SETTINGS.file, /^[a-z-]+$/));
});
