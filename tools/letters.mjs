// Gives the ي in «رايح» room to breathe. Rakkas stacks a first ي on the ح after it and wedges the two dots between the ا and the ح,
// so at the size of a menu they run into both. This adds one rule to our copy of the font: such a ي keeps its plain shape and a short
// stroke follows it. The Open Font License allows changed copies. Run once on a fresh copy of the font: node tools/letters.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const FONT = new URL('../public/fonts/rakkas-arabic-400-normal.woff2', import.meta.url);
const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB'];
const u16 = (...n) => { const b = Buffer.alloc(n.length * 2); n.forEach((x, i) => b.writeUInt16BE(x, i * 2)); return b; };

/** A woff2 file as its tables. Tables the format rewrites (the drawings) stay exactly as they are. */
export function open(file) {
  let p = 48;
  const varint = () => { let r = 0; for (;;) { const x = file[p++]; r = r * 128 + (x & 127); if (x < 128) return r; } };
  const tables = [];
  for (let i = 0; i < file.readUInt16BE(12); i++) {
    const flags = file[p++];
    if ((flags & 63) === 63) throw new Error('A table this tool does not know');
    const tag = KNOWN[flags & 63];
    const long = varint();
    const drawn = (tag === 'glyf' || tag === 'loca') === (flags >> 6 === 0);
    tables.push({ tag, flags, long, drawn, size: drawn ? varint() : long });
  }
  const data = brotliDecompressSync(file.subarray(p, p + file.readUInt32BE(20)));
  let at = 0;
  for (const t of tables) { t.data = Buffer.from(data.subarray(at, at + t.size)); at += t.size; }
  return { head: Buffer.from(file.subarray(0, 48)), tables, table: (tag) => tables.find((t) => t.tag === tag) };
}
function close({ head, tables }) {
  const varint = (n) => { const r = [n & 127]; while ((n = Math.floor(n / 128))) r.unshift((n & 127) | 128); return Buffer.from(r); };
  const list = Buffer.concat(tables.flatMap((t) => { if (!t.drawn) t.long = t.data.length; return [Buffer.from([t.flags]), varint(t.long), ...(t.drawn ? [varint(t.data.length)] : [])]; }));
  const all = Buffer.concat(tables.map((t) => t.data));
  const body = brotliCompressSync(all, { params: { [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT, [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: all.length } });
  const size = 48 + list.length + body.length;
  const out = Buffer.concat([head, list, body, Buffer.alloc((4 - (size % 4)) % 4)]);
  out.writeUInt32BE(out.length, 8);
  out.writeUInt32BE(12 + tables.length * 16 + tables.reduce((n, t) => n + Math.ceil(t.long / 4) * 4, 0), 16);
  out.writeUInt32BE(body.length, 20);
  return out;
}

/** Glyph numbers by name, from the font's own list. */
export function glyphs({ table }) {
  const b = table('post').data;
  const n = b.readUInt16BE(32);
  const names = [];
  for (let p = 34 + n * 2; p < b.length; p += b[p] + 1) names.push(b.toString('latin1', p + 1, p + 1 + b[p]));
  return new Map(Array.from({ length: n }, (_, i) => [names[b.readUInt16BE(34 + i * 2) - 258], i]));
}

const coverage = (list) => Buffer.concat([u16(1, list.length), u16(...[...list].sort((a, b) => a - b))]);
/** Tables one after another, each found by its distance from the start: head, then the distances, then the tables. */
const pack = (before, parts, after = Buffer.alloc(0)) => { let at = before.length + parts.length * 2 + after.length; const where = parts.map((x) => { const r = at; at += x.length; return r; }); return Buffer.concat([before, u16(...where), after, ...parts]); };

/** @param stroke how long the extra stroke is, in thousandths of the letter size */
export function giveRoom(font, { letters, before, stroke }) {
  const id = glyphs(font);
  const [YEH, HAH, line] = [letters.map((x) => id.get(x)), before.map((x) => id.get(x)), id.get('uni0640')];
  if ([...YEH, ...HAH, line].some((x) => x === undefined)) throw new Error('This is not the font this tool was made for');
  const gsub = font.table('GSUB').data;
  const u = (o) => gsub.readUInt16BE(o);
  const list = u(8);
  const count = u(list);
  if (count !== 25) throw new Error('The font was changed already');
  // The rule that stacks them is number 7. Ours goes in front of it, so everything else keeps stacking.
  const old = list + u(list + 2 + 7 * 2);
  const parts = Array.from({ length: u(old + 4) }, (_, i) => old + u(old + 6 + i * 2)).map((o) => {
    let p = o + 2;
    const sets = [0, 1, 2].map(() => { const n = u(p); p += 2; return Array.from({ length: n }, () => { const c = o + u(p); p += 2; return Buffer.from(gsub.subarray(c, c + 4 + u(c + 2) * (u(c) === 1 ? 2 : 6))); }); });
    return chain(sets, Array.from({ length: u(p) }, (_, i) => [u(p + 2 + i * 4), u(p + 4 + i * 4)]));
  });
  const rule = pack(u16(6, u(old + 2), parts.length + 1), [chain([[], [coverage(YEH)], [coverage(HAH)]], [[0, count]]), ...parts]);
  const sorted = [...YEH].sort((a, b) => a - b);
  // The part that swaps one letter for "letter, stroke": a small table of its own.
  const seqs = sorted.map((g) => u16(2, g, line));
  const cov = coverage(sorted);
  const top = 6 + seqs.length * 2;
  const swap = Buffer.concat([u16(1, top, seqs.length, ...seqs.map((_, i) => top + cov.length + i * 6)), cov, ...seqs]);
  const swapRule = Buffer.concat([u16(2, 0, 1, 8), swap]);
  const cut = list + 2 + count * 2;
  const body = gsub.subarray(cut);
  const end = 2 + (count + 1) * 2 + body.length;
  const offsets = Array.from({ length: count }, (_, i) => (i === 7 ? end : u(list + 2 + i * 2) + 2));
  if (Math.max(u(4), u(6)) > list) throw new Error('The font is not laid out as expected');
  font.table('GSUB').data = Buffer.concat([gsub.subarray(0, list), u16(count + 1, ...offsets, end + rule.length), body, rule, swapRule]);
  shorten(font.table('GPOS'), line, stroke);
  return font;
}
/** Letters hook onto each other at two points. The stroke gets a nearer second point, on its own slope, so less of it shows. */
function shorten(gpos, line, stroke) {
  const b = Buffer.from(gpos.data);
  const { where, start, end } = hooks(b, line);
  const point = u16(1, 0, 0);
  point.writeInt16BE(end[0] + stroke, 2);
  point.writeInt16BE(Math.round(end[1] + ((start[1] - end[1]) * stroke) / (start[0] - end[0])), 4);
  b.writeUInt16BE(b.length - where.table, where.entry);
  gpos.data = Buffer.concat([b, point]);
}
/** Where a letter hooks onto the one before it and the one after it. */
export function hooks(b, glyph) {
  const u = (o) => b.readUInt16BE(o);
  const rules = u(8);
  const table = rules + u(rules + 2 + 2 * 2);
  const part = table + u(table + 6);
  if (u(table) !== 3 || u(part) !== 1) throw new Error('The font is not laid out as expected');
  const cover = part + u(part + 2);
  let at = -1;
  for (let i = 0; i < u(cover + 2); i++) {
    if (u(cover) === 1) { if (u(cover + 4 + i * 2) === glyph) at = i; } else { const o = cover + 4 + i * 6; if (glyph >= u(o) && glyph <= u(o + 2)) at = u(o + 4) + glyph - u(o); }
  }
  const entry = part + 6 + at * 4;
  const xy = (o) => [b.readInt16BE(part + u(o) + 2), b.readInt16BE(part + u(o) + 4)];
  return { where: { table: part, entry }, start: xy(entry), end: xy(entry + 2) };
}
function chain(sets, does) {
  const all = sets.flat();
  let at = 2 + sets.length * 2 + all.length * 2 + 2 + does.length * 4;
  const where = all.map((x) => { const r = at; at += x.length; return r; });
  return Buffer.concat([u16(3), ...sets.map((s) => u16(s.length, ...where.splice(0, s.length))), u16(does.length, ...does.flat()), ...all]);
}

export const ROOM = { letters: ['uniFEF3'], before: ['uniFE9E', 'uniFEA0', 'uniFEA2', 'uniFEA4', 'uniFEA6', 'uniFEA8'], stroke: 200 };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [from = FONT, to = FONT] = process.argv.slice(2);
  await writeFile(to, close(giveRoom(open(await readFile(from)), { ...ROOM, stroke: Number(process.env.STROKE ?? ROOM.stroke) })));
  console.log('The dots of ي have room now.');
}
