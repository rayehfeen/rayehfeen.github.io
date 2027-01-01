// The winter: which days it belongs to, how snow lies, and what Santa drops. No drawing here.
const within = (today, from, to) => { const d = (today.getMonth() + 1) * 100 + today.getDate(); return from > to ? d >= from || d <= to : d >= from && d <= to; };
/** Snow all winter. Christmas things cover 25 December and 7 January, because Egypt keeps both. */
export const season = (today) => ({ snow: within(today, 1201, 229), feast: within(today, 1215, 107) });
/** It keeps a phone busy all the time, so it falls only for someone who pressed the button. @param choice what the student pressed, or null */
export const snows = ({ choice, today }) => season(today).snow && choice === true;

const STEP = 6;
/** Snow lying on one edge: a row of heights, one every few pixels. */
export const makePile = (width, max) => ({ step: STEP, max, h: new Array(Math.max(2, Math.ceil(width / STEP) + 1)).fill(0) });
const add = (p, i, by) => { if (i >= 0 && i < p.h.length) p.h[i] = Math.min(p.max, p.h[i] + by); };
export function land(p, x, size) {
  const i = Math.round(x / p.step);
  add(p, i, size * 0.5); add(p, i - 1, size * 0.25); add(p, i + 1, size * 0.25);
}
/** Steep snow slides one step down at a time. Nothing is lost. */
export function settle(p) {
  for (let i = 1; i < p.h.length; i++) {
    const over = Math.abs(p.h[i] - p.h[i - 1]) - p.step * 0.3;
    if (over <= 0) continue;
    const move = (over / 2) * Math.sign(p.h[i] - p.h[i - 1]);
    p.h[i] -= move; p.h[i - 1] += move;
  }
}
/** @returns how much snow the hand moved */
export function brush(p, x, reach) {
  let off = 0;
  for (let i = Math.max(0, Math.ceil((x - reach) / p.step)); i <= Math.min(p.h.length - 1, Math.floor((x + reach) / p.step)); i++) {
    const near = 1 - Math.abs(i * p.step - x) / reach;
    // Bare under the hand, sloping up to what was there at its edges.
    const take = Math.max(0, p.h[i] - (near > 0.35 ? 0 : p.max * (1 - near / 0.35)));
    off += take; p.h[i] -= take;
  }
  return off;
}
/** Snow that fell before the page opened. */
export function dust(p, height, random = Math.random) {
  const a = random() * 6; const b = 0.05 + random() * 0.05;
  p.h = p.h.map((_, i) => Math.min(p.max, height * (0.72 + 0.28 * Math.sin(a + i * b * 3) * Math.cos(i * b)) * Math.min(1, (Math.min(i, p.h.length - 1 - i) + 1) / 4)));
}
/** The first edge under a flake that falls straight down from `from`, or null. @param ledges [{ x, y, width }] on the screen */
export function restingPlace(ledges, x, from) {
  const under = ledges.filter((l) => x > l.x && x < l.x + l.width && l.y > from);
  return under.length ? under.reduce((a, b) => (b.y < a.y ? b : a)) : null;
}
/** One flake's way down: from where, to which edge, and how low. It always goes down, whatever the screen did meanwhile. */
export function course(ledges, x, from, floor) {
  const start = from < floor ? from : -12;
  const to = restingPlace(ledges, x, start + 12);
  return { from: start, to, y: to ? to.y - 1 : Math.max(floor, start) + 14 };
}

export const TIPS = {
  ar: ['اطلب جواب التوصية وإنت لسه في المادة، مش بعدها بسنة.', 'صوّر كل ورقك PDF في فولدر واحد. هتشكر نفسك ليلة التقديم.', 'اكتب ميعاد التقديم بتوقيت بلدك. ناس كتير بتقع في فرق التوقيت.', 'البيان المترجم بياخد أيام. ابدأ بيه قبل الـCV.', 'ابعت لدكتور واحد رسالة واحدة مكتوبة له هو، أحسن من ٣٠ نسخة.', 'اقرا شرط الجنسية قبل أي حاجة. بيوفّر عليك أسابيع.', 'راجع صلاحية جوازك. بلاد كتير عايزاه ساري ٦ شهور بعد السفر.', 'قدّم قبل آخر يوم بيومين. السيستم بيقع في آخر ساعة.'],
  en: ["Ask for a recommendation letter while you're still taking the class, not a year later.", "Keep PDFs of all your documents in one folder. You'll thank yourself on deadline night.", 'Write deadlines down in your own time zone. That gap catches a lot of people out.', 'Getting a transcript translated takes days, so start with that, even before your CV.', 'One email written for one professor beats thirty copy-pasted ones.', 'Check the nationality rule first. It can save you weeks.', 'Check your passport. Many countries want it valid for six months after you travel.', 'Apply two days early. Websites love to crash in the last hour.'],
};
export const tipFor = (lang, n) => TIPS[lang][n % TIPS[lang].length];
