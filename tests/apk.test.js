// What the phone finds inside the finished app file. A phone looks a file up by its exact name, slash and all.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { namesIn, notInside } from '../tools/apk.mjs';

/** The smallest file of its kind: only the list of names at its end, which is all a phone looks names up in. */
function packed(names) {
  const rows = names.map((name) => { const n = Buffer.from(name, 'utf8'); const row = Buffer.alloc(46); row.writeUInt32LE(0x02014b50, 0); row.writeUInt16LE(n.length, 28); return Buffer.concat([row, n]); });
  const list = Buffer.concat(rows);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(names.length, 10); end.writeUInt32LE(list.length, 12); end.writeUInt32LE(0, 16);
  return Buffer.concat([list, end]);
}

describe('the finished app file', () => {
  test('its names are read exactly as the phone reads them', () => {
    const names = ['AndroidManifest.xml', 'assets/www\\app\\index.html', 'assets/www/صورة.svg'];
    assert.deepEqual(namesIn(packed(names)), names);
  });
  test('a page packed with the wrong slash counts as missing, because the phone cannot open it', () => {
    assert.deepEqual(notInside(['assets/www\\app\\index.html'], ['app/index.html']), ['app/index.html']);
    assert.deepEqual(notInside(['assets/www/app/index.html'], ['app/index.html']), []);
  });
  test('a list made on Windows is compared the same way', () => assert.deepEqual(notInside(['assets/www/app/index.html'], ['app\\index.html']), []));
  test('something that is not an app file says so', () => assert.throws(() => namesIn(Buffer.from('hello')), /not an app file/));
});
