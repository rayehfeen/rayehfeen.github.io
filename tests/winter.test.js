// Snow that piles up and can be brushed away, and the days it belongs to.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { season, snows, makePile, land, settle, brush, dust, restingPlace, course, TIPS, tipFor } from '../public/js/core/winter.js';
import { santaBus } from '../public/js/ui/art.js';

const on = (iso) => season(new Date(`${iso}T12:00:00`));
const sum = (p) => p.h.reduce((a, b) => a + b, 0);

describe('the season', () => {
  test('snow from December to the end of February', () => {
    for (const d of ['2026-12-01', '2026-12-31', '2027-01-15', '2027-02-28']) assert.equal(on(d).snow, true, d);
    for (const d of ['2026-11-30', '2027-03-01', '2027-07-10']) assert.equal(on(d).snow, false, d);
  });
  test('Christmas things from 15 December to 7 January, for both Christmases', () => {
    for (const d of ['2026-12-15', '2026-12-25', '2027-01-07']) assert.equal(on(d).feast, true, d);
    for (const d of ['2026-12-14', '2027-01-08', '2027-02-01']) assert.equal(on(d).feast, false, d);
  });
  test('the student has the last word, then the device, then the date', () => {
    const winter = new Date('2026-12-25T12:00:00');
    const summer = new Date('2027-07-01T12:00:00');
    assert.equal(snows({ choice: null, calm: false, today: winter }), true);
    assert.equal(snows({ choice: null, calm: true, today: winter }), false);
    assert.equal(snows({ choice: false, calm: false, today: winter }), false);
    assert.equal(snows({ choice: true, calm: true, today: winter }), true);
    assert.equal(snows({ choice: true, calm: false, today: summer }), false, 'no snow in July');
  });
});

describe('a pile', () => {
  test('grows where a flake lands', () => {
    const p = makePile(300, 30);
    land(p, 150, 3);
    assert.ok(sum(p) > 0);
    assert.ok(p.h[Math.round(150 / p.step)] > p.h[0]);
  });
  test('never grows past its height, however long it snows', () => {
    const p = makePile(200, 20);
    for (let i = 0; i < 5000; i++) land(p, (i * 37) % 200, 4);
    assert.ok(Math.max(...p.h) <= 20);
  });
  test('slides into a soft heap, not a spike', () => {
    const p = makePile(300, 60);
    for (let i = 0; i < 40; i++) land(p, 150, 4);
    for (let i = 0; i < 400; i++) settle(p);
    for (let i = 1; i < p.h.length; i++) assert.ok(Math.abs(p.h[i] - p.h[i - 1]) <= p.step * 1.01, `step at ${i}`);
  });
  test('sliding loses no snow', () => {
    const p = makePile(300, 60);
    for (let i = 0; i < 20; i++) land(p, 150, 4);
    const before = sum(p);
    for (let i = 0; i < 200; i++) settle(p);
    assert.ok(Math.abs(sum(p) - before) < 1e-6);
  });
  test('brushing clears under the hand, leaves the rest, and says how much flew off', () => {
    const p = makePile(300, 30);
    dust(p, 12, () => 0.5);
    const before = sum(p);
    const off = brush(p, 150, 30);
    assert.ok(off > 0 && Math.abs(before - sum(p) - off) < 1e-6);
    assert.equal(p.h[Math.round(150 / p.step)], 0);
    assert.ok(p.h[0] > 0);
    assert.equal(brush(p, 150, 30), 0, 'nothing left to brush');
  });
  test('a hand past the edge does not break it', () => { const p = makePile(100, 20); dust(p, 8, () => 0.5); brush(p, -50, 30); brush(p, 400, 30); land(p, -5, 3); land(p, 500, 3); assert.ok(p.h.every(Number.isFinite)); });
});

describe('what Santa drops', () => {
  test('a tip in each language, a different one each time', () => {
    assert.equal(TIPS.ar.length, TIPS.en.length);
    assert.notEqual(tipFor('ar', 0), tipFor('ar', 1));
    assert.equal(tipFor('en', TIPS.en.length), tipFor('en', 0));
  });
});

test('the words on Santa\'s banner stay on the banner', () => {
  for (const [lang, her] of [['ar', false], ['ar', true], ['en', false]]) {
    const words = [...santaBus(lang, her).toString().matchAll(/<text[^>]*font-size="(\d+)"[^>]*>([^<]+)</g)];
    assert.ok(words.length);
    // Rakkas letters are about .6 of their size wide in English and .34 in Arabic. The banner has room for 232.
    for (const [, size, line] of words) assert.ok(line.length * size * (lang === 'en' ? 0.6 : 0.34) <= 232, `${line} at ${size}`);
  }
});

describe('where a flake comes to rest', () => {
  const ledges = [{ key: 'low', x: 0, y: 500, width: 400 }, { key: 'high', x: 100, y: 200, width: 100 }, { key: 'ground', x: 0, y: 700, width: 1000 }];
  test('on the first edge under it', () => {
    assert.equal(restingPlace(ledges, 150, -10).key, 'high');
    assert.equal(restingPlace(ledges, 50, -10).key, 'low');
    assert.equal(restingPlace(ledges, 600, -10).key, 'ground');
  });
  test('never on an edge it has already passed', () => assert.equal(restingPlace(ledges, 150, 220).key, 'low'));
  test('always further down: a flake left under the floor by a smaller screen starts again at the top', () => {
    for (const [from, floor] of [[-12, 700], [300, 700], [698, 700], [690, 400], [2000, 700]]) {
      const c = course([], 50, from, floor);
      assert.ok(c.y > c.from + 10, `${from} over ${floor}: ${c.from} → ${c.y}`);
    }
    assert.equal(course(ledges, 150, -12, 700).to.key, 'high');
    assert.equal(course([], 50, 900, 700).from, -12);
  });
  test('nowhere, when there is nothing below', () => assert.equal(restingPlace(ledges, 600, 705), null));
});
