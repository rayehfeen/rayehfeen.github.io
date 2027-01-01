// Steering. The robot brings hundreds of ads; a student should meet a few that make sense, each with its reason.
// These ads were not checked by us, so nothing here ever says "you may apply".
import { MAJOR_GROUPS, MAJORS } from './majors.js';
import { regionOf, yours, HIDDEN } from './browse.js';
import { money } from './money.js';
import { plain } from './plain.js';
import { yearsOf } from './years.js';

const GROUP_FIELD = ['health', 'science', 'engineering', 'computing', 'agriculture', 'business', 'humanities'];
// Majors that are at home in a second field.
const ALSO = { 'computer-eng': ['computing'], 'biomedical-eng': ['health'], bioinformatics: ['science', 'health'], maths: ['computing', 'business'], statistics: ['computing', 'business'], 'information-systems': ['business'], 'food-science': ['science'], agriculture: ['science'], pharmacy: ['science'], 'medical-lab': ['science'], 'public-health': ['humanities'], psychology: ['health'], politics: ['humanities'], law: ['humanities'], media: ['business'], tourism: ['business'], biochemistry: ['health'], biotech: ['health'], 'industrial-eng': ['business'], environment: ['engineering'] };
const fieldsFor = (major) => { const g = MAJOR_GROUPS.findIndex(([, , list]) => list.some(([id]) => id === major)); return GROUP_FIELD[g] ? [GROUP_FIELD[g], ...(ALSO[major] ?? [])] : []; };

const TONGUE = {
  de: /\((?:m\/w\/d|w\/m\/d|d\/m\/w|w\/m\/div\.?|m\/f\/d gern)\)|\b(praktik\w+|werkstudent\w*|abschlussarbeit|studentische|im bereich)\b/i,
  fr: /\b(h\/f|f\/h|stagiaires?|alternance|alternante?|chargée?)\b|^stage\b/i,
  es: /\b(becari[oa]s?|prácticas|pasante|practicante)\b/i, pt: /\b(estagi[aá]ri[oa]s?|estágio|volunt[aá]ri[oa]s?)\b/i, it: /\b(tirocini?o?|stagista)\b/i, tr: /\bstajyer\b/i, zh: /[\u4e00-\u9fff]/,
};
/** What the title itself asks for: the language it is written in, and the degree it names. */
const titles = new Map();
export const asksFor = (title) => titles.get(title) ?? titles.set(title, readTitle(title)).get(title);
function readTitle(title) {
  const has = (re) => re.test(title);
  const levels = [has(/\b(b\.?s\.?c?|bachelor'?s?|undergrad\w*)\b/i) && 'bachelor', has(/\b(m\.?s\.?c?|master'?s?|mba)\b/i) && 'master', has(/\b(ph\.?d|doctoral)\b/i) && 'phd'].filter(Boolean);
  return { langs: Object.keys(TONGUE).filter((k) => has(TONGUE[k])).slice(0, 1), levels };
}
const RANK = { school: -1, bachelor: 0, graduate: 0.5, master: 1, mastered: 1.5, phd: 2 };
const NEED = { school: -1, bachelor: 0, master: 1, phd: 2 };

const DAY = 86400e3;
const daysTo = (iso, today) => Math.ceil((Date.parse(iso) - today) / DAY);
const over = (item, today) => Boolean(item.closes) && item.closes < today.toISOString().slice(0, 10);
/** Kinds that take every major when their title names none. */
const WIDE = ['scholarship', 'bachelor', 'masters', 'volunteer', 'exchange', 'contest'];
/** Kinds a pupil may join by age alone. */
const BY_AGE = ['volunteer', 'exchange', 'contest', 'course', 'scholarship'];
const LAST_YEAR = 17; // how old someone in high school is taken to be until they say
const GOALS = { scholarship: ['masters', 'fellowship', 'bachelor'] };

/** The academic year ends in the summer, so a new one starts in September. */
const endsIn = (today) => today.getUTCFullYear() + (today.getUTCMonth() >= 8 ? 1 : 0);
/** Whole years still to go after this one, or null when the card does not say. */
function yearsLeft(card, today) {
  if (card.finish) return card.finish - endsIn(today);
  return card.year && (card.study ?? card.nationality) === 'EG' ? yearsOf(card).length - card.year : null;
}
/** What the ad asks for in its own words, held against the card. @returns { why, care } or null when it is closed to this student. */
function asked(item, card, today) {
  const why = [];
  const care = [];
  const at = item.at ?? item.country;
  if (item.need) {
    const homes = { citizen: [card.nationality], local: [card.study], permit: [card.nationality, card.study] }[item.need].filter(Boolean);
    if (at && homes.length && !homes.includes(at)) return null;
    if (!homes.includes(at)) care.push(item.need);
  }
  if (item.student && ['graduate', 'mastered'].includes(card.level)) return null;
  if (item.last && card.level === 'bachelor') {
    const left = yearsLeft(card, today);
    if (left !== null && left >= item.last) return null;
    if (left === null) care.push('last');
  }
  if (item.grad) {
    const [from, to] = item.grad;
    if (!card.finish) care.push('grad');
    else if (card.finish < (from ?? 0) || card.finish > (to ?? Infinity)) return null;
    else why.push('grad');
  }
  if (item.pay === false) care.push('unpaid');
  if (item.fee) care.push('fee');
  if (item.ages) {
    if (!card.age) care.push('ages');
    else if (card.age < item.ages[0] || card.age > item.ages[1]) return null;
  }
  if (item.pay) why.push('paid');
  for (const k of ['visa', 'housing']) if (item[k]) why.push(k);
  return { why, care };
}

/** Everything an ad asks for, for someone looking at all of them. */
export const asks = (item) => [item.need, item.last && 'last', item.grad && 'grad', item.pay === false && 'unpaid', item.fee && 'fee', item.ages && 'ages'].filter(Boolean);

/** @returns { score, why, care, visa } or null when the ad itself rules the student out */
/** "Engineering" is many jobs. A title that names one is for that one first. */
const BRANCH = [
  [['architecture'], /(?<!\b(?:computer|software|data|cloud|system|systems|solution|solutions|network|enterprise)\s)\barchitect(ure|ural)?\b/i],
  [['civil-eng'], /\bcivil(?!\s+(affairs|liberties|service|society|rights))\b|\b(roadway|structural|geotechnical|construction)\b/i],
  [['mechanical-eng'], /\b(mechanical|mechatronics?|automotive|aerospace)\b/i],
  [['electrical-eng', 'computer-eng'], /\b(electrical|electronics?|silicon|hardware|embedded)\b/i],
  [['computer-eng'], /\bsoftware\b/i],
  [['chemical-eng', 'materials-eng'], /\b(chemical|process engineer\w*)\b/i],
  [['materials-eng'], /\b(materials|metallurg\w*)\b/i],
  [['industrial-eng', 'mechanical-eng'], /\b(manufacturing|industrial)\b/i],
  [['biomedical-eng'], /\bbiomedical\b/i],
];
const ENGINEERS = new Set(BRANCH.flatMap(([ids]) => ids));
/** 1 the student's own branch, -1 another one, 0 none named. */
function branchOf(title, major) {
  if (!ENGINEERS.has(major)) return 0;
  const named = BRANCH.filter(([, words]) => words.test(title));
  return !named.length ? 0 : named.some(([ids]) => ids.includes(major)) ? 1 : -1;
}
export function fitOf(item, { card, filters, today = new Date() }) {
  if (!card) return null;
  const why = [];
  let score = 0;
  if (filters.kinds.length && !(GOALS[item.kind] ?? [item.kind]).some((k) => filters.kinds.includes(k))) return null;
  if (item.only && card.nationality && !item.only.includes(card.nationality)) return null;
  const title = asksFor(item.title);
  const langs = item.lang ? [item.lang] : title.langs;
  const levels = item.levels ?? title.levels;
  if (langs.length && !langs.some((l) => card.languages?.includes(l))) return null;
  // Ads for pupils name them, and an ad for pupils alone is for nobody else. A scholarship for a first degree is theirs without saying so.
  const young = item.ages && BY_AGE.includes(item.kind) && item.ages[0] <= (card.age ?? LAST_YEAR);
  if (item.kind === 'bachelor') { if (card.level !== 'school') return null; } else if (card.level === 'school' ? !levels.includes('school') && !young : levels.length && levels.every((l) => l === 'school')) return null;
  if (['internship', 'research'].includes(item.kind) && levels.length && RANK[card.level] < Math.min(...levels.map((l) => NEED[l])) - (card.level === 'graduate' ? 0.5 : 0)) return null;
  const words = asked(item, card, today);
  if (!words) return null;

  const mine = fieldsFor(card.major);
  const at = mine.findIndex((x) => item.fields?.includes(x));
  const branch = at >= 0 ? branchOf(item.title, card.major) : 0;
  if (at >= 0) { score += (at ? 3 : 5) + branch * 3; why.push(branch < 0 ? 'branch' : 'field'); }
  // Another field is not for this student. No field at all suits everyone only when it is not a job at a desk somewhere.
  else if (mine.length && (item.fields?.length || !WIDE.includes(item.kind))) return null;
  else if (!item.fields?.length) why.push('every');

  const home = item.country && [card.nationality, card.study].includes(item.country);
  const world = item.src === 'un';
  if (home) { score += 4; why.push('near'); }
  // "Remote" at a company often means inside its own country.
  else if (item.remote) { score += item.country ? 1 : 3; why.push('remote'); }
  else if (item.country && filters.regions.length + filters.countries.length) {
    if (!filters.countries.includes(item.country) && !filters.regions.includes(regionOf(item.country))) return null;
    score += 2; why.push('place');
  }
  if (world) { score += 2; why.push('world'); }
  if (item.news) score += 2;
  if (item.only) { score += 3; why.push('yours'); }
  const visa = !home && !world && !item.news && !item.visa && !words.care.includes('permit') && !(item.remote && !item.country);
  if (visa) score -= 1;
  why.push(...words.why);
  score += (item.pay ? 1 : 0) + (item.housing ? 1 : 0) + (item.visa ? 2 : 0) - (item.pay === false ? 2 : 0) - words.care.length / 2;
  if (item.closes) { score += 1; if (daysTo(item.closes, today) <= 10) why.push('closing'); }
  score -= Math.min(2, Math.max(0, -daysTo(item.posted ?? item.seen, today)) / 30);
  return { score, why, care: words.care, visa };
}

/** At most two from one organisation in every six, as far as the list allows. */
function spread(list) {
  const wait = [...list];
  const out = [];
  while (wait.length) {
    const lately = out.slice(-5).map((x) => x.item.org);
    const i = wait.findIndex((x) => lately.filter((o) => o === x.item.org).length < 2);
    out.push(...wait.splice(Math.max(0, i), 1));
  }
  return out;
}

const words = (item) => plain(`${item.title} ${item.org} ${item.place ?? ''}`);
/** @returns [{ item, fits }] best first. Without `all`, only those that suit the student. */
export function arrivals(items, { card, filters, today = new Date(), all = false, kind = '', text = '' }) {
  const asked = plain(text).split(/\s+/).filter(Boolean);
  const open = items.filter((x) => !HIDDEN.includes(x.kind) && !over(x, today) && (!kind || x.kind === kind) && asked.every((w) => words(x).includes(w)));
  // Picking a kind on the board is a newer wish than the one made at the ticket window.
  const wish = kind ? { ...filters, kinds: [] } : filters;
  const seen = open.map((item) => ({ item, fits: fitOf(item, { card, filters: wish, today }) }));
  const good = seen.filter((x) => x.fits).sort((a, b) => b.fits.score - a.fits.score || (b.item.posted ?? '').localeCompare(a.item.posted ?? ''));
  return [...spread(good), ...(all ? seen.filter((x) => !x.fits) : [])];
}

const cost = (r) => (r.verdict === 'on' ? 0 : r.missing.length) + r.rules.filter((x) => ['ask', 'card'].includes(x.state)).length;
const when = (r) => (r.programme.deadline ? Date.parse(r.programme.deadline) : Infinity);
/** An ad worth a place among the first three: in the student's own field, for their passport or near home, or open to every subject in so many words. */
const EVERY = /\b(all|any) (majors?|fields?|subjects?|disciplines?|programm?es?|courses?)\b|\bgovernment\b|\bfully.funded scholarships?\b/i;
const meant = ({ item, fits }, pupil) => pupil || !fits || fits.why.some((k) => ['field', 'yours', 'near'].includes(k)) || EVERY.test(item.title);
/** Three rides to start with: the least work, the best paid from another line, and something that just came in. */
const WOMEN = /\b(women|woman|girls?|female|females)\b/i;
export function picks(results, fresh, pupil = false, today = new Date(), her = false) {
  const news = fresh.find((x) => meant(x, pupil) && (her || !WOMEN.test(x.item.title)));
  // A paper takes days to get, so a ride that leaves this week with papers still missing goes behind those that can be caught.
  const late = (r) => r.verdict !== 'on' && r.missing.length > 0 && when(r) - today < 7 * 864e5;
  const wait = (r) => (r.notOpenYet ? 1 : late(r) ? 2 : 0);
  const line = [...results].sort((a, b) => wait(a) - wait(b) || cost(a) - cost(b) || yours(b) - yours(a) || (when(a) === when(b) ? 0 : when(a) - when(b)));
  const easy = line[0];
  const paid = line.filter((r) => r !== easy && money(r.programme) === 'full');
  const covered = paid.find((r) => r.programme.kind !== easy.programme.kind) ?? paid[0];
  return [easy && { why: 'easy', result: easy }, covered && { why: 'paid', result: covered }, news && { why: 'new', ...news }].filter(Boolean);
}

const WHAT = { internship: 'internship', research: 'undergraduate research internship', masters: "master's scholarship", fellowship: 'fellowship for students', volunteer: 'volunteer', bachelor: "bachelor's scholarship for international students", exchange: 'exchange programme for students', course: 'free online course', contest: 'competition for students' };
/** Ready-made searches on sites a robot may not read. They get the subject, never the student. */
export function elsewhere({ card, filters }) {
  const major = card?.major && card.major !== 'other' ? MAJORS.get(card.major).en : '';
  const kind = WHAT[filters.kinds[0]] ? filters.kinds[0] : 'internship';
  const q = encodeURIComponent([major, WHAT[kind]].filter(Boolean).join(' '));
  return [
    { id: 'linkedin', name: 'LinkedIn', url: `https://www.linkedin.com/jobs/search/?keywords=${q}` },
    { id: 'google', name: 'Google', url: `https://www.google.com/search?q=${q}%20fully%20funded%202027` },
    { id: 'euraxess', name: 'EURAXESS', url: 'https://euraxess.ec.europa.eu/jobs/search' },
    { id: 'unv', name: 'UN Volunteers', url: 'https://app.unv.org/' },
    { id: 'solidarity', name: 'European Solidarity Corps', url: 'https://youth.europa.eu/solidarity/young-people/volunteering_en' },
    { id: 'wuzzuf', name: 'Wuzzuf', url: `https://wuzzuf.net/search/jobs/?q=${q}` },
  ];
}
