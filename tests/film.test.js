// The MP4 we write by hand has to be one every player can read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mp4 } from '../tools/brand/mp4.mjs';

test('every box is as long as it says, and the film starts where the index points', () => {
  const frames = [{ key: true, data: Buffer.from('first') }, { key: false, data: Buffer.from('2nd') }, { key: true, data: Buffer.from('third!') }];
  const file = mp4({ w: 1080, h: 1920, fps: 30, setup: Buffer.from([1, 2, 3]), frames });
  const names = [];
  for (let at = 0; at < file.length; at += file.readUInt32BE(at)) names.push(file.toString('latin1', at + 4, at + 8));
  assert.deepEqual(names, ['ftyp', 'moov', 'mdat']);
  const start = file.readUInt32BE(file.indexOf('stco') + 12);
  assert.equal(file.toString('latin1', start), 'first2ndthird!');
  const keys = file.indexOf('stss') + 8;
  assert.deepEqual([0, 4, 8].map((i) => file.readUInt32BE(keys + i)), [2, 1, 3]);
});
