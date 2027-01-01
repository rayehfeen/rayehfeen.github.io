// Inside the Android app the page has a helper called StationPhone. The website never has it.
import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { linkTo, placesOf, newer } from '../public/js/core/link.js';
import { notifyState, askToNotify, shareWithWorker, showDue, forget } from '../public/js/ui/reminders.js';
import { download, printPage } from '../public/js/ui/device.js';

const calls = [];
const helper = (state = 'granted') => ({
  notifyState: () => state,
  askToNotify() { calls.push(['ask']); setTimeout(() => globalThis.stationAnswer('granted')); },
  remind(json) { calls.push(['remind', JSON.parse(json)]); },
  file(...a) { calls.push(['file', ...a]); },
  print(name) { calls.push(['print', name]); },
});
afterEach(() => { delete globalThis.StationPhone; calls.length = 0; });

const programme = { id: 'cern-summer', apply: 'https://careers.cern/summer', deadline: '2027-01-15T23:59:00+01:00', city: { ar: 'جنيف', en: 'Geneva' } };
const state = { lang: 'en', reminded: [], mine: { 'cern-summer': { saved: true } } };

describe('the link a student sends to a friend', () => {
  const here = 'http://localhost:4173/app/';
  test('is this site when there is no public address yet', () => assert.equal(linkTo({ programme, here, site: null, inPhone: false }), 'http://localhost:4173/app/#/check/cern-summer'));
  test('from the phone app it never points inside the phone', () => {
    assert.equal(linkTo({ programme, here: 'https://appassets.androidplatform.net/app/', site: null, inPhone: true }), programme.apply);
    assert.equal(linkTo({ programme, here: 'https://appassets.androidplatform.net/app/', site: 'https://example.com/', inPhone: true, lang: 'ar' }), 'https://example.com/ride/cern-summer/');
  });
});

describe('reminders in the phone app', () => {
  test('the phone says whether it may remind, and asks itself', async () => {
    globalThis.StationPhone = helper('default');
    assert.equal(notifyState(), 'default');
    assert.equal(await askToNotify(), 'granted');
    assert.deepEqual(calls, [['ask']]);
  });
  test('the phone gets the day, the city and the words, and nothing about the student', async () => {
    globalThis.StationPhone = helper();
    await shareWithWorker({ ...state, card: { gpa: 3 } }, [programme]);
    const [[, items]] = calls;
    assert.deepEqual(Object.keys(items[0]).sort(), ['day', 'id', 'time', 'title', 'words']);
    assert.equal(items[0].time, Date.parse(programme.deadline));
    assert.equal(items[0].day * 86400e3, Date.parse('2027-01-15'));
    assert.equal(items[0].title, 'Geneva');
    assert.equal(items[0].words[0], 'Last day today');
    assert.deepEqual(Object.keys(items[0].words).map(Number), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  });
  test('the page does not remind a second time, and wiping clears the phone too', async () => {
    globalThis.StationPhone = helper();
    assert.deepEqual(await showDue(state, [programme]), []);
    await forget();
    assert.deepEqual(calls.at(-1), ['remind', []]);
  });
});

describe('files and printing in the phone app', () => {
  test('a file goes to the phone whole, Arabic included', async () => {
    globalThis.StationPhone = helper();
    await download(new Blob(['BEGIN:VCALENDAR جنيف'], { type: 'text/calendar' }), 'deadlines.ics');
    const [kind, name, type, data] = calls[0];
    assert.deepEqual([kind, name, type], ['file', 'deadlines.ics', 'text/calendar']);
    assert.equal(Buffer.from(data, 'base64').toString('utf8'), 'BEGIN:VCALENDAR جنيف');
  });
  test('a big picture is not cut', async () => {
    globalThis.StationPhone = helper();
    const bytes = new Uint8Array(400000).map((_, i) => i % 251);
    await download(new Blob([bytes], { type: 'image/png' }), 'my-card.png');
    assert.deepEqual(new Uint8Array(Buffer.from(calls[0][3], 'base64')), bytes);
  });
  test('printing uses the phone', () => { globalThis.StationPhone = helper(); printPage('Geneva'); assert.deepEqual(calls, [['print', 'Geneva']]); });
});

describe('the newest list in the phone app', () => {
  const packed = { updated: '2026-12-25', items: [] };
  const answer = (updated, ok = true) => ({ ok, json: async () => ({ updated, items: [] }) });
  test('the website reads its own files', () => {
    assert.deepEqual(placesOf({ file: 'fresh.json', site: 'https://example.com', inPhone: false }), ['../data/fresh.json']);
    assert.deepEqual(placesOf({ file: 'fresh.json', site: null, inPhone: true }), ['../data/fresh.json']);
  });
  test('the phone reads what was packed, then what the site has today', () => assert.deepEqual(placesOf({ file: 'fresh.json', site: 'https://example.com/', inPhone: true }), ['../data/fresh.json', 'https://example.com/data/fresh.json']));
  test('a newer list from the site wins, an older or broken one never does', async () => {
    assert.equal((await newer(packed, 'https://example.com/data/fresh.json', async () => answer('2026-12-27'))).updated, '2026-12-27');
    assert.equal(await newer(packed, 'https://example.com/data/fresh.json', async () => answer('2026-12-20')), null);
    assert.equal(await newer(packed, 'https://example.com/data/fresh.json', async () => answer('2026-12-27', false)), null);
    assert.equal(await newer(packed, 'https://example.com/data/fresh.json', async () => { throw new TypeError('offline'); }), null);
    assert.equal(await newer(packed, 'https://example.com/data/fresh.json', async () => ({ ok: true, json: async () => ({ updated: '2026-12-27' }) }), 'items'), null, 'a list without its rides');
  });
  test('with no internet, yesterday\'s download is better than the packed list', async () => {
    const asked = [];
    const get = async (url, { cache }) => { asked.push(cache); if (cache !== 'force-cache') throw new TypeError('offline'); return answer('2026-12-26'); };
    assert.equal((await newer(packed, 'https://example.com/data/fresh.json', get)).updated, '2026-12-26');
    assert.deepEqual(asked, ['no-cache', 'force-cache']);
  });
  test('an old app never reads a list written for a newer one', async () => assert.equal(await newer(packed, 'https://example.com/data/fresh.json', async () => ({ ok: true, json: async () => ({ updated: '2027-05-01', items: [], format: 2 }) }), 'items'), null));
});
