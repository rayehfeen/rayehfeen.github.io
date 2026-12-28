// The conductor's one-liner, written by hand and picked on the device. It shows under «ورقك ناقص» now and then, so it stays a surprise.
// House rules: only the paper, never who someone is. One line, no levels, no page of its own.
// In Arabic, {a|b} is what you say to a man | to a woman.
export const QUIPS = {
  cv: [
    ['الـCV بتاعك فين؟ {نسيته|نسيتيه} في البيت؟', "Where's your CV? Did you leave it at home?"],
    ['من غير CV إنت إشاعة.', "Without a CV, you're just a rumour."],
  ],
  letter: [
    ['لو {طلبت|طلبتي} التوصية النهارده، الدكتور هيقول: مين؟', 'Ask for a letter today and your professor will say, "Sorry, who?"'],
  ],
  passport: [
    ['{عايز تسافر|عايزة تسافري} من غير جواز؟ التبّاع نفسه معاه جواز.', 'Travelling without a passport? Even the bus conductor has one.'],
    ['من غير جواز، آخرك محطة المترو.', "Without a passport, the furthest you're going is the last metro stop."],
  ],
  transcript: [
    ['بيان الدرجات مش موجود. مفاجأة يعني؟', 'No transcript. Are you saving it as a surprise?'],
  ],
};
/** One visit in this many, when every paper is missing. */
const RARE = 3;

const mixed = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };

/**
 * The paper is chosen from all the ride asks for, and he speaks only if that one is missing: bring it and he is quiet, with no second joke in its place.
 * @returns one line, or null most of the time. The same all day for the same ride, so a redraw never changes it.
 */
export function quip({ id, papers, missing, today, lang, her }) {
  const jokes = [...new Set(papers)].filter((key) => Object.hasOwn(QUIPS, key));
  const n = mixed(`${id} ${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`);
  if (!jokes.length || n % RARE) return null;
  const about = jokes[Math.floor(n / RARE) % jokes.length];
  if (!missing.includes(about)) return null;
  const lines = QUIPS[about];
  return lines[Math.floor(n / 64) % lines.length][lang === 'ar' ? 0 : 1].replace(/\{([^|{}]*)\|([^{}]*)\}/g, her ? '$2' : '$1');
}
