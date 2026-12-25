// A Word file is a zip with its words in word/document.xml. This opens just that part.
async function inflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function docxText(buffer) {
  const v = new DataView(buffer);
  let end = buffer.byteLength - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a Word file');
  let at = v.getUint32(end + 16, true);
  for (let n = v.getUint16(end + 10, true); n > 0; n--) {
    const nameLength = v.getUint16(at + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(buffer, at + 46, nameLength));
    if (name === 'word/document.xml') {
      const local = v.getUint32(at + 42, true);
      const from = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      const packed = new Uint8Array(buffer, from, v.getUint32(at + 20, true));
      const xml = new TextDecoder().decode(v.getUint16(at + 10, true) === 8 ? await inflate(packed) : packed);
      return xml.replace(/<w:tab\b[^>]*>/g, ' ').replace(/<w:br\b[^>]*>|<\/w:p>/g, '\n').replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
    }
    at += 46 + nameLength + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  throw new Error('not a Word file');
}
