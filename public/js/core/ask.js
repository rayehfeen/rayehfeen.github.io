// The questions asked before anything is suggested. Used by the website's first page and by the app.
import { KINDS, REGIONS, EMPTY_FILTERS, applyFilters, possible, sortBy } from './browse.js';
import { LINES, FIRST, standOf, linesFor, onRoute } from './lines.js';
import { cleanSaved } from './mine.js';
import { follow } from './years.js';

export const STEPS = ['goal', 'major', 'level', 'home', 'grade', 'languages', 'place', 'money'];
export const REQUIRED = ['goal', 'level', 'major'];
/** A pupil has no major yet, so nobody asks for one. */
export const stepsFor = (draft) => (standOf(draft.card) === 'school' ? STEPS.filter((s) => s !== 'major') : STEPS);

const DONE = {
  goal: (d) => d.goals.length > 0 && Boolean(standOf(d.card)),
  level: ({ card }) => Boolean({ school: card.finish, bachelor: card.year }[card.level] ?? (['school', 'bachelor'].includes(card.level) ? null : card.level)),
  major: (d) => Boolean(d.card.major),
  home: (d) => Boolean(d.card.nationality || d.card.study),
  grade: (d) => Boolean(d.card.gpa),
  languages: (d) => (d.card.languages ?? []).length > 0,
  place: (d) => d.anywhere || d.regions.length > 0,
  money: (d) => Boolean(d.money),
};
/** What a question needs before a CV may answer it without the student seeing it. */
const WHOLE = {
  level: ({ level, year, finish, graduated }) => ({ school: finish, bachelor: year && finish, master: finish, graduate: graduated, mastered: graduated, phd: true })[level],
  home: ({ nationality, study }) => nationality && study,
};

export const isAnswered = (step, draft) => DONE[step](draft);
export const canPass = (step, draft) => !REQUIRED.includes(step) || isAnswered(step, draft);

const settledByCv = (step, d) => d.fromCv.includes(step) && isAnswered(step, d) && (WHOLE[step] ? Boolean(WHOLE[step](d.card)) : true);
export const nextStep = (draft, from) => { const steps = stepsFor(draft); return steps.slice(steps.indexOf(from) + 1).find((s) => !settledByCv(s, draft)) ?? null; };
export const prevStep = (draft, from) => { const steps = stepsFor(draft); return steps[steps.indexOf(from) - 1] ?? null; };

const BLANK = { goals: [], card: {}, regions: [], anywhere: false, money: null, fromCv: [], step: 'goal', studySet: false };

/** The first tap: at school, at university, or finished. What was picked from the lines stays when the new stage has it too. */
export function pickStand(draft, stand) {
  const all = draft.goals.length > 0 && linesFor(draft.card).every((k) => draft.goals.includes(k));
  const was = standOf(draft.card);
  const { finish: ends, ...rest } = draft.card;
  // The year someone finishes school is not the year they finish university.
  const card = { ...rest, ...(ends && (was === stand || ![was, stand].includes('school')) && { finish: ends }), level: was === stand ? draft.card.level : FIRST[stand] };
  return { ...draft, card, goals: LINES[stand].filter((k) => all || draft.goals.includes(k)) };
}

/** A short mark of the card and choices some answers were copied from, to notice when those have changed since. */
function markOf({ card, filters }) {
  const f = { ...EMPTY_FILTERS, ...filters };
  const said = JSON.stringify([card, f.kinds, f.regions, f.wish]);
  let h = 7;
  for (let i = 0; i < said.length; i++) h = Math.imul(h ^ said.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}

/** Where the questions start: empty for someone new, the saved answers for someone coming back. */
export function draftFrom({ card, filters }) {
  if (!card) return structuredClone(BLANK);
  const f = { ...EMPTY_FILTERS, ...filters };
  return { ...structuredClone(BLANK), of: markOf({ card, filters }), studySet: Boolean(card.study), card: structuredClone(card), goals: f.kinds.length ? [...f.kinds] : [...linesFor(card)], regions: [...f.regions], anywhere: !f.regions.length, money: f.wish };
}

/** Answers half done in an earlier visit. @returns null when there is nothing usable */
export function cleanDraft(d) {
  if (d === null || typeof d !== 'object' || Array.isArray(d)) return null;
  const pick = (v, ok) => (Array.isArray(v) ? ok.filter((x) => v.includes(x)) : []);
  const card = cleanSaved({ card: d.card ?? {} }, [])?.card ?? {};
  // The questions used to start without a stage. Whoever left one of those half way starts from the first question, answers kept.
  const steps = standOf(card) ? stepsFor({ card }) : ['goal'];
  return {
    goals: pick(d.goals, KINDS), card, regions: pick(d.regions, REGIONS), anywhere: d.anywhere === true,
    money: ['full', 'some', 'any'].includes(d.money) ? d.money : null, fromCv: pick(d.fromCv, STEPS), step: steps.includes(d.step) ? d.step : 'goal',
    studySet: d.studySet === true, ...(typeof d.of === 'string' && { of: d.of }),
  };
}

/** Where to go on. Answers left half way are dropped once the card or the choices they were copied from have changed. */
export function resume(state) {
  const d = cleanDraft(state.draft);
  return d && (!state.card || d.of === markOf(state)) ? d : draftFrom(state);
}

/** Most students study at home, so the country follows the nationality until the student picks one. */
export function pickNationality(draft, code) {
  const { nationality, study, ...card } = draft.card;
  const place = draft.studySet ? study : code;
  return { ...draft, card: follow(draft.card, { ...card, ...(code && { nationality: code }), ...(place && { study: place }) }) };
}

const STEP_OF = { major: 'major', level: 'level', year: 'level', prep: 'level', finish: 'level', graduated: 'level', gpa: 'grade', nationality: 'home', study: 'home', languages: 'languages' };
/** @param read what the CV said; the student's own answers stay as they are */
export function fillFromCv(draft, read) {
  const { papers, about, ...fields } = read;
  const isEmpty = (v) => v == null || (Array.isArray(v) && !v.length);
  const added = Object.fromEntries(Object.entries(fields).filter(([k]) => isEmpty(draft.card[k])));
  const card = { ...draft.card, ...added, papers: { ...draft.card.papers, ...papers } };
  return { ...draft, studySet: draft.studySet || Boolean(added.study), card: added.year ? follow(fields, card) : follow(draft.card, card), fromCv: [...new Set([...draft.fromCv, ...Object.keys(added).map((k) => STEP_OF[k]).filter(Boolean)])] };
}

const KEEPS = { school: ['finish'], bachelor: ['year', 'prep', 'finish'], master: ['finish'], graduate: ['graduated'], mastered: ['graduated'], phd: [] };
const cardOf = ({ card }) => {
  const out = { ...card, languages: card.languages ?? [], papers: { ...card.papers, letters: card.papers?.letters ?? 0 } };
  for (const k of ['year', 'prep', 'finish', 'graduated']) if (!(KEEPS[card.level] ?? []).includes(k)) delete out[k];
  if (standOf(card) === 'school') delete out.major;
  return out;
};
const filtersOf = (d) => ({ ...EMPTY_FILTERS, kinds: linesFor(d.card).every((k) => d.goals.includes(k)) ? [] : [...d.goals], regions: d.anywhere ? [] : [...d.regions], wish: d.money ?? 'any' });
export const finish = (draft) => ({ card: cardOf(draft), filters: filtersOf(draft) });

/** Screens about the student themselves. There is nothing to put on them before the questions. */
const THEIRS = ['card', 'map', 'with'];
/** Nobody sees a suggestion before answering. A single programme opened by its link was asked for by name, and someone who skipped asked for all of them. */
export const needsAsking = (screen, { card, skipped }) => !card && screen !== 'check' && (!skipped || THEIRS.includes(screen));

export const stillPossible = (programmes, draft, today) => applyFilters(possible(programmes.filter((p) => onRoute(p, draft.card)), cardOf(draft), today), filtersOf(draft));
/** Real places for the bus signs, once the student has said enough for them to mean something. */
export function signs(programmes, draft, today, many = 4) {
  if (!stepsFor(draft).filter((s) => REQUIRED.includes(s)).every((s) => isAnswered(s, draft))) return [];
  const seen = new Set();
  return sortBy(stillPossible(programmes, draft, today), 'fit').filter((r) => !seen.has(r.programme.city.en) && seen.add(r.programme.city.en)).slice(0, many);
}
