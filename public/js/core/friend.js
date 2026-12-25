// Going together: a link that says what a friend studies, and the rides that turn neither of you away.
// It holds the major, the stage and the languages. No name, no country, no grade, no age, no papers.
import { MAJORS } from './majors.js';
import { judge } from './check.js';

const LEVELS = { b: 'bachelor', g: 'graduate', m: 'master', d: 'mastered' };
const LETTER = Object.fromEntries(Object.entries(LEVELS).map(([k, v]) => [v, k]));
const LANGS = ['ar', 'en', 'fr', 'de', 'es', 'it', 'tr'];

/** @returns a short code, or null while the card has no major or stage */
export function friendCode(card) {
  if (!MAJORS.has(card?.major) || !LETTER[card.level] || (card.level === 'bachelor' && !card.year)) return null;
  return `${card.major}.${LETTER[card.level]}${card.level === 'bachelor' ? card.year : ''}.${LANGS.filter((l) => card.languages?.includes(l)).join('-') || '0'}`;
}

/** @returns {{major, level, year?, languages}} or null when the code is not one of ours */
export function readFriend(code) {
  const m = typeof code === 'string' && code.length < 60 && code.match(/^([a-z-]+)\.(?:b([1-7])|([gmd]))\.(0|[a-z]{2}(?:-[a-z]{2})*)$/);
  if (!m || !MAJORS.has(m[1])) return null;
  const said = m[4] === '0' ? [] : m[4].split('-');
  if (said.some((l) => !LANGS.includes(l))) return null;
  return { major: m[1], level: m[2] ? 'bachelor' : LEVELS[m[3]], ...(m[2] && { year: Number(m[2]) }), languages: LANGS.filter((l) => said.includes(l)) };
}

const RANK = { on: 0, papers: 1, ask: 2 };
/** Rides that turn neither away. What the friend's link does not say stays a question for them, never a yes. */
export function both(programmes, card, friend, today = new Date()) {
  return programmes.filter((p) => !p.of).map((p) => ({ mine: judge(p, card, {}, today), theirs: judge(p, friend, {}, today) }))
    .filter(({ mine, theirs }) => !mine.gone && mine.verdict !== 'no' && theirs.verdict !== 'no')
    .sort((a, b) => Number(a.mine.notOpenYet) - Number(b.mine.notOpenYet) || RANK[a.mine.verdict] - RANK[b.mine.verdict]);
}

/** Where to go once the questions are answered. A newcomer answers them on the very address they were sent, so that one comes first. */
export function afterQuestions(here, before) {
  return [here, before].find((x) => /^#\/(cafe$|(cafe|check|with|line)\/.)/.test(x)) ?? '#/station';
}
