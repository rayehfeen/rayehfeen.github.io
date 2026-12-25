// Draws the pictures people see when they share the link: node tools/share.mjs
// Needs Edge or Chrome on this computer (set BROWSER to its path if it is somewhere else). Look at both pictures before committing them.
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SETTINGS } from '../public/js/settings.js';
import { busFront, skyline } from '../public/js/ui/art.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const browser = process.env.BROWSER ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
// In English the name needs its meaning beside it.
const SAY = { ar: { big: SETTINGS.name.ar, small: '', to: 'ألمانيا', plate: 'مجاني', stamp: 'ورقك ناقص', paper: 'جواب التوصية' }, en: { big: 'Where to?', small: SETTINGS.name.en, to: 'Germany', plate: 'Free', stamp: 'Papers missing', paper: 'Reference' } };
const page = (lang, css) => {
  const s = SAY[lang];
  return `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><meta charset="utf-8"><link rel="stylesheet" href="${css}"><style>
html,body{margin:0;background:#0B6E6D;overflow:hidden}.all{position:relative;width:1200px;height:630px;overflow:hidden;color:#fff}
.city{position:absolute;inset-inline:0;bottom:64px;opacity:.4}.city svg{display:block;width:100%;height:auto}
.road{position:absolute;inset-inline:0;bottom:0;height:64px;background:#000}.road::before{content:'';position:absolute;inset-inline:0;top:27px;height:10px;background:repeating-linear-gradient(90deg,#fff 0 76px,transparent 76px 132px)}
.say{position:absolute;top:${lang === 'ar' ? 8 : 44}px;inset-inline-start:64px;width:760px}.small{font:400 62px/1.1 Rakkas;color:#fff}
h1{margin:0;font:400 ${lang === 'ar' ? 212 : 178}px/${lang === 'ar' ? 1.3 : 1.12} Rakkas;color:#FFD23F;white-space:nowrap}p{margin:${lang === 'ar' ? 34 : 12}px 0 0;font:700 38px/1.5 Cairo;max-width:${lang === 'ar' ? 760 : 640}px}
.bus{position:absolute;bottom:30px;inset-inline-end:52px;width:300px}.bus svg{display:block;width:100%;height:auto}
.paper{position:absolute;bottom:92px;inset-inline-end:${lang === 'ar' ? 330 : 322}px;width:206px;height:132px;background:#FFC9D6;border:5px solid #000;transform:rotate(-6deg);color:#1E1440;font:700 21px/1.4 'Noto Naskh Arabic';padding:12px 14px;box-sizing:border-box}
.paper::after{content:'';position:absolute;inset:auto 14px 16px;height:22px;border-block:3px solid #1E144055}
.stamp{position:absolute;top:44px;inset-inline-start:-18px;width:232px;text-align:center;font:700 ${lang === 'ar' ? 44 : 30}px/1.35 'Reem Kufi';color:#4B1FA6;background:#FFC9D6;border:6px solid #4B1FA6;transform:rotate(-7deg);z-index:1}
</style><div class="all"><div class="city">${skyline()}</div><div class="road"></div><div class="say">${s.small && `<div class="small">${s.small}</div>`}<h1>${s.big}</h1><p>${SETTINGS.tagline[lang]}</p></div>
<div class="bus">${busFront({ sign: s.to, plate: s.plate, lang, paint: 0 })}</div><div class="paper">${s.paper}<div class="stamp">${s.stamp}</div></div></div></html>`;
};

const work = await mkdtemp(join(tmpdir(), 'share-'));
try {
  await Promise.all(['ar', 'en'].map(async (lang) => {
    const file = join(work, `${lang}.html`);
    await writeFile(file, page(lang, pathToFileURL(join(root, 'public/css/base.css')).href));
    execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(work, `b-${lang}`)}`, '--window-size=1200,630', '--virtual-time-budget=4000', `--screenshot=${join(root, `public/icons/share-${lang}.png`)}`, pathToFileURL(file).href], { stdio: 'ignore', timeout: 60000 });
  }));
} finally { await rm(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }).catch(() => {}); }
console.log('Drawn: public/icons/share-ar.png and share-en.png');
