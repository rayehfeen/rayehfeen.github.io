// What the student marks and types. Every change returns a new state and leaves the old one alone.
import { MAJORS } from './majors.js';
import { paperKey, isShared, SHARED_PAPERS } from './check.js';
import { stageOf } from './plan.js';
import { withYear, settle } from './years.js';

export { stageOf };

const at = (s, id) => ({ papers: {}, confirmed: {}, ...s.mine[id] });
const withMine = (s, id, entry) => ({ ...s, mine: { ...s.mine, [id]: entry } });

const ON_CARD = { school: ['transcript', 'enrolment', 'school-cert', 'birth', 'passport', 'english', 'sat', 'cv', 'photo'], other: ['cv', 'transcript', 'enrolment', 'diploma', 'passport', 'english', 'photo'] };
/** The documents to offer on this card, and any it already has from a ride that asked for something else. */
export function cardPapers({ level, papers } = {}) {
  const usual = ON_CARD[level] ?? ON_CARD.other;
  return [...usual, ...SHARED_PAPERS.filter((id) => papers?.[id] && !usual.includes(id))];
}

export function togglePaper(state, programmeId, paper, had) {
  if (isShared(paper)) return { ...state, card: { ...state.card, papers: { ...state.card.papers, [paper.id]: !had } } };
  const entry = at(state, programmeId);
  return withMine(state, programmeId, { ...entry, papers: { ...entry.papers, [paperKey(paper)]: !had } });
}

/** The same paper for every programme: it goes on the card, and any single programme marked differently follows. */
export function tickPaper(state, paper, had) {
  const key = paperKey(paper);
  const now = paper.id === 'letter' ? { letters: had ? Math.min(state.card.papers?.letters ?? 0, paper.n - 1) : Math.max(state.card.papers?.letters ?? 0, paper.n) } : { [paper.id]: !had };
  const mine = Object.fromEntries(Object.entries(state.mine).map(([id, m]) => {
    const { [key]: dropped, ...papers } = m.papers ?? {};
    return [id, { ...m, papers }];
  }));
  return { ...state, card: { ...state.card, papers: { ...state.card.papers, ...now } }, mine };
}

/** Remembers the last day this was opened. What came after it stays marked as new for the whole of today. */
export const visit = (state, today) => (state.lastVisit === today ? state : { ...state, since: state.lastVisit ?? null, lastVisit: today });

export function answerConfirm(state, programmeId, ruleId, answer) {
  const entry = at(state, programmeId);
  const confirmed = { ...entry.confirmed };
  if (confirmed[ruleId] === answer) delete confirmed[ruleId]; else confirmed[ruleId] = answer;
  return withMine(state, programmeId, { ...entry, confirmed });
}

export const mark = (state, programmeId, changes) => withMine(state, programmeId, { ...at(state, programmeId), ...changes });

export const STAGES = ['papers', 'sent', 'interview', 'accepted', 'rejected'];
export const setStage = (state, id, stage) => (STAGES.includes(stage) ? mark(state, id, { saved: true, stage, applied: stage !== 'papers' }) : state);

export function setNote(state, id, text) {
  const { note, ...entry } = at(state, id);
  return withMine(state, id, text ? { ...entry, note: String(text).slice(0, 500) } : entry);
}

export const hide = (state, id, hidden) => ({ ...mark(state, id, { hidden }), compare: hidden ? (state.compare ?? []).filter((x) => x !== id) : state.compare ?? [] });

/** Takes back one hide and nothing else: whatever was saved or written after it stays. */
export function undoHide(state, before, id) {
  const back = hide(state, id, false);
  return (before.compare ?? []).includes(id) && !(back.compare ?? []).includes(id) ? toggleCompare(back, id) : back;
}

/** Up to three side by side. A fourth leaves everything as it was. */
export function toggleCompare(state, id) {
  const now = state.compare ?? [];
  if (now.includes(id)) return { ...state, compare: now.filter((x) => x !== id) };
  return now.length < 3 ? { ...state, compare: [...now, id] } : state;
}

export const isNew = (programme, lastVisit) => Boolean(lastVisit) && programme.added > lastVisit;

export const readNumber = (s) => Number(String(s).trim().replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g, '.').replace(/[%٪]$/, ''));

const isYear = (v) => Number.isInteger(v) && v >= 2020 && v <= 2045;
const isWork = (v) => typeof v === 'number' && v >= 0 && v <= 40;

/** @returns {{card, errors}} errors name the questions to look at again */
export function cardFrom(f) {
  const card = { languages: f.languages ?? [], papers: { ...Object.fromEntries((f.papers ?? []).map((p) => [p, true])), letters: Number(f.letters) || 0 } };
  const errors = [];
  for (const k of ['major', 'level', 'nationality', 'study', 'freeFrom', 'freeTo']) if (f[k]) card[k] = f[k];
  if (f.level === 'bachelor' && (f.year || f.noprep)) Object.assign(card, withYear({ ...card, ...(f.noprep && { prep: false }) }, f.year));
  if (['graduate', 'mastered'].includes(f.level) && f.graduated) {
    const [y, m = f.graduatedMonth] = f.graduated.split('-');
    card.graduated = m ? `${y}-${m}` : y;
  }
  if (['school', 'bachelor', 'master'].includes(f.level) && isYear(Number(f.finish))) card.finish = Number(f.finish);
  if (String(f.workYears ?? '').trim() && isWork(Number(f.workYears))) card.workYears = Number(f.workYears);
  if (String(f.gpa ?? '').trim()) {
    const gpa = { value: readNumber(f.gpa), scale: Number(f.scale) };
    if (gpa.value > 0 && gpa.value <= gpa.scale) card.gpa = gpa; else errors.push('gpa');
  }
  if (String(f.age ?? '').trim()) {
    const age = readNumber(f.age);
    if (Number.isInteger(age) && age >= 14 && age <= 90) card.age = age; else errors.push('age');
  }
  if (card.freeFrom && card.freeTo && card.freeFrom > card.freeTo) errors.push('free');
  return { card, errors };
}

const LANGS = ['ar', 'en', 'fr', 'de', 'es', 'it', 'tr'];
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const flags = (o, ok = () => true) => Object.fromEntries(Object.entries(isObject(o) ? o : {}).filter(([k, v]) => typeof v === 'boolean' && ok(k)));

/** A copy brought back from a picture is somebody's file: keep only the fields and values we know. */
export function cleanSaved(data, programmeIds) {
  if (!isObject(data) || !isObject(data.card)) return null;
  const from = data.card;
  const card = {};
  const keep = (k, ok) => { if (ok(from[k])) card[k] = from[k]; };
  keep('major', (v) => MAJORS.has(v));
  keep('level', (v) => ['school', 'bachelor', 'graduate', 'master', 'mastered', 'phd'].includes(v));
  keep('year', (v) => Number.isInteger(v) && v >= 1 && v <= 7);
  keep('prep', (v) => typeof v === 'boolean');
  keep('finish', isYear);
  keep('workYears', isWork);
  keep('graduated', (v) => /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(v ?? ''));
  if ([4, 5, 100].includes(from.gpa?.scale) && typeof from.gpa.value === 'number' && from.gpa.value > 0 && from.gpa.value <= from.gpa.scale) card.gpa = { value: from.gpa.value, scale: from.gpa.scale };
  for (const k of ['nationality', 'study']) keep(k, (v) => /^[A-Z]{2}$/.test(v ?? ''));
  keep('age', (v) => Number.isInteger(v) && v >= 14 && v <= 90);
  for (const k of ['freeFrom', 'freeTo']) keep(k, (v) => /^\d{4}-\d{2}-\d{2}$/.test(v ?? ''));
  card.languages = Array.isArray(from.languages) ? LANGS.filter((l) => from.languages.includes(l)) : [];
  card.papers = { ...flags(from.papers, (k) => SHARED_PAPERS.includes(k)), letters: Math.min(3, Math.max(0, Math.trunc(Number(from.papers?.letters)) || 0)) };
  const mine = {};
  for (const id of programmeIds) {
    const m = isObject(data.mine) ? data.mine[id] : null;
    if (isObject(m)) mine[id] = { ...flags({ saved: m.saved, applied: m.applied, hidden: m.hidden }), ...(STAGES.includes(m.stage) && { stage: m.stage }), ...(typeof m.note === 'string' && m.note && { note: m.note.slice(0, 500) }), papers: flags(m.papers), confirmed: flags(m.confirmed) };
  }
  if (card.level === 'school') delete card.major;
  return { card: settle(card), mine };
}

/**
 * What goes into the saved picture: only what says something, and small enough for its code.
 * When it is too much, notes go first, then what was ticked on each ride, then rides from the end.
 * @returns {{data, whole}} whole is false when something was left out
 */
export function copyOf(state, size, limit = 2900) {
  const slim = (m, notes, ticks) => ({
    ...(m.saved && { saved: true }), ...(m.applied && { applied: true }), ...(m.hidden && { hidden: true }), ...(m.stage && m.stage !== 'papers' && { stage: m.stage }), ...(notes && m.note && { note: m.note }),
    ...(ticks && Object.keys(m.papers ?? {}).length && { papers: m.papers }), ...(ticks && Object.keys(m.confirmed ?? {}).length && { confirmed: m.confirmed }),
  });
  const build = (notes, ticks) => ({ card: state.card, mine: Object.fromEntries(Object.entries(state.mine).map(([id, m]) => [id, slim(m, notes, ticks)]).filter(([, m]) => Object.keys(m).length)) });
  for (const [notes, ticks] of [[true, true], [false, true], [false, false]]) {
    const data = build(notes, ticks);
    if (size(data) <= limit) return { data, whole: notes && ticks };
  }
  // The ones being applied to come before the ones that were only hidden.
  const rides = Object.entries(build(false, false).mine).sort(([, a], [, b]) => Boolean(b.saved) - Boolean(a.saved));
  while (rides.length && size({ card: state.card, mine: Object.fromEntries(rides) }) > limit) rides.pop();
  return { data: { card: state.card, mine: Object.fromEntries(rides) }, whole: false };
}
