// How each faculty counts its years. `year` on the card is a place in this list, so it always equals the years at university, the preparatory one included.
// Medicine: five years, then two of internship. Dentistry, pharmacy, physiotherapy and vet: five and one. Nursing and health sciences: four and one.
// Engineering, and fine and applied arts: a preparatory year, then first to fourth. A few faculties have none, and the student can say so (prep: false).
const PREP = new Set(['electrical-eng', 'mechanical-eng', 'computer-eng', 'civil-eng', 'architecture', 'chemical-eng', 'biomedical-eng', 'industrial-eng', 'materials-eng', 'arts-design']);
const INTERNSHIP = { medicine: [5, 2], dentistry: [5, 1], pharmacy: [5, 1], physiotherapy: [5, 1], vet: [5, 1], nursing: [4, 1], 'medical-lab': [4, 1] };
/** Majors that sit in more than one kind of faculty. */
const VARIES = new Set(['other', 'public-health']);

const inEgypt = (card) => (card.study ?? card.nationality ?? 'EG') === 'EG';
const upTo = (n) => Array.from({ length: n }, (_, i) => String(i + 1));

/** The years a pupil can finish school in: the class that has just finished, then the three behind it. The year ends in June. */
export function schoolYears(today) {
  const last = today.getUTCFullYear() - (today.getUTCMonth() >= 6 ? 0 : 1);
  return [last, last + 1, last + 2, last + 3];
}

export const canSkipPrep = (card) => inEgypt(card) && PREP.has(card.major);

/** @returns the names of the years in order: 'prep', '1' to '6', 'intern', 'intern1', 'intern2' */
export function yearsOf(card) {
  if (!inEgypt(card)) return card.major === 'medicine' ? [...upTo(6), 'intern'] : upTo(6);
  if (PREP.has(card.major)) return card.prep === false ? upTo(5) : ['prep', ...upTo(4)];
  const [study, after] = INTERNSHIP[card.major] ?? [!card.major || VARIES.has(card.major) ? 5 : 4, 0];
  return [...upTo(study), ...[[], ['intern'], ['intern1', 'intern2']][after]];
}

export const keyOf = (card) => yearsOf(card)[card.year - 1];
export const isIntern = (card) => card.level === 'bachelor' && Boolean(keyOf(card)?.startsWith('intern'));
export const hasInternship = (card) => yearsOf(card).at(-1).startsWith('intern');

/** The card with this year on it, or without a year when the faculty has no such year. */
export function withYear(card, key) {
  const { year, prep, ...rest } = card;
  const names = yearsOf(card);
  const near = { intern: 'intern1', intern1: 'intern', intern2: 'intern' }[key];
  const place = (names.includes(key) ? names.indexOf(key) : names.indexOf(near)) + 1;
  return { ...rest, ...(place > 0 && { year: place }), ...(canSkipPrep(card) && { prep: prep !== false }) };
}

/** After the major or the country changes, "third" is still "third", wherever it now stands. */
export const follow = (before, after) => withYear(after, before.year && keyOf(before));

/** A card saved when everyone was offered first to seventh: an engineer who pressed "third" meant third. */
export function settle(card) {
  if (card?.level !== 'bachelor') return card;
  const { prep, ...rest } = card;
  const known = canSkipPrep(card);
  if (!card.year) return known && prep !== undefined ? card : rest;
  const place = known && prep === undefined ? card.year + 1 : card.year;
  return { ...rest, year: Math.min(place, yearsOf(card).length), ...(known && { prep: prep !== false }) };
}
