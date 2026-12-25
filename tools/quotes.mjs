// Finds every fact in a programme, and checks a quoted sentence against a page's words.
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', ndash: '-', mdash: '-', euro: '€' };

export const flat = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
  .replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―]/g, '-')
  .replace(/[\u200b-\u200f\u2060\ufeff]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

/** The words of a page. Inline tags join, block tags split. */
export const pageText = (html) => flat(html
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<\/?(a|b|i|u|em|strong|span|sup|sub|small|font|mark|abbr)\b[^>]*>/gi, '')
  .replace(/<[^>]+>/g, ' '));

// A page that asks whether we are a robot was not read, whatever words it holds.
const WALL = /verify (that )?you are (a )?human|are you a robot|enable javascript and cookies|checking your browser|security service to protect itself|just a moment/;
export const shut = (text) => !text || text.length < 300 || (text.length < 3000 && WALL.test(text));

export const holds = (text, quote) => text.includes(flat(quote));

/** Every sourced fact in a programme: { where, quote, src }. quote is null when no sentence could be captured. */
export function quotesOf(p) {
  const out = [];
  const add = (where, f) => { if (f && 'quote' in f) out.push({ where, quote: f.quote, src: f.src }); };
  const papersOf = (list, at) => list?.forEach((x) => add(`${at}paper ${x.id}${x.n ?? ''}`, x));
  add('deadline', p.deadlineFrom);
  p.rules.forEach((r) => add(`rule ${r.id ?? r.kind}`, r));
  papersOf(p.papers, '');
  for (const t of p.tracks ?? []) {
    t.rules.forEach((r) => add(`${t.id} rule ${r.id ?? r.kind}`, r));
    papersOf(t.papers, `${t.id} `);
  }
  for (const [k, f] of Object.entries(p.fare)) add(`fare ${k}`, f);
  p.wants?.forEach((x) => add(`wants ${x.id}`, x));
  return out;
}
