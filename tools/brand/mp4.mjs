// Puts pictures that are already H.264 into a plain MP4, the kind every editing app opens. One track, no sound.
const u32 = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((x, i) => b.writeUInt32BE(x >>> 0, i * 4)); return b; };
const u16 = (...n) => { const b = Buffer.alloc(n.length * 2); n.forEach((x, i) => b.writeUInt16BE(x, i * 2)); return b; };
const box = (type, ...parts) => { const body = Buffer.concat(parts); return Buffer.concat([u32(body.length + 8), Buffer.from(type, 'latin1'), body]); };
const full = (type, flags, ...parts) => box(type, u32(flags), ...parts);
const STILL = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

/** @param frames [{ data: Buffer, key: boolean }] in the order they are shown  @param setup the encoder's own description (avcC) */
export function mp4({ w, h, fps, frames, setup }) {
  const step = 1000;
  const long = frames.length * step;
  const rate = fps * step;
  const type = box('ftyp', Buffer.from('isom', 'latin1'), u32(512), Buffer.from('isomiso2avc1mp41', 'latin1'));
  const picture = box('avc1', Buffer.alloc(6), u16(1), Buffer.alloc(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), Buffer.alloc(32), u16(24, 0xffff), box('avcC', setup), box('colr', Buffer.from('nclx', 'latin1'), u16(1, 1, 1), Buffer.from([0])));
  const moov = (start) => box('moov',
    full('mvhd', 0, u32(0, 0, rate, long, 0x10000), u16(0x100, 0), u32(0, 0), STILL, Buffer.alloc(24), u32(2)),
    box('trak', full('tkhd', 3, u32(0, 0, 1, 0, long, 0, 0), u16(0, 0, 0, 0), STILL, u32(w * 65536, h * 65536)),
      box('mdia', full('mdhd', 0, u32(0, 0, rate, long), u16(0x55c4, 0)), full('hdlr', 0, u32(0), Buffer.from('vide', 'latin1'), Buffer.alloc(12), Buffer.from('video\0', 'latin1')),
        box('minf', full('vmhd', 1, Buffer.alloc(8)), box('dinf', full('dref', 0, u32(1), full('url ', 1))),
          box('stbl', full('stsd', 0, u32(1), picture), full('stts', 0, u32(1, frames.length, step)),
            full('stss', 0, u32(frames.filter((f) => f.key).length, ...frames.flatMap((f, i) => (f.key ? [i + 1] : [])))),
            full('stsc', 0, u32(1, 1, frames.length, 1)), full('stsz', 0, u32(0, frames.length, ...frames.map((f) => f.data.length))), full('stco', 0, u32(1, start)))))));
  const start = type.length + moov(0).length + 8;
  return Buffer.concat([type, moov(start), box('mdat', ...frames.map((f) => f.data))]);
}
