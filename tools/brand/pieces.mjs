// Every picture of the brand kit, made of the station's own drawings. Sizes: YouTube and LinkedIn from their help pages, the rest are the usual ones.
import { busFront, busBack, skyline, teaTray } from '../../public/js/ui/art.js';
import { scene } from '../../public/js/ui/scenes.js';
import { SETTINGS } from '../../public/js/settings.js';

export const C = { teal: '#0B6E6D', sign: '#FFD23F', red: '#D62718', night: '#1E1440', pink: '#FFC9D6', stamp: '#4B1FA6', sky: '#CBEDEB', paper: '#DFEBE8' };
const NAME = SETTINGS.name.ar;
const ADDRESS = SETTINGS.url.replace(/^https?:\/\//, '');
const bus = (sign, paint = 0, plate = '', lang = 'ar') => busFront({ sign, plate, lang, paint });

/** The side of the bus, as on the phone icon, without its square. */
export const side = `<svg viewBox="4 4 84 65"><path d="M6 14Q6 6 14 6H64Q71 6 74 13L84 34Q86 38 86 43V56H6Z" fill="${C.teal}"/><path d="M14 15H34V32H14ZM41 15H61V32H41ZM67 15 76 32H67Z" fill="#fff"/><path d="M6 40H86V46H6Z" fill="${C.red}"/><circle cx="25" cy="57" r="10"/><circle cx="67" cy="57" r="10"/></svg>`;

const CSS = `*{box-sizing:border-box;margin:0;padding:0}html,body{width:100%;height:100%;overflow:hidden;background:transparent}body{position:relative;font-family:Cairo;font-weight:700;color:#fff;-webkit-font-smoothing:antialiased}svg{display:block;width:100%;height:auto}.a{position:absolute}.r{font-family:Rakkas;font-weight:400;line-height:1.35;color:${C.sign};white-space:nowrap}.teal{background:${C.teal}}.sky svg{height:100%}.sky{opacity:.38;inset-inline:0}.road{inset-inline:0;bottom:0;background:#000}.lane{inset-inline:0;height:var(--l);background:repeating-linear-gradient(90deg,#fff 0 calc(var(--l)*7),transparent 0 calc(var(--l)*12))}
.stamp{font-family:'Reem Kufi';font-weight:700;color:${C.stamp};border:.11em solid;background:${C.pink};padding:.12em .42em .2em;line-height:1.2;white-space:nowrap}.sheet{background:${C.pink};color:${C.night};font-family:'Noto Naskh Arabic'}.copies{box-shadow:14px 16px 0 #FFE27A,-12px 10px 0 #BFE6D0}.plate{background:#fff;color:#000;border:.12em solid #000;border-radius:.18em;font-weight:800;padding:.05em .5em;line-height:1.5;white-space:nowrap}p{text-wrap:balance}bdi{unicode-bidi:isolate}`;
const page = (body, { bg = '', css = '', lang = 'ar' } = {}) => ({ base }) => `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><meta charset="utf-8"><link rel="stylesheet" href="${base}"><style>${CSS}${css}</style><body style="background:${bg || 'transparent'}">${body}</body></html>`;
/** Sky, city and road, the ground everything else stands on. */
const yard = (road, city, lane = 12, look = '') => `<div class="a sky" style="bottom:${road}px;height:${city}px;${look}">${skyline()}</div><div class="a road" style="height:${road}px"><div class="a lane" style="--l:${lane}px;top:${Math.round(road * 0.46)}px"></div></div>`;
const at = (x, y, w, inside, more = '') => `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;${more}">${inside}</div>`;
/** A row of buses standing on the road. [left, width, sign, paint, plate] */
const queue = (floor, list) => list.map(([x, w, sign, paint, plate]) => at(x, floor - Math.round(w * 292 / 260), w, bus(sign, paint, plate))).join('');
const foot = (h, w) => `<div class="a road" style="height:${h}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${Math.round(w * 0.06)}px"><span class="r" style="font-size:${Math.round(h * 0.52)}px">${NAME}</span><span dir="ltr" style="font-size:${Math.round(h * 0.21)}px;font-weight:600">${ADDRESS}</span></div>`;

// —— covers ——
const facebook = page(`${yard(96, 250, 13)}<div class="a" style="right:150px;top:34px;text-align:right"><div class="r" style="font-size:236px;line-height:1.28">${NAME}</div><p style="font-size:44px;margin-top:36px">${SETTINGS.tagline.ar}</p></div>${queue(592, [[196, 206, 'طوكيو', 1, 'منحة'], [430, 236, 'ألمانيا', 0, 'مجاني']])}`, { bg: C.teal });
const xCover = page(`${yard(84, 210, 12)}<div class="a" style="right:80px;top:12px;text-align:right"><div class="r" style="font-size:196px;line-height:1.28">${NAME}</div><p style="font-size:33px;margin-top:25px">${SETTINGS.tagline.ar}</p></div>${queue(466, [[396, 164, 'طوكيو', 1, 'منحة'], [576, 188, 'ألمانيا', 0, 'مجاني']])}`, { bg: C.teal });
const youtube = page(`<div class="a" style="left:300px;top:150px;width:210px;height:210px;border-radius:50%;background:${C.sign};border:12px solid #000"></div>${yard(520, 430, 16)}<div class="a lane" style="--l:16px;top:1260px"></div><div class="a" style="right:560px;top:478px;text-align:right"><div class="r" style="font-size:236px;line-height:1.28">${NAME}</div><p style="font-size:42px;margin-top:34px">${SETTINGS.tagline.ar}</p></div>${queue(958, [[560, 206, 'طوكيو', 1, 'منحة'], [790, 236, 'ألمانيا', 0, 'مجاني'], [96, 220, 'باريس', 3, 'ماجستير'], [2216, 220, 'هلسنكي', 0, 'بحث']])}`, { bg: C.teal });
const linkedin = page(`${yard(76, 210, 12)}<div class="a" style="right:120px;top:22px;text-align:right"><div class="r" style="font-size:208px;line-height:1.28">${NAME}</div></div><p class="a" style="right:1010px;top:150px;font-size:52px;line-height:1.55;width:760px;text-align:right">${SETTINGS.tagline.ar}</p>${queue(482, [[660, 190, 'طوكيو', 1, 'منحة'], [872, 216, 'ألمانيا', 0, 'مجاني'], [1110, 176, 'جنيف', 2, 'تدريب']])}`, { bg: C.teal });

// —— posts, 1080 × 1350 ——
const ride = (x) => page(`<div class="a" style="inset:0 0 auto;height:412px;background:#000"></div><div class="a" style="inset:18px 40px auto;text-align:right">${x ? `<p style="font-size:46px;font-weight:800;margin-top:12px">رايح</p><div class="r" style="font-size:${x.size}px;line-height:1.3;margin-top:-6px">${x.city}</div>` : ''}</div>
  <div class="a" style="inset:412px 0 auto;height:478px;border-block:14px solid #000;overflow:hidden"><div style="height:100%">${scene(x?.scene ?? 'europe').toString().replace('<svg ', '<svg style="height:100%" ')}</div></div>
  <div class="a plate" style="right:56px;top:836px;font-size:62px;min-width:380px;min-height:112px;text-align:center">${x?.plate ?? ''}</div>
  ${x ? `<div class="a" style="inset:968px 56px auto;text-align:right"><p style="font-size:52px;font-weight:800;line-height:1.45">${x.what}</p><ul style="list-style:none;margin-top:14px;font-size:38px;font-weight:600;line-height:1.6">${x.lines.map((l) => `<li>${l}</li>`).join('')}</ul></div>` : ''}${foot(128, 1080)}`, { bg: C.teal });
const rows = (list) => list.map(([name, have]) => `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid ${C.stamp};min-height:92px;font-size:48px;font-weight:700"><span>${name}</span>${name && have != null ? `<span style="font:800 36px/1.5 Cairo;${have ? '' : `background:${C.stamp};color:#fff;`}padding:0 18px">${have ? 'معايا' : 'ناقص'}</span>` : ''}</div>`).join('');
const papers = (x) => page(`${yard(128, 260, 0.1)}<div class="a" style="inset:26px 70px auto;text-align:right">${x ? `<p style="font-size:42px;font-weight:800">رايح</p><div class="r" style="font-size:138px;line-height:1.28;margin-top:-10px">${x.city}</div>` : ''}</div>
  <div class="a sheet copies" style="inset:290px 70px auto;height:836px;padding:34px 56px"><p style="font-size:62px;font-weight:700;border-bottom:9px double ${C.night};padding-bottom:12px;min-height:118px">${x ? 'لجنة الورق' : ''}</p>${rows(x?.rows ?? [[''], [''], [''], [''], ['']])}</div>${x ? `<div class="a stamp" style="left:120px;top:968px;font-size:112px;transform:rotate(-6deg)">ورقك ناقص</div>` : ''}${foot(128, 1080)}`, { bg: C.teal });
const list = (x) => page(`<div class="a" style="inset:44px 64px auto;text-align:right;color:#000">${x ? `<div class="r" style="color:#000;font-size:128px;line-height:1.24;white-space:normal">${x.title}</div>` : ''}</div>
  <ol class="a" style="inset:408px 64px auto;list-style:none;display:grid;gap:20px">${(x?.rows ?? [[''], [''], [''], [''], ['']]).map(([place, what], i) => `<li style="display:grid;grid-template-columns:112px 1fr;background:#000;height:138px"><span class="r" style="background:${C.red};color:#fff;font-size:84px;display:grid;place-items:center;line-height:1">${'١٢٣٤٥'[i]}</span><span style="padding:0 30px;display:flex;flex-direction:column;justify-content:center"><b class="r" style="font-size:58px;line-height:1.25">${place}</b><span style="font-size:31px;font-weight:600;line-height:1.35">${what ?? ''}</span></span></li>`).join('')}</ol>${foot(128, 1080)}`, { bg: C.sign });
const back = (words, w, size) => `<div style="position:relative;width:${w}px">${busBack('ar')}<div class="a" style="left:15.5%;top:12.500%;width:69%;height:39.500%;display:grid;place-items:center;text-align:center"><span class="r" style="white-space:normal;font-size:${size}px;line-height:1.32">${words}</span></div></div>`;
const STARS = Array.from({ length: 34 }, (_, i) => `<i class="a" style="left:${(i * 137) % 100}%;top:${(i * 61) % 44}%;width:${5 + (i % 3) * 3}px;aspect-ratio:1;border-radius:50%;background:#fff;opacity:${0.35 + (i % 4) * 0.15}"></i>`).join('');
const saying = (x) => page(`${STARS}<div class="a" style="left:110px;top:110px;width:128px;height:128px;border-radius:50%;box-shadow:inset -34px 10px 0 #FFF3C4"></div>${yard(250, 330, 14, 'opacity:.75')}<div class="a" style="left:60px;top:330px">${back(x?.words ?? '', 960, x?.size ?? 90)}</div>${foot(118, 1080)}`, { bg: C.night });

// —— stories, 1080 × 1920: the top 250 and the bottom 340 stay free, that is where the app puts its own buttons ——
const storyRoad = page(`${yard(360, 330, 14)}${at(330, 1230, 420, bus('', 0))}<div class="a r" style="right:70px;top:262px;font-size:120px;line-height:1.3">${NAME}</div>`, { bg: C.teal });
const storySheet = page(`${yard(300, 320, 14)}<div class="a sheet copies" style="inset:270px 76px auto;height:1230px;padding:40px 60px"><p style="font-size:66px;font-weight:700;border-bottom:9px double ${C.night};padding-bottom:14px">لجنة الورق</p>${rows([[''], [''], [''], [''], [''], [''], ['']])}</div>`, { bg: C.teal });
const storyNight = page(`${STARS}<div class="a" style="left:120px;top:290px;width:150px;height:150px;border-radius:50%;box-shadow:inset -40px 12px 0 #FFF3C4"></div>${yard(360, 340, 14, 'opacity:.75')}<div class="a" style="left:110px;top:900px">${back('', 860, 80)}</div>`, { bg: C.night });

// —— highlight covers: the app cuts a circle out of the middle ——
const ICON = {
  internship: ['تدريب', C.teal, `<path d="M36 6l24 38M84 6L60 44" stroke="${C.red}" stroke-width="12"/><rect x="22" y="44" width="76" height="68" rx="6" fill="#fff"/><circle cx="44" cy="70" r="11" fill="${C.sign}"/><path d="M66 64h20M66 78h20M34 96h52" stroke-width="6"/><path d="M52 44h16"/>`],
  research: ['بحث', C.sign, `<path d="M46 8h28M50 8v36L20 98q-6 14 10 14h60q16 0 10-14L70 44V8" fill="#fff"/><path d="M35 74h50l13 24q4 11-8 11H30q-12 0-8-11z" fill="${C.red}" stroke="none"/><path d="M50 8v36L20 98q-6 14 10 14h60q16 0 10-14L70 44V8" fill="none"/><circle cx="52" cy="90" r="5" fill="#fff" stroke="none"/><circle cx="68" cy="82" r="4" fill="#fff" stroke="none"/>`],
  masters: ['ماجستير', C.red, `<path d="M32 56v30q28 18 56 0V56" fill="#fff"/><path d="M60 22L112 48 60 74 8 48z" fill="${C.night}"/><path d="M60 48l42 6v30" fill="none" stroke="${C.sign}" stroke-width="7"/><circle cx="102" cy="92" r="8" fill="${C.sign}"/>`],
  fellowship: ['زمالة', C.night, `<path d="M60 84v26M38 112h44"/><path d="M28 52q0 32 32 32t32-32" fill="none"/><rect x="42" y="8" width="36" height="62" rx="18" fill="${C.sign}"/><path d="M44 30h32M44 44h32" stroke-width="5"/>`],
  volunteer: ['تطوّع', C.sky, `<path d="M60 58q-34-20-24-38 12-14 24 4 12-18 24-4 10 18-24 38z" fill="${C.red}"/><path d="M10 84h22q12-10 26 0h16q10 2 2 12H54h26l22-14q12-2 8 10l-28 20H36l-12-8H10z" fill="#fff"/>`],
  papers: ['ورق', C.pink, `<path d="M28 8h48l18 18v86H28z" fill="#fff"/><path d="M76 8v18h18" fill="${C.sign}"/><path d="M42 42h38M42 56h38" stroke-width="6"/><path d="M34 76l58-9 3 22-58 9z" fill="${C.pink}" stroke="${C.stamp}" stroke-width="7"/>`],
};
const highlight = ([, bg, art]) => page(`<div class="a" style="left:310px;top:730px;width:460px"><svg viewBox="0 0 120 120" stroke="#000" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="none">${art}</svg></div>`, { bg });
const tea = page(`<div class="a" style="left:300px;top:745px;width:480px">${teaTray()}</div>`, { bg: C.teal, css: '.steam{stroke:#fff}' });

// —— video ——
const pole = (x, top, h, w, size) => `<div class="a" style="left:${x + w / 2 - 11}px;top:${top}px;width:22px;height:${h}px;background:#000"></div><div class="a" style="left:${x}px;top:${top}px;width:${w}px;background:${C.sign};border:${Math.round(size * 0.1)}px solid #000;text-align:center"><span class="r" style="color:#000;font-size:${size}px;line-height:1.45">${NAME}</span></div>`;
const behindWide = page(`${yard(210, 420, 16)}${pole(1420, 330, 570, 390, 104)}${queue(960, [[110, 270, 'طوكيو', 1, 'منحة'], [400, 300, 'ألمانيا', 0, 'مجاني']])}`, { bg: C.teal });
const behindTall = page(`${yard(420, 460, 16)}${pole(610, 300, 1230, 400, 108)}${queue(1600, [[40, 300, 'ألمانيا', 0, 'مجاني']])}`, { bg: C.teal });
const thumb = (x) => page(`${yard(110, 250, 13)}<div class="a" style="right:52px;top:26px;width:760px;text-align:right">${x ? `<div class="r" style="white-space:normal;font-size:150px;line-height:1.22">${x.big}</div>` : ''}</div>${x ? `<div class="a stamp" style="right:60px;top:478px;font-size:92px;transform:rotate(-4deg)">${x.stamp}</div>` : ''}<div class="a" style="left:40px;top:120px;width:410px;height:490px;border:10px solid #000;background:${C.sign};display:grid;place-items:end center;overflow:hidden">${x ? `<div style="width:330px;margin-bottom:10px">${bus(x.to, 1, x.plate)}</div>` : ''}</div>`, { bg: C.teal });
const nameStrip = page(`<div class="a" style="right:90px;bottom:120px;display:flex;align-items:stretch;border:8px solid #000"><div style="background:${C.sign};width:176px;padding:22px">${side}</div><div style="background:#000;width:760px;height:176px"></div></div>`);
const ending = page(`${yard(420, 460, 16)}<div class="a r" style="inset-inline:0;top:250px;text-align:center;font-size:250px">${NAME}</div><p class="a" style="inset-inline:90px;top:640px;text-align:center;font-size:56px;line-height:1.5">${SETTINGS.tagline.ar}</p><div class="a plate" style="left:50%;top:888px;transform:translateX(-50%);font-size:52px" dir="ltr">${ADDRESS}</div>${queue(1590, [[330, 420, 'مجاني', 0, 'للطلبة']])}`, { bg: C.teal });

// —— logo ——
const word = (text, color, size, lang) => page(`<div style="height:100%;display:grid;place-items:center"><span class="r" style="color:${color};font-size:${size}px;line-height:1.4">${text}</span></div>`, { lang });

const HANSEN = { city: 'سان دييجو', size: 220, scene: 'barcelona', plate: '١٥ يناير', what: '٣ أسابيع قيادة في كاليفورنيا', lines: ['السفر والسكن والأكل عليهم', 'للطلبة والخريجين الجداد من ٢٠ لـ ٢٥ سنة'] };
export const PIECES = [
  ['logo/bus', 1080, 1080, page(`<div class="a" style="left:240px;top:308px;width:600px">${side}</div>`, { bg: C.sign })],
  ['logo/bus-front', 1080, 1080, page(`<div class="a" style="left:290px;top:236px;width:500px">${bus('فين؟', 0)}</div>`, { bg: C.teal })],
  ['logo/name-arabic-yellow', 1600, 640, word(NAME, C.sign, 400, 'ar'), true], ['logo/name-arabic-black', 1600, 640, word(NAME, '#000', 400, 'ar'), true],
  ['logo/name-english-yellow', 1600, 480, word(SETTINGS.name.en, C.sign, 280, 'en'), true], ['logo/name-english-black', 1600, 480, word(SETTINGS.name.en, '#000', 280, 'en'), true],
  ['covers/facebook', 1702, 630, facebook], ['covers/x', 1500, 500, xCover], ['covers/youtube', 2560, 1440, youtube], ['covers/linkedin', 3024, 512, linkedin],
  ['posts/ride-example', 1080, 1350, ride(HANSEN)], ['posts/ride-empty', 1080, 1350, ride(null)],
  ['posts/papers-example', 1080, 1350, papers({ city: 'سان دييجو', rows: [['بيان الدرجات', true], ['CV', true], ['جواب توصية', false], ['مقال شخصي', false], ['فيديو قصير', false]] })], ['posts/papers-empty', 1080, 1350, papers(null)],
  ['posts/list-example', 1080, 1350, list({ title: '٥ أبواب بتاخد سنة تانية', rows: [['سان دييجو', '٣ أسابيع قيادة في كاليفورنيا'], ['من جامعتك', 'ترم كامل تقود فيه مشروع لبلدك'], ['جنيف', 'تدريب الاتصالات في الأمم المتحدة'], ['كل محافظات مصر', 'إسعاف وإغاثة مع الهلال الأحمر'], ['من بيتك', 'تساعد علماء في أبحاث حقيقية']] })], ['posts/list-empty', 1080, 1350, list(null)],
  ['posts/saying-example', 1080, 1350, saying({ words: 'العربية قديمة،<br>بس رايحة طوكيو', size: 100 })], ['posts/saying-empty', 1080, 1350, saying(null)],
  ['stories/road-empty', 1080, 1920, storyRoad], ['stories/papers-empty', 1080, 1920, storySheet], ['stories/night-empty', 1080, 1920, storyNight],
  ...Object.entries(ICON).map(([k, v]) => [`highlights/${k}`, 1080, 1920, highlight(v)]), ['highlights/questions', 1080, 1920, tea],
  ['video/behind-you-wide', 1920, 1080, behindWide], ['video/behind-you-tall', 1080, 1920, behindTall],
  ['video/thumbnail-example', 1280, 720, thumb({ big: 'إزاي تطلب<br>جواب توصية', stamp: 'ورقك ناقص', to: 'ألمانيا', plate: 'مجاني' })], ['video/thumbnail-empty', 1280, 720, thumb(null)],
  ['video/name-strip', 1920, 1080, nameStrip, true], ['video/last-frame-tall', 1080, 1920, ending],
];
export { page, bus, yard, rows, NAME, ADDRESS };
