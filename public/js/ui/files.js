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

/** The roast as a picture to post: the back of the bus, what it says about you, and the name of the station. */
export async function roastPicture({ open, lines, title, brand, rtl }) {
  const { busBack } = await import('./art.js');
  const bus = new Image();
  const svg = busBack(rtl ? 'ar' : 'en').toString().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="860" ');
  bus.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await Promise.all([bus.decode(), ...['56px Rakkas', '800 38px Cairo'].map((f) => document.fonts.load(f, `${open}${lines.join('')}`))]);
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1350;
  const x = c.getContext('2d');
  x.direction = rtl ? 'rtl' : 'ltr';
  const wrap = (words, width) => words.split(' ').reduce((rows, w) => { const last = rows.at(-1); if (last && x.measureText(`${last} ${w}`).width <= width) rows[rows.length - 1] = `${last} ${w}`; else rows.push(w); return rows; }, []);
  x.fillStyle = '#0B6E6D'; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#000'; x.fillRect(0, 720, 1080, 90);
  x.fillStyle = '#fff'; for (let i = 0; i < 12; i++) x.fillRect(i * 100, 760, 62, 10);
  x.drawImage(bus, 140, 40, 800, 661);
  URL.revokeObjectURL(bus.src);
  // The words sit in the back window, as large as they fit.
  x.textAlign = 'center'; x.fillStyle = '#FFD23F';
  let size = 58; let rows;
  do { size -= 2; x.font = `${size}px Rakkas`; rows = wrap(open, 520); } while (rows.length * size * 1.3 > 240 && size > 26);
  rows.forEach((r, i) => x.fillText(r, 540, 250 + (i - (rows.length - 1) / 2) * size * 1.3 + size * 0.3));
  x.fillStyle = '#fff'; x.fillRect(60, 850, 960, 390); x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeRect(60, 850, 960, 390);
  size = 44;
  let blocks;
  do { size -= 2; x.font = `800 ${size}px Cairo`; blocks = lines.map((l) => wrap(l, 880)); } while (blocks.flat().length * size * 1.5 + (blocks.length - 1) * 22 > 350 && size > 22);
  const tall = blocks.flat().length * size * 1.5 + (blocks.length - 1) * 22;
  let y = 1045 - tall / 2 + size;
  x.fillStyle = '#000'; x.textAlign = rtl ? 'right' : 'left';
  for (const b of blocks) { for (const r of b) { x.fillText(r, rtl ? 980 : 100, y); y += size * 1.5; } y += 22; }
  x.fillStyle = '#FFD23F'; x.font = '64px Rakkas'; x.fillText(brand, rtl ? 1020 : 60, 1318);
  x.fillStyle = '#fff'; x.font = '40px Rakkas'; x.textAlign = rtl ? 'left' : 'right'; x.fillText(title, rtl ? 60 : 1020, 1316);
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
