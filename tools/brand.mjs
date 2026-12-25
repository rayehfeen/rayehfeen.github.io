// Draws the pictures for social media into ../brand-kit, outside the public project: node tools/brand.mjs [part of a name…]
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { openBrowser } from './brand/browser.mjs';
import { PIECES } from './brand/pieces.mjs';

const out = process.env.OUT ?? fileURLToPath(new URL('../../brand-kit/', import.meta.url));
const base = pathToFileURL(fileURLToPath(new URL('../public/css/base.css', import.meta.url))).href;
const wanted = process.argv.slice(2);
const list = PIECES.filter(([name]) => !wanted.length || wanted.some((w) => name.includes(w)));
const HANDS = 4;
await Promise.all(Array.from({ length: Math.min(HANDS, list.length) }, async (_, hand) => {
  const b = await openBrowser();
  try {
    for (const [name, w, h, make, clear] of list.filter((_, i) => i % HANDS === hand)) {
      await b.show(make({ base }), w, h, clear);
      const spills = await b.run("[...document.querySelectorAll('span,p,b,.r,.stamp,.plate')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight); }).map((e) => e.textContent.trim().slice(0, 30)).filter(Boolean)");
      if (spills.length) console.log('Words outside the picture:', name, spills);
      await mkdir(dirname(join(out, name)), { recursive: true });
      await writeFile(join(out, `${name}.png`), await b.shot());
    }
  } finally { await b.close(); }
}));
console.log(`Drawn: ${list.length} pictures in ${out}`);
