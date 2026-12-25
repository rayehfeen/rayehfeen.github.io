import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const box = () => { const m = new Map(); return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } }; };
const env = (over = {}) => ({ MODEL: 'x', DAILY_EACH: '2', DAILY_ALL: '100', BOX: box(), SALT: 's', AI: { run: async () => ({ response: 'Ask your professor.' }) }, ASSETS: { fetch: async () => new Response('page') }, ...over });
const post = (path, body, headers = {}) => new Request(`https://site.test${path}`, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://site.test', 'cf-connecting-ip': '1.2.3.4', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const ask = (e, text = 'Where do I get a letter?', h) => worker.fetch(post('/api/ask', { text }, h), e);

describe('the built-in assistant', () => {
  test('answers', async () => assert.equal((await (await ask(env())).json()).answer, 'Ask your professor.'));
  test('reads the newer answer shape too', async () => {
    const e = env({ AI: { run: async () => ({ choices: [{ message: { content: 'Hi' } }] }) } });
    assert.equal((await (await ask(e)).json()).answer, 'Hi');
  });
  test('stops one student after the daily limit, not the next one', async () => {
    const e = env();
    await ask(e); await ask(e);
    assert.equal((await ask(e)).status, 429);
    assert.equal((await ask(e, 'hi there', { 'cf-connecting-ip': '5.6.7.8' })).status, 200);
  });
  test('stops everyone when the free share for the day is used', async () => assert.equal((await ask(env({ DAILY_ALL: '0' }))).status, 429));
  test('refuses other sites, empty questions and very long ones', async () => {
    assert.equal((await ask(env(), 'hi there', { origin: 'https://evil.test' })).status, 403);
    assert.equal((await ask(env(), '')).status, 400);
    assert.equal((await ask(env(), 'x'.repeat(9000))).status, 400);
    assert.equal((await worker.fetch(post('/api/ask', '{broken'), env())).status, 400);
  });
  test('an AI failure is an honest error, never a made-up answer', async () => assert.equal((await ask(env({ AI: { run: async () => { throw new Error('down'); } } }))).status, 502));
  test('never keeps the address or the question', async () => {
    const e = env();
    await ask(e, 'my secret question');
    const all = JSON.stringify([...e.BOX.m]);
    assert.ok(!all.includes('1.2.3.4') && !all.includes('secret'));
  });
});

describe('wrong-answer reports', () => {
  test('keep only the programme and the rules, never extra text', async () => {
    const e = env();
    const res = await worker.fetch(post('/api/report', { programme: 'nus-iris', verdict: 'ask', unclear: ['gpa', '<script>'], name: 'Sara' }), e);
    assert.equal(res.status, 200);
    const kept = JSON.stringify([...e.BOX.m]);
    assert.ok(kept.includes('nus-iris') && kept.includes('gpa') && !kept.includes('Sara') && !kept.includes('script'));
  });
  test('refuse an unknown shape', async () => assert.equal((await worker.fetch(post('/api/report', { programme: '../x' }), env())).status, 400));
});

test('says it is awake only when the assistant is connected', async () => {
  const health = (e) => worker.fetch(new Request('https://site.test/api/health'), e).then((r) => r.json());
  assert.equal((await health(env())).ok, true);
  assert.equal((await health(env({ AI: undefined }))).ok, false);
});
