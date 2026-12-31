// Draws the pictures people see when they share a link, one for the site and one for each kind of opportunity: node tools/share.mjs [kind…]
// Needs Edge or Chrome on this computer. Look at the pictures before committing them.
import { writeFile } from 'node:fs/promises';
import { SETTINGS } from '../public/js/settings.js';
import { talk } from '../public/js/ui/talk.js';
import { HIDDEN } from '../public/js/core/browse.js';
import { openBrowser } from './brand/browser.mjs';
import { busFront, skyline } from '../public/js/ui/art.js';

// In English the name needs its meaning beside it.
const SAY = { ar: { big: SETTINGS.name.ar, small: '', to: 'ألمانيا', plate: 'مجاني', stamp: 'ورقك ناقص', paper: 'جواب التوصية' }, en: { big: 'Where to?', small: SETTINGS.name.en, to: 'Germany', plate: 'Free', stamp: 'Missing docs', paper: 'Reference' } };
// A kind wears the colour of its door in the station.
const KIND = { ar: { small: SETTINGS.name.ar, p: 'الشروط والورق وآخر ميعاد، ومين بيدفع إيه', to: 'رايح فين' }, en: { small: SETTINGS.name.en, p: 'Who can apply, what you need, when it closes and who pays', to: 'Where to' } };
const css = new URL('../public/css/base.css', import.meta.url).href;
const page = (lang, kind) => {
  const s = kind ? { ...SAY[lang], ...KIND[lang], big: talk(lang, false).kinds[kind], plate: '' } : { ...SAY[lang], p: SETTINGS.tagline[lang] };
  const size = (lang === 'ar' ? (kind ? 184 : 212) : 178) * Math.min(1, (lang === 'ar' ? 10.5 : 9.5) / s.big.length);
  return `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><meta charset="utf-8"><link rel="stylesheet" href="${css}"><style>
html,body{margin:0;background:#0B6E6D;overflow:hidden}.all{position:relative;width:1200px;height:630px;overflow:hidden;${kind ? 'background:var(--line);color:var(--on)' : 'color:#fff'}}
.city{position:absolute;inset-inline:0;bottom:64px;opacity:.4}.city svg{display:block;width:100%;height:auto}
.road{position:absolute;inset-inline:0;bottom:0;height:64px;background:#000}.road::before{content:'';position:absolute;inset-inline:0;top:27px;height:10px;background:repeating-linear-gradient(90deg,#fff 0 76px,transparent 76px 132px)}
.say{position:absolute;top:${lang === 'ar' && !kind ? 8 : 44}px;inset-inline-start:64px;width:760px}.small{font:400 62px/1.1 Rakkas}
h1{margin:0;font:400 ${size}px/${lang === 'ar' ? (kind ? 1.22 : 1.3) : 1.12} Rakkas;color:${['internship', 'exchange', 'course', 'contest'].includes(kind) ? '#000' : '#FFD23F'};white-space:nowrap}p{margin:${kind ? 4 : lang === 'ar' ? 34 : 12}px 0 0;font:700 38px/1.5 Cairo;max-width:${kind ? 540 : lang === 'ar' ? 760 : 640}px}
.bus{position:absolute;bottom:30px;inset-inline-end:52px;width:300px}.bus svg{display:block;width:100%;height:auto}
.paper{position:absolute;bottom:92px;inset-inline-end:${lang === 'ar' ? 330 : 322}px;width:206px;height:132px;background:#FFC9D6;border:5px solid #000;transform:rotate(-6deg);color:#1E1440;font:700 21px/1.4 'Noto Naskh Arabic';padding:12px 14px;box-sizing:border-box}
.paper::after{content:'';position:absolute;inset:auto 14px 16px;height:22px;border-block:3px solid #1E144055}
.stamp{position:absolute;top:44px;inset-inline-start:-18px;width:232px;text-align:center;font:700 ${lang === 'ar' ? 44 : 30}px/1.35 'Reem Kufi';color:#4B1FA6;background:#FFC9D6;border:6px solid #4B1FA6;transform:rotate(-7deg);z-index:1}
</style><div class="all ${kind ? `k-${kind}` : ''}"><div class="city">${skyline()}</div><div class="road"></div><div class="say">${s.small && `<div class="small">${s.small}</div>`}<h1>${s.big}</h1><p>${s.p}</p></div>
<div class="bus">${busFront({ sign: s.to, plate: s.plate, lang, paint: kind === 'internship' ? 1 : 0 })}</div><div class="paper">${s.paper}<div class="stamp">${s.stamp}</div></div></div></html>`;
};

const wanted = process.argv.slice(2);
const list = ['', ...Object.keys(talk('ar', false).kinds).filter((k) => !HIDDEN.includes(k))].flatMap((kind) => ['ar', 'en'].map((lang) => [kind, lang])).filter(([kind]) => !wanted.length || wanted.includes(kind));
const b = await openBrowser();
try {
  for (const [kind, lang] of list) {
    await b.show(page(lang, kind), 1200, 630);
    await writeFile(new URL(`../public/icons/share-${kind && `${kind}-`}${lang}.png`, import.meta.url), await b.shot());
  }
} finally { await b.close(); }
console.log(`Drawn: ${list.length} pictures in public/icons`);
