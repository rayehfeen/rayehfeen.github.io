// The café: who may sit, what a post may hold, and what never leaves the phone.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { postTrouble, TOPICS, SEATS, LONG } from '../public/js/core/cafe.js';
import { openRoom } from '../public/js/core/caferoom.js';
import { openAccount } from '../public/js/ui/account.js';
import { SETTINGS } from '../public/js/settings.js';
import { makeContext, screenOf } from '../public/js/ui/context.js';
import { appPolicy, privacyPage } from '../tools/site.mjs';

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const { programmes } = JSON.parse(read('public/data/programmes.json'));
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const card = { major: 'pharmacy', level: 'bachelor', year: 3, finish: 2029, age: 20, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], gpa: { value: 3.41, scale: 4 }, papers: { cv: true } };
const google = { apiKey: 'k', authDomain: 'rayeh-test.firebaseapp.com', projectId: 'rayeh-test', appId: 'a', with: ['google'] };

/** A café kept in memory that writes down everything it is given. */
function pretend({ seats = 3, open = true, owner = false } = {}) {
  const heard = []; const posts = []; let me = null; const sat = new Set(); const door = { seats, open }; let n = 0;
  const hear = (what, x) => heard.push([what, x]);
  return { heard, posts, door,
    api: {
      who: async () => me, signIn: async (by) => { hear('signIn', by); me = 'u1'; return me; }, signOut: async () => { me = null; },
      door: async () => ({ ...door }), seated: async () => sat.has(me), isOwner: async () => owner && Boolean(me),
      sit: async () => { hear('sit'); sat.add(me); door.seats += 1; },
      leave: async () => { hear('leave'); sat.delete(me); door.seats -= 1; for (const p of posts.filter((x) => x.by === me)) posts.splice(posts.indexOf(p), 1); me = null; },
      setOpen: async (v) => { door.open = v; },
      one: async (id) => posts.find((p) => p.id === id && p.state === 'up') ?? null,
      posts: async (to) => posts.filter((p) => p.state === 'up' && p.to === to), mine: async () => posts.filter((p) => p.by === me), waiting: async () => posts.filter((p) => ['waiting', 'reported'].includes(p.state)),
      send: async (p) => { hear('send', p); posts.unshift({ id: `p${++n}`, by: me, state: 'waiting', ...p }); }, remove: async (id) => { posts.splice(posts.findIndex((p) => p.id === id), 1); },
      report: async (id) => { posts.find((p) => p.id === id).state = 'reported'; }, decide: async (id, state) => { posts.find((p) => p.id === id).state = state; },
    } };
}
const good = { nick: 'منة', text: 'حد قدّم على سيرن قبل كده؟ الجواب التاني كان من مين؟', topic: 'question', to: '' };

describe('what a post may hold', () => {
  test('ordinary questions and stories pass, with dates, grades and money in them', () => {
    for (const text of [good.text, 'المعدل 3.4 من 4 والموعد 2027-01-15، ينفع؟', 'المصاريف كانت 10000-15000 جنيه في السنة', 'I got rejected twice, then DAAD said yes in 2025/2026.', 'اتقبلت بعد ٣ مرات. الدرس: ابدأ الورق قبلها بـ ٦ شهور.']) assert.equal(postTrouble({ ...good, text }), null, text);
  });
  test('a link is refused, however it is written', () => { for (const text of ['شوف https://x.y/z كده', 'ادخل على www.best-visa.info', 'كلموني على wa.me/2010', 'قناة t.me/visa هنا', 'الموقع visa-egypt.com ممتاز', 'BIT.LY/abc for details']) assert.equal(postTrouble({ ...good, text }), 'link', text); });
  test('a phone number is refused, in both kinds of digits', () => { for (const text of ['رقمي 01012345678 كلمني', 'كلمني ٠١٠١٢٣٤٥٦٧٨ بالليل', 'call +20 101 234 5678 now', 'رقمي 010-1234-5678 واتس']) assert.equal(postTrouble({ ...good, text }), 'phone', text); });
  test('an email or an account name is refused', () => { assert.equal(postTrouble({ ...good, text: 'ابعتوا على someone@example.com' }), 'email'); assert.equal(postTrouble({ ...good, text: 'ضيفوني @visa_agent هناك' }), 'handle'); });
  test('too short, too long, no name, or a number for a name', () => {
    assert.equal(postTrouble({ ...good, text: '  هاي ' }), 'short'); assert.equal(postTrouble({ ...good, text: 'ا'.repeat(LONG + 1) }), 'long');
    assert.equal(postTrouble({ ...good, nick: ' ' }), 'nick'); assert.equal(postTrouble({ ...good, nick: '01012345678' }), 'nick'); assert.equal(postTrouble({ ...good, nick: 'x'.repeat(21) }), 'nick');
  });
  test('Google checks the same limits, so nobody goes round the page', () => {
    const rules = read('cafe/firestore.rules');
    assert.ok(rules.includes(`size() <= ${LONG}`)); for (const t of TOPICS) assert.ok(rules.includes(`'${t}'`), t);
    assert.match(rules, /state == 'waiting'/); assert.ok(!/allow (read|write|create|update|delete)[^;]*: if true/.test(rules.replace(/match \/cafe\/door \{[^}]*\}/, '')), 'only the door is open to everyone');
  });
});

describe('the room', () => {
  test('signing in takes one seat, and coming back does not take another', async () => {
    const p = pretend(); const r = openRoom(p.api, () => {}); await r.enter('');
    assert.equal(r.state.phase, 'ready'); assert.equal(r.state.me, null);
    await r.act('signIn', 'google'); assert.equal(r.state.me.seated, true); assert.equal(r.state.door.seats, 4);
    await r.enter(''); await r.act('signIn', 'google'); assert.equal(r.state.door.seats, 4);
  });
  test('a post waits for the owner, then everyone sees it', async () => {
    const p = pretend({ owner: true }); const r = openRoom(p.api, () => {}); await r.enter(''); await r.act('signIn', 'google');
    assert.equal(await r.act('send', good), true); assert.equal(r.state.posts.length, 0); assert.equal(r.state.mine.length, 1); assert.equal(r.state.waiting.length, 1);
    await r.act('decide', r.state.waiting[0].id, 'up'); assert.equal(r.state.posts.length, 1); assert.equal(r.state.waiting.length, 0);
  });
  test('a reported post disappears until the owner has looked at it', async () => {
    const p = pretend({ owner: true }); p.posts.push({ id: 'a', by: 'u9', state: 'up', ...good }); const r = openRoom(p.api, () => {}); await r.enter(''); await r.act('signIn', 'google');
    assert.equal(r.state.posts.length, 1); await r.act('report', 'a'); assert.equal(r.state.posts.length, 0); assert.equal(r.state.waiting[0].id, 'a');
  });
  test('replies come with the post they answer, and a post that is gone says so', async () => {
    const p = pretend(); p.posts.push({ id: 'a', by: 'u9', state: 'up', ...good }, { id: 'b', by: 'u8', state: 'up', ...good, text: 'من الدكتور', to: 'a' }); const r = openRoom(p.api, () => {});
    await r.enter('a'); assert.equal(r.state.parent.id, 'a'); assert.deepEqual(r.state.posts.map((x) => x.id), ['b']);
    await r.enter('zzz'); assert.equal(r.state.parent, null); await r.enter(''); assert.equal(r.state.parent, null);
  });
  test('a refused post is never sent', async () => {
    const p = pretend(); const r = openRoom(p.api, () => {}); await r.enter(''); await r.act('signIn', 'google');
    assert.equal(await r.act('send', { ...good, text: 'رقمي 01012345678 كلمني' }), false); assert.equal(r.state.trouble, 'phone'); assert.ok(!p.heard.some(([w]) => w === 'send'));
  });
  test('leaving gives the seat back and takes the posts away', async () => {
    const p = pretend(); const r = openRoom(p.api, () => {}); await r.enter(''); await r.act('signIn', 'google'); await r.act('send', good); await r.act('leave');
    assert.equal(r.state.me, null); assert.equal(r.state.door.seats, 3); assert.equal(p.posts.length, 0);
  });
  test('nothing but the post itself is ever handed over', async () => {
    const p = pretend(); const r = openRoom(p.api, () => {}); await r.enter(''); await r.act('signIn', 'google'); await r.act('send', { ...good, card, gpa: 3.41, email: 'x@y.z' });
    assert.deepEqual(Object.keys(p.heard.find(([w]) => w === 'send')[1]).sort(), ['nick', 'text', 'to', 'topic']); assert.ok(!JSON.stringify(p.heard).includes('3.41'));
  });
  test('no connection says so, and a closed window is not an error', async () => {
    const down = openRoom({ ...pretend().api, door: async () => { throw new Error('offline'); } }, () => {}); await down.enter(''); assert.equal(down.state.phase, 'broken');
    const p = pretend(); const r = openRoom({ ...p.api, signIn: async () => { throw Object.assign(new Error('x'), { code: 'auth/popup-closed-by-user' }); } }, () => {}); await r.enter(''); await r.act('signIn', 'google');
    assert.equal(r.state.trouble, null); assert.equal(r.state.me, null);
    const b = openRoom({ ...p.api, signIn: async () => { throw Object.assign(new Error('x'), { code: 'auth/popup-blocked' }); } }, () => {}); await b.enter(''); await b.act('signIn', 'google'); assert.equal(b.state.trouble, 'blocked');
  });
});

describe('what is handed to Google', () => {
  test('a seat and the count go together, a post is written once and waits, and the settings carry no extras', async () => {
    const wrote = []; const auth = { currentUser: null, authStateReady: async () => {} }; let config = null;
    const parts = {
      app: { initializeApp: (c) => { config = c; return {}; } },
      auth: { getAuth: () => auth, GoogleAuthProvider: class {}, signInWithPopup: async () => { auth.currentUser = { uid: 'u1' }; return { user: auth.currentUser }; }, signOut: async () => { auth.currentUser = null; } },
      'firestore-lite': { getFirestore: () => ({}), doc: (_, ...p) => p.join('/'), collection: (_, n) => n, query: (...x) => x, where: (...x) => x, limit: (n) => n, serverTimestamp: () => 'NOW', increment: (n) => `+${n}`, getDoc: async () => ({ exists: () => false }), getDocs: async () => ({ docs: [] }),
        writeBatch: () => { const b = []; return { set: (...x) => b.push(['set', ...x]), update: (...x) => b.push(['update', ...x]), delete: (...x) => b.push(['delete', ...x]), commit: async () => wrote.push(b) }; } },
    };
    const api = await openAccount(google, 'ar', async (p) => parts[p]);
    assert.ok(!('with' in config)); assert.equal(await api.who(), null); await api.signIn('google'); assert.equal(await api.who(), 'u1');
    await api.sit(); assert.deepEqual(wrote[0], [['set', 'seats/u1', { at: 'NOW' }], ['set', 'cafe/door', { seats: 1, open: false }]]);
    await api.send(good); const [[, where, post], [, seat, last]] = wrote[1]; assert.match(where, /^posts\/\d{13}[a-z0-9]{6}$/); assert.deepEqual(Object.keys(post).sort(), ['at', 'by', 'nick', 'state', 'text', 'to', 'topic']); assert.equal(post.state, 'waiting'); assert.deepEqual([seat, last], ['seats/u1', { last: 'NOW' }]);
  });
});

describe('on screen', () => {
  const at = (screen, { cafe = null, withs = null, lang = 'ar', who = card, id = '' } = {}) => String(screenOf(makeContext({ state: { lang, her: false, card: who, mine: {}, filters: null }, programmes, route: { screen, id }, ui: { cafe, signIn: withs }, today: TODAY })));
  const ready = (x = {}) => ({ phase: 'ready', door: { seats: 12, open: false }, me: null, posts: [], mine: [], waiting: [], to: '', trouble: null, ...x });
  const clean = (s) => assert.ok(!/undefined|\[object|NaN|>null</.test(s), s.match(/.{60}(undefined|\[object|NaN|>null<).{30}/s)?.[0]);
  test('until Google is set up there is no sign-in and no café anywhere', () => {
    assert.ok(SETTINGS.firebase === null || typeof SETTINGS.firebase === 'object');
    for (const s of ['station', 'card', 'cafe', 'trips']) { const page = at(s); assert.ok(!page.includes('cafe-in') && !page.includes('#/cafe'), s); }
  });
  test('once it is, the station leads there, and the front pages never ask', () => { assert.ok(at('station', { withs: ['google'] }).includes('href="#/cafe"')); assert.ok(!at('station', { withs: ['google'] }).includes('cafe-in')); });
  test('before it opens: how many seats are taken, one button, and 18 and over', () => {
    for (const lang of ['ar', 'en']) { const s = at('cafe', { cafe: ready(), withs: ['google'], lang }); clean(s); assert.match(s, /data-do="cafe-in"/); assert.match(s, /id="cafe-adult"/); assert.match(s, lang === 'ar' ? /١٢/ : /12/); }
    const young = at('cafe', { cafe: ready(), withs: ['google'], who: { ...card, age: 17 } }); assert.ok(!young.includes('cafe-in'));
  });
  test('open: posts are escaped, writing needs a seat, reading does not', () => {
    const posts = [{ id: 'a1', by: 'u2', nick: 'Sara', text: '<img src=x onerror=alert(1)>', topic: 'story', to: '', at: '2026-12-20T10:00:00Z' }];
    const s = at('cafe', { cafe: ready({ door: { seats: 120, open: true }, posts }), withs: ['google'] }); clean(s); assert.ok(!s.includes('<img src=x')); assert.ok(!s.includes('id="cafe-text"')); assert.match(s, /cafe-in/);
    for (const lang of ['ar', 'en']) { const mine = at('cafe', { cafe: ready({ door: { seats: 120, open: true }, posts, me: { id: 'u1', seated: true, owner: true }, mine: [{ ...posts[0], id: 'b', state: 'waiting' }], waiting: posts }), withs: ['google'], lang }); clean(mine); assert.match(mine, /id="cafe-text"/); assert.match(mine, /data-do="cafe-leave"/); assert.match(mine, /data-do="cafe-ok"/); }
  });
  test('a reply page shows the question, and one that is gone offers no box to write in', () => {
    const q = { id: 'a1', by: 'u2', nick: 'Sara', text: 'سؤال عن الورق', topic: 'story', to: '', at: '2026-12-20T10:00:00Z' }; const me = { id: 'u1', seated: true, owner: false };
    const s = at('cafe', { cafe: ready({ door: { seats: 120, open: true }, to: 'a1', parent: q, me }), withs: ['google'], id: 'a1' }); clean(s); assert.ok(s.includes('سؤال عن الورق')); assert.match(s, /id="cafe-text"/);
    const gone = at('cafe', { cafe: ready({ door: { seats: 120, open: true }, to: 'zz', parent: null, me }), withs: ['google'], id: 'zz' }); clean(gone); assert.ok(!gone.includes('id="cafe-text"'));
  });
  test('while the café is closed its owner is told to open it first, not given a form Google would refuse', () => {
    const owner = { id: 'u1', seated: true, owner: true };
    for (const lang of ['ar', 'en']) {
      const shut = at('cafe', { cafe: ready({ me: owner }), withs: ['google'], lang }); clean(shut);
      assert.ok(!shut.includes('cafe-send')); assert.ok(shut.includes('data-key="cafe-shut"')); assert.ok(shut.includes('data-do="cafe-open"'));
      const open = at('cafe', { cafe: ready({ me: owner, door: { seats: 12, open: true } }), withs: ['google'], lang });
      assert.ok(open.includes('cafe-send')); assert.ok(!open.includes('cafe-shut'));
    }
  });
  test('waiting and broken say what is going on', () => { for (const phase of ['wait', 'broken']) clean(at('cafe', { cafe: { ...ready(), phase }, withs: ['google'] })); });
  test('the page may talk to Google only when sign-in is on, and the privacy page says so', () => {
    assert.ok(!/https:/.test(appPolicy(null))); assert.match(appPolicy(google), /https:\/\/rayeh-test\.firebaseapp\.com/); assert.ok(!/\*|unsafe-eval/.test(appPolicy(google)));
    for (const lang of ['ar', 'en']) { assert.ok(!/Firebase/.test(privacyPage({ lang, settings: { ...SETTINGS, firebase: null } }))); assert.match(String(privacyPage({ lang, settings: { ...SETTINGS, firebase: google } })), /Firebase/); }
  });
  test('it opens at a hundred', () => assert.equal(SEATS, 100));
});
