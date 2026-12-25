// The EU's own list of joint master's: reading its pages, and joining it with what was read by hand on each master's site.
import { pageText, holds, shut } from '../quotes.mjs';

export const CATALOGUE = 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en';
/** What to ask the list for, one value at a time: [our name, a piece of the form's name, the word in the address]. */
export const FACETS = [['fields', 'studies_for', 'studies_for_emjmd_studies_for_emjmd_project'], ['year', 'years_for', 'years_for_emjmd_selection_year_emjmd'], ['months', 'ects_duration', 'ects_duration_duration_emjmd'], ['countries', 'locations_country', 'oe_project_locations_country']];

const MARKS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#039': "'" };
const words = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&([a-z]+|#\d+);/gi, (m, k) => MARKS[k.toLowerCase()] ?? (k[0] === '#' ? String.fromCodePoint(Number(k.slice(1))) : m)).replace(/\s+/g, ' ').trim();

export function readPage(html) {
  return html.split('<article').slice(1).map((part) => {
    const box = part.split('</article>')[0];
    const link = box.match(/content-block__title"><a\s+href="([^"]+)"[\s\S]*?ecl-link__label">([\s\S]*?)<\/span>/);
    const about = words(box.match(/__description">([\s\S]*?)<\/div>/)?.[1] ?? '');
    const project = box.match(/details\/(\d+)/)?.[1];
    return link && project && /^https?:\/\//.test(link[1]) ? { project, name: words(link[2]), short: about.split(/\s+-\s*project/i)[0].trim(), url: words(link[1]) } : null;
  }).filter(Boolean);
}
export const readCount = (html) => Number(html.match(/Projects\s*<span>\s*\((\d+)\)/)?.[1] ?? 0);
export function readChoices(html, part) {
  const list = [...html.matchAll(/<select[^>]*?name="([^"]+)"[\s\S]*?<\/select>/g)].find((m) => m[1].includes(part))?.[0] ?? '';
  return [...list.matchAll(/<option\s+value="([^"]*)"\s*>([^<]*)<\/option>/g)].map(([, value, name]) => [value, words(name)]);
}

const LEAD = /^(?:the |an? )?(?:joint |international |european |erasmus |mundus |emjmd? |master'?s?(?: (?:of|degree|program(?:me)?|course|international|erasmus|mundus|arts|science|\(msc\)))* ?|msc |degree |program(?:me)? |course )+(?:degree |program(?:me)? |course |level )*(?:in|on|of|for|:|–|-)\s*(?:the )?/i;
export function titleOf(name) {
  const plain = name.replace(/[’`]/g, "'").replace(/[“”‘]/g, '"').replace(/\s+/g, ' ').trim();
  const cut = plain.replace(LEAD, '').replace(/[,\s–-]*(?:joint )?(?:erasmus mundus|joint master|emjm)\b.*$/i, '').replace(/^"|"$/g, '').trim();
  const title = cut.length >= 5 ? cut : plain;
  return title[0].toUpperCase() + title.slice(1);
}

// Only for a master's nobody here has read yet: the EU's field stands in for the majors.
const LIFE = ['biology', 'biochemistry', 'biotech'];
const FIELD = {
  AGR: ['agriculture', 'food-science', 'environment'], AI: ['cs', 'ai-data', 'computer-eng'], ARCH: ['architecture', 'civil-eng'], ELECTR: ['electrical-eng'], ENER: ['mechanical-eng', 'electrical-eng', 'chemical-eng'],
  FOOD: ['food-science', 'agriculture'], MATER: ['materials-eng', 'chemistry', 'physics'], MECH: ['mechanical-eng', 'civil-eng'], NUCL: ['physics'], QUANTIC: ['physics'], SOUND: ['physics', 'mechanical-eng'], SPACE: ['physics', 'geology'], WATER: ['environment', 'biology'],
  ART: ['arts-design', 'media'], CHE: ['chemistry', 'chemical-eng', 'biochemistry'], ECO: ['economics', 'business'], EDU: ['education'], ENV: ['environment', 'geology', 'civil-eng'], GEO: ['geology', 'environment'], HIS: ['archaeology'],
  ENG: ['electrical-eng', 'mechanical-eng', 'computer-eng', 'cs'], IT: ['cs', 'computer-eng', 'information-systems', 'ai-data'], MED: ['medicine', 'public-health', ...LIFE], LAW: ['law'], LIF: [...LIFE, 'medicine', 'pharmacy'],
  LIT: ['languages'], MAT: ['maths', 'statistics'], PHY: ['physics'], POL: ['politics'], PSY: ['psychology'], SOC: ['sociology', 'politics'],
};
/** The EU pays for at least four intakes, and the first starts no later than the year after it chose the master's. */
const surelyPaid = (year, today) => year + 3 >= Number(today.slice(0, 4)) + 1;

/** A round of calls runs from the middle of August to the next one. What was read about an older round is left out. */
const roundOf = (day) => Number(day.slice(0, 4)) - (day.slice(5) < '08-15' ? 1 : 0);
const lasting = ({ opens, closes, quote, src, pay, payQuote, paySrc, ...rest }) => rest;

export function build({ rows, facts, hand, read = '9999-12-31', before, today }) {
  if (before.length && rows.length < before.filter((r) => !r.left).length / 2) throw new Error(`The list answered with only ${rows.length} master's. Keeping the old one.`);
  const now = rows.map(({ project, name, short, url }) => {
    const { fields = [], countries = [], year = null, months = null } = facts[project] ?? {};
    const known = hand[project] ?? {};
    const h = roundOf(known.read ?? read) < roundOf(today) ? lasting(known) : known;
    const dated = Boolean(h.closes && h.quote && h.src);
    return {
      id: `em-${project}`, name, title: h.title ?? titleOf(name), ...(h.ar && { ar: h.ar }), short: short || titleOf(name), url: h.url ?? url.replace(/^http:/, 'https:'),
      majors: h.majors ?? [...new Set(fields.flatMap((f) => FIELD[f] ?? []))], countries: [...countries].sort(), year, months,
      ...(h.opens && { opens: h.opens }), ...(dated && { closes: h.closes, quote: h.quote }), ...(h.src && { src: h.src }),
      pay: h.pay ?? (year && surelyPaid(year, today) ? 'grant' : 'ask'), ...(h.payQuote && { payQuote: h.payQuote, paySrc: h.paySrc ?? h.src }),
    };
  });
  const here = new Set(now.map((r) => r.id));
  return [...now, ...before.filter((r) => !here.has(r.id)).map((r) => ({ ...r, left: r.left ?? today }))];
}

/** Is the sentence behind a date still on its page? A page that did not open proves nothing either way. */
export function stillTrue({ quote }, html) {
  const text = html && pageText(html);
  return shut(text) || holds(text, quote);
}
