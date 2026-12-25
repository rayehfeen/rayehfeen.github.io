// How a change on the site reaches someone who already has it: the phone app's list of files, and the notice that a newer copy is here.
import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { phoneList, forPhone, NEEDS } from '../tools/phone-list.mjs';
import { appPolicy, privacyPage } from '../tools/site.mjs';
import { SETTINGS } from '../public/js/settings.js';
import { watchCopy, watchPhone } from '../public/js/ui/renew.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

describe('the list the phone reads', () => {
  const dir = mkdtempSync(join(tmpdir(), 'station-'));
  for (const [f, s] of [['app/index.html', '<p>'], ['js/app.js', 'let موقف'], ['download/a.apk', 'x'], ['sw.js', 'x'], ['phone.txt', 'old']]) { mkdirSync(join(dir, f, '..'), { recursive: true }); writeFileSync(join(dir, f), s); }
  test('names every file once with its fingerprint and size, and says where it ends', async () => {
    const sha = (s) => createHash('sha256').update(s).digest('hex');
    assert.equal(await phoneList(dir, 1798200000), `station 1\nmade 1798200000\nneeds ${NEEDS}\n${sha('<p>')} 3 app/index.html\n${sha('let موقف')} ${Buffer.byteLength('let موقف')} js/app.js\nend 2\n`);
  });
  test('leaves out what only a web server or a browser uses', () => {
    for (const f of ['sw.js', 'robots.txt', '_headers', '404.html', 'manifest.webmanifest', 'phone.txt', 'download/rayeh-feen.apk', 'icons\\share-ar.png', 'icons/mask-512.png']) assert.ok(!forPhone(f), f);
    for (const f of ['app/index.html', 'js/app.js', 'vendor/pdf.min.mjs', 'icons/icon.svg', 'data/fresh.json', 'index.html']) assert.ok(forPhone(f), f);
  });
  test('asks for no more than the phone part can do', () => assert.ok(NEEDS <= Number(read('android/java/app/mawqaf/station/Renewal.java').match(/int PHONE = (\d+);/)[1])));
  test('is made and published every time the site is', () => assert.match(read('.github/workflows/station.yml'), /npm run phone-list[\s\S]*upload-pages-artifact/));
});

test('the page may read our own site by its full address, which is how it is called inside the phone', () => {
  assert.match(appPolicy(null, 'https://someone.github.io/station'), /connect-src 'self' https:\/\/someone\.github\.io(;|$)/);
  assert.match(appPolicy(null), /connect-src 'self'(;|$)/);
});

describe('a newer copy in the browser', () => {
  const setUp = (controller) => {
    const on = {}; const said = []; const done = [];
    const worker = { controller, addEventListener: (k, f) => { on[k] = f; } };
    const page = new EventTarget();
    watchCopy({ worker, page, tell: (go) => said.push(go), reload: () => done.push('reload') });
    return { on, said, done, page };
  };
  test('takes its place at once when nobody has touched the page', () => { const { on, said, done } = setUp({}); on.controllerchange(); assert.deepEqual([said.length, done], [0, ['reload']]); });
  test('asks first when someone is using the page, and never twice', () => {
    const { on, said, done, page } = setUp({});
    page.dispatchEvent(new Event('pointerdown')); on.controllerchange(); on.controllerchange();
    assert.deepEqual([said.length, done], [1, []]);
    said[0](); assert.deepEqual(done, ['reload']);
  });
  test('the first visit is not an update', () => { const { on, said, done } = setUp(null); on.controllerchange?.(); assert.deepEqual([said, done], [[], []]); });
});

describe('a newer copy in the phone app', () => {
  afterEach(() => { delete globalThis.stationRenewed; });
  const setUp = (state) => { const calls = []; const said = []; watchPhone({ phone: { started: () => calls.push('started'), renewed: () => state, renew: () => calls.push('renew') }, tell: (kind, go) => said.push([kind, go]) }); return { calls, said }; };
  test('the page tells the phone it opened, so a broken copy is thrown away', () => assert.deepEqual(setUp('').calls, ['started']));
  test('a copy that is ready is offered, now or when it arrives later', () => {
    const { calls, said } = setUp('new');
    assert.equal(said[0][0], 'new'); said[0][1](); assert.deepEqual(calls, ['started', 'renew']);
    const later = setUp(''); assert.equal(later.said.length, 0); globalThis.stationRenewed('new'); assert.equal(later.said[0][0], 'new');
  });
  test('an app too old for the new pages is sent to the download', () => assert.equal(setUp('old').said[0][0], 'old'));
  test('an app from before this, and the website, are left alone', () => { watchPhone({ phone: { print() {} }, tell: () => assert.fail() }); watchPhone({ phone: null, tell: () => assert.fail() }); });
});

test('the privacy page says what the phone app asks our site for', () => {
  assert.match(String(privacyPage({ lang: 'en', settings: SETTINGS })), /Android app/); assert.match(String(privacyPage({ lang: 'ar', settings: SETTINGS })), /تطبيق أندرويد/);
});

test('the app says it opened only after the rides are drawn', () => {
  const app = read('public/js/app.js');
  const at = app.indexOf('watchPhone(');
  assert.ok(at > app.indexOf('if (!programmes) return;'));
});
