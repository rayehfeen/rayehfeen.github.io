// Going together: a link that says what a friend studies, and the rides that turn neither of you away.
// It holds the major, the stage and the languages. No name, no country, no grade, no age, no papers. A pupil's holds the class they finish with.
import { MAJORS } from './majors.js';
import { judge } from './check.js';
import { canSkipPrep } from './years.js';
import { onRoute } from './lines.js';

const LEVELS = { b: 'bachelor', g: 'graduate', m: 'master', d: 'mastered' };
const LETTER = Object.fromEntries(Object.entries(LEVELS).map(([k, v]) => [v, k]));
const LANGS = ['ar', 'en', 'fr', 'de', 'es', 'it', 'tr'];

/** @returns a short code, or null while the card has no major or stage */
/** b3 is third year at university; p3 is too, for someone whose years began with the preparatory one. */
export function friendCode(card) {
  const spoken = LANGS.filter((l) => card?.languages?.includes(l)).join('-') || '0';
  if (card?.level === 'school') return `school.s${card.finish ? card.finish % 100 : ''}.${spoken}`;
  if (!MAJORS.has(card?.major) || !LETTER[card.level] || (card.level === 'bachelor' && !card.year)) return null;
  const letter = card.level === 'bachelor' && canSkipPrep(card) && card.prep !== false ? 'p' : LETTER[card.level];
  return `${card.major}.${letter}${card.level === 'bachelor' ? card.year : ''}.${spoken}`;
}

/** @returns {{major, level, year?, languages}} or null when the code is not one of ours */
export function readFriend(code) {
  const pupil = typeof code === 'string' && code.length < 60 && code.match(/^school\.s([2-4]\d)?\.(0|[a-z]{2}(?:-[a-z]{2})*)$/);
  if (pupil) return speaks(pupil[2]) && { level: 'school', ...(pupil[1] && { finish: 2000 + Number(pupil[1]) }), languages: speaks(pupil[2]) };
  const m = typeof code === 'string' && code.length < 60 && code.match(/^([a-z-]+)\.(?:([bp])([1-7])|([gmd]))\.(0|[a-z]{2}(?:-[a-z]{2})*)$/);
  if (!m || !MAJORS.has(m[1])) return null;
  const [, major, counted, year, level, spoken] = m;
  const said = speaks(spoken);
  if (!said) return null;
  return { major, level: year ? 'bachelor' : LEVELS[level], ...(year && { year: Number(year) }), ...(year && canSkipPrep({ major }) && { prep: counted === 'p' }), languages: said };
}

/** The languages in a link, in our own order, or null when one of them is not ours. */
function speaks(words) {
  const said = words === '0' ? [] : words.split('-');
  return said.every((l) => LANGS.includes(l)) ? LANGS.filter((l) => said.includes(l)) : null;
}

const RANK = { on: 0, papers: 1, ask: 2 };
/** Rides that turn neither away. What the friend's link does not say stays a question for them, never a yes. */
export function both(programmes, card, friend, today = new Date()) {
  return programmes.filter((p) => !p.of && onRoute(p, card) && onRoute(p, friend)).map((p) => ({ mine: judge(p, card, {}, today), theirs: judge(p, friend, {}, today) }))
    .filter(({ mine, theirs }) => !mine.gone && mine.verdict !== 'no' && theirs.verdict !== 'no')
    .sort((a, b) => Number(a.mine.notOpenYet) - Number(b.mine.notOpenYet) || RANK[a.mine.verdict] - RANK[b.mine.verdict]);
}

/** Where to go once the questions are answered. A newcomer answers them on the very address they were sent, so that one comes first. */
export function afterQuestions(here, before) {
  return [here, before].find((x) => /^#\/(cafe$|(cafe|check|with|line)\/.)/.test(x)) ?? '#/station';
}
