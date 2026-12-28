// Opens files on the student's own device: CVs in, the card picture out and back in.
import { docxText } from '../core/docx.js';
import { packCard, unpackCard } from '../core/cardcode.js';

async function pdfText(buffer) {
  const pdfjs = await import('../../vendor/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('../../vendor/pdf.worker.min.mjs', import.meta.url).href;
  const task = pdfjs.getDocument({ data: buffer, isEvalSupported: false });
  const doc = await task.promise;
  const pages = [];
  for (let n = 1; n <= Math.min(doc.numPages, 6); n++) {
    const { items } = await (await doc.getPage(n)).getTextContent();
    let text = '';
    let y = null;
    for (const it of items) {
      if (it.str === undefined) continue;
      if (y !== null && Math.abs(it.transform[5] - y) > 3) text += '\n';
      text += it.str + (it.hasEOL ? '\n' : ' ');
      y = it.hasEOL ? null : it.transform[5];
    }
    pages.push(text);
  }
  await task.destroy();
  return pages.join('\n').normalize('NFKC');
}

/** @returns the words of a PDF, Word or text file. Throws when there are none. */
export async function fileText(file) {
  if (file.size > 15e6) throw new Error('too big');
  const buffer = await file.arrayBuffer();
  const head = new Uint8Array(buffer, 0, Math.min(5, buffer.byteLength));
  const text = head[0] === 0x25 && head[1] === 0x50 ? await pdfText(buffer)
    : head[0] === 0x50 && head[1] === 0x4b ? await docxText(buffer)
      : /text|markdown/.test(file.type) ? new TextDecoder().decode(buffer) : '';
  if (text.replace(/\s/g, '').length < 40) throw new Error('no words');
  return text;
}

/** Draws the card as a picture with a code that brings it back. @param rows [[label, value]] */
export async function cardPicture({ data, title, brand, rows, note, rtl }) {
  const { default: qrcode } = await import('../../vendor/qrcode.mjs');
  const qr = qrcode(0, 'L');
  qr.addData(packCard(data), 'Byte');
  qr.make();
  await Promise.all(['64px Rakkas', '800 34px Cairo', '500 34px Cairo'].map((f) => document.fonts.load(f, `${title}${brand}`)));
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1620;
  const x = c.getContext('2d');
  const side = rtl ? 'right' : 'left';
  const [near, far] = rtl ? [980, 100] : [100, 980];
  x.direction = rtl ? 'rtl' : 'ltr';
  x.fillStyle = '#0B6E6D'; x.fillRect(0, 0, 1080, 1620);
  x.fillStyle = '#fff'; x.fillRect(54, 60, 972, 1500);
  x.lineWidth = 8; x.strokeRect(54, 60, 972, 1500);
  x.fillStyle = '#FFD23F'; x.fillRect(58, 64, 964, 130);
  x.fillStyle = '#000'; x.fillRect(58, 194, 964, 8);
  x.textAlign = side; x.font = '64px Rakkas'; x.fillText(title, near, 152);
  x.textAlign = rtl ? 'left' : 'right'; x.font = '48px Rakkas'; x.fillText(brand, far, 148);
  rows.slice(0, 7).forEach(([k, val], i) => {
    const y = 262 + i * 62;
    x.textAlign = side; x.font = '500 32px Cairo'; x.fillText(k, near, y);
    x.textAlign = rtl ? 'left' : 'right'; x.font = '800 32px Cairo'; x.fillText(val, far, y, 560);
    x.fillStyle = '#c9c9c9'; x.fillRect(100, y + 18, 880, 2); x.fillStyle = '#000';
  });
  const n = qr.getModuleCount();
  const dot = Math.floor(760 / (n + 8));
  const left = Math.round((1080 - dot * n) / 2);
  const top = 730 + Math.round((760 - dot * n) / 2);
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) if (qr.isDark(r, q)) x.fillRect(left + q * dot, top + r * dot, dot, dot);
  x.textAlign = 'center'; x.font = '700 28px Cairo'; x.fillText(note, 540, 1532, 900);
  return new Promise((done) => c.toBlob(done, 'image/png'));
}

/** @returns the saved data in a card picture, or null */
export async function readPicture(file) {
  const { default: jsQR } = await import('../../vendor/jsqr.mjs');
  const bitmap = await createImageBitmap(file);
  for (const width of [bitmap.width, 1080, 1600, 720]) {
    const c = document.createElement('canvas');
    c.width = Math.min(width, 2400); c.height = Math.round(bitmap.height * (c.width / bitmap.width));
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(bitmap, 0, 0, c.width, c.height);
    const hit = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    const data = hit && unpackCard(hit.data);
    if (data) return data;
  }
  return null;
}
