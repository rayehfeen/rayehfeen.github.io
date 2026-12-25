// The dots of ي in «رايح» used to run into the letters on both sides.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FONT, ROOM, glyphs, hooks, open } from '../tools/letters.mjs';

test('our copy of the sign letters gives a first ي room before ح', () => {
  const font = open(readFileSync(FONT));
  const id = glyphs(font);
  const b = font.table('GSUB').data;
  const u = (o) => b.readUInt16BE(o);
  const list = u(8);
  assert.equal(u(list), 26, 'the extra rule is missing: run node tools/letters.mjs');
  const rule = list + u(list + 2 + 25 * 2);
  const swap = rule + u(rule + 6);
  assert.equal(u(rule), 2);
  const seq = swap + u(swap + 6);
  assert.deepEqual([u(seq), u(seq + 2), u(seq + 4)], [2, id.get('uniFEF3'), id.get('uni0640')]);
  const { start, end } = hooks(font.table('GPOS').data, id.get('uni0640'));
  assert.equal(start[0] - end[0], ROOM.stroke);
});
