// "My papers are short" as a story-size picture, drawn on the student's own device. It shows a place and a list of papers, nothing about them.
const W = 1080;
const H = 1920;

/** @param papers [{ name, have }] @param full every paper is there */
export async function storyPicture({ city, line, papers, more, stamp, full, words, brand, address, rtl }) {
  const all = [city, line, stamp, brand, ...Object.values(words), ...papers.map((p) => p.name)].join(' ');
  await Promise.all(['130px Rakkas', '700 44px "Noto Naskh Arabic"', '800 40px Cairo', '700 120px "Reem Kufi"'].map((f) => document.fonts.load(f, all)));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.direction = rtl ? 'rtl' : 'ltr';
  const near = rtl ? W - 150 : 150;
  const far = rtl ? 150 : W - 150;
  const start = rtl ? 'right' : 'left';
  const end = rtl ? 'left' : 'right';
  const fit = (text, font, size, width) => { let s = size; do { x.font = font(s); s -= 4; } while (x.measureText(text).width > width && s > 24); };
  const box = (px, py, w, h, fill) => { x.fillStyle = fill; x.fillRect(px, py, w, h); x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeRect(px, py, w, h); };

  // The yard, with the road at its foot and the barrier across it.
  x.fillStyle = '#0B6E6D'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#000'; x.fillRect(0, 1640, W, H - 1640);
  x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) x.fillRect(i * 140 - 20, 1668, 84, 12);
  // Where to: the sign of the bus. The top 250 are left empty, where a story shows its own buttons.
  x.textAlign = start; x.fillStyle = '#fff'; x.font = '800 46px Cairo'; x.fillText(words.to, rtl ? W - 90 : 90, 300);
  x.fillStyle = '#FFD23F'; fit(city, (s) => `${s}px Rakkas`, 150, W - 180); x.fillText(city, rtl ? W - 90 : 90, 450);
  x.fillStyle = '#fff'; fit(line, (s) => `600 ${s}px Cairo`, 40, W - 180); x.fillText(line, rtl ? W - 90 : 90, 522);

  // The pink sheet, on the yellow and green copies under it.
  for (const [dx, dy, fill] of [[14, 16, '#FFE27A'], [-12, 10, '#BFE6D0']]) { x.fillStyle = fill; x.fillRect(90 + dx, 590 + dy, W - 180, 940); }
  x.fillStyle = '#FFC9D6'; x.fillRect(90, 590, W - 180, 940);
  x.fillStyle = '#1E1440'; x.textAlign = start; x.font = '700 58px "Noto Naskh Arabic"'; x.fillText(words.check, near, 690);
  x.fillRect(150, 716, W - 300, 4); x.fillRect(150, 726, W - 300, 2);
  const step = Math.min(92, 520 / Math.max(papers.length + (more ? 1 : 0), 1));
  papers.forEach((p, i) => {
    const y = 800 + i * step;
    x.textAlign = start; x.fillStyle = '#1E1440'; x.font = '600 42px "Noto Naskh Arabic"'; x.fillText(p.name, near, y, 560);
    const word = p.have ? words.have : words.missing;
    x.font = '800 34px Cairo';
    const w = x.measureText(word).width + 36;
    if (!p.have) { x.fillStyle = '#4B1FA6'; x.fillRect(rtl ? far : far - w, y - 40, w, 54); }
    x.fillStyle = p.have ? '#1E1440' : '#fff'; x.textAlign = 'center'; x.fillText(word, rtl ? far + w / 2 : far - w / 2, y);
    x.fillStyle = '#4B1FA6'; x.fillRect(150, y + 24, W - 300, 2);
  });
  if (more) { x.textAlign = start; x.fillStyle = '#1E1440'; x.font = '600 38px "Noto Naskh Arabic"'; x.fillText(more, near, 800 + papers.length * step); }

  // The stamp, across the foot of the sheet.
  x.save(); x.translate(W / 2, 1380); x.rotate(rtl ? -0.09 : 0.07);
  x.font = `700 118px ${rtl ? '"Reem Kufi"' : 'Cairo'}`;
  fit(stamp, (s) => (rtl ? `700 ${s}px "Reem Kufi"` : `800 ${s}px Cairo`), 118, 640);
  const sw = x.measureText(stamp).width + 90;
  x.fillStyle = '#FFC9D6'; x.fillRect(-sw / 2, -100, sw, 190);
  x.lineWidth = 14; x.strokeStyle = full ? '#0B6E6D' : '#4B1FA6'; x.fillStyle = x.strokeStyle; x.strokeRect(-sw / 2, -100, sw, 190);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(stamp, 0, 4); x.textBaseline = 'alphabetic';
  x.restore();

  // Whose station this is.
  x.textAlign = start; x.fillStyle = '#FFD23F'; x.font = '92px Rakkas'; x.fillText(brand, rtl ? W - 90 : 90, 1790);
  x.textAlign = end; x.fillStyle = '#fff'; x.font = '700 36px Cairo'; x.fillText(words.yours, rtl ? 90 : W - 90, 1758);
  x.font = '600 28px Cairo'; x.direction = 'ltr'; x.fillText(address, rtl ? 90 + x.measureText(address).width : W - 90, 1806);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
