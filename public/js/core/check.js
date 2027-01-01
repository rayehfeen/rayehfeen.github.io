// The checkpoint. Plain code compares a student card with a programme's stored rules.
// The one law here: something we do not know is never counted as a yes.
//
// A rule ends in one of five states:
//   met    the card satisfies it
//   unmet  the card clearly does not
//   ask    the official page is unclear, or only the student or someone else can say
//   card   the student has not filled this in yet
//   note   a reminder that never holds anyone back
//
// A pupil still at school has no year, major or degree. A page that says nothing about pupils is a question for them, not a yes.

import { isIntern } from './years.js';

const RANK = { on: 0, papers: 1, ask: 2, no: 3 };
/** One copy of these does for every ride. The rest are written or filled in for one place. */
export const SHARED_PAPERS = ['cv', 'transcript', 'enrolment', 'passport', 'id-card', 'english', 'diploma', 'photo', 'school-cert', 'birth', 'sat', 'courses'];

// The same few hundred days are read thousands of times for each screen, so each is worked out once.
const days = new Map();
export const day = (s) => days.get(s) ?? days.set(s, new Date(s.length === 10 ? `${s}T00:00:00Z` : s)).get(s);

/** Any grade as a number out of 4. Exact on a scale of 4, an estimate on the others. */
export function toFour({ value, scale }) {
  if (scale === 4) return value;
  if (scale !== 100) return (value / scale) * 4;
  const points = [[0, 0], [50, 1], [60, 2], [65, 2.4], [75, 3], [85, 3.5], [95, 4], [100, 4]];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (value <= x1) return y0 + ((value - x0) / (x1 - x0)) * (y1 - y0);
  }
  return 4;
}

/** Full years of study finished by a date. A study year is taken to end on 1 June. */
export function yearsDoneBy(card, today, by) {
  const summers = (d) => d.getUTCFullYear() + (d.getUTCMonth() >= 5 ? 1 : 0);
  return card.year - 1 + Math.max(0, summers(by) - summers(today));
}

const moved = (iso, years) => `${Number(iso.slice(0, 4)) + years}${iso.slice(4, 7)}`;
/** The call that will take this student, some years from now: the month it opens, or else the month it closes. */
function callIn(programme, years, by) {
  const opens = programme.calls?.[0][0] ?? programme.opens;
  if (opens) return { at: moved(opens, years), how: 'in' };
  if (programme.deadline) return { at: moved(programme.deadline, years), how: 'before' };
  return { at: String(by.getUTCFullYear() + years), how: 'in' };
}
/** The first time this month comes after today. */
const nextMonth = (today, month) => today.getUTCFullYear() + (today.getUTCMonth() + 1 >= month ? 1 : 0);

const isEmpty = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0);
const atSchool = (card) => card.level === 'school';
const pastFirstDegree = (card) => ['graduate', 'master', 'mastered', 'phd'].includes(card.level);

/** Fits one way of counting the preparatory year and not the other. Their page does not say, so it is theirs to answer. */
const prepDecides = (rule, card) => card.prep === true && (card.year - 1 < rule.min || card.year > (rule.max ?? Infinity));

const RULES = {
  level(rule, card, ctx) {
    if (isEmpty(card.level)) return 'card';
    if (rule.in.includes(card.level)) return 'met';
    if (rule.ask?.includes(card.level)) return 'ask';
    // An intern has finished studying and is not a full graduate yet.
    if (isIntern(card) && (rule.in.includes('graduate') || rule.graduateMonths)) return 'ask';
    if (!['graduate', 'mastered'].includes(card.level) || !rule.graduateMonths) return 'unmet';
    if (isEmpty(card.graduated)) return 'card';
    const [y, month] = card.graduated.split('-').map(Number);
    const inTime = (m) => (ctx.today.getUTCFullYear() - y) * 12 + ctx.today.getUTCMonth() + 1 - m <= rule.graduateMonths;
    // A year alone is an answer only when January and December agree.
    if (inTime(month || 1)) return 'met';
    return inTime(month || 12) ? 'card' : 'unmet';
  },
  /** The class a pupil finishes school with. */
  finish(rule, card, ctx) {
    if (isEmpty(card.level)) return 'card';
    if (isEmpty(card.finish)) return 'card';
    if (rule.max && card.finish > rule.max) return { state: 'unmet', back: callIn(ctx.programme, card.finish - rule.max, ctx.today) };
    return rule.min && card.finish < rule.min ? 'unmet' : 'met';
  },
  year(rule, card, ctx) {
    if (isEmpty(card.level)) return 'card';
    if (atSchool(card)) return 'unmet';
    if (pastFirstDegree(card)) return rule.max ? 'unmet' : 'met';
    if (isEmpty(card.year)) return 'card';
    // In Egypt they mean the year written on the student's papers, where the preparatory year stands outside the count.
    const written = card.year - (card.prep === true ? 1 : 0);
    const year = ctx.programme.country === 'EG' && written ? written : card.year;
    if (rule.max && written > rule.max) return 'unmet';
    if (year >= rule.min) return (year === card.year && prepDecides(rule, card)) ? 'ask' : 'met';
    const short = rule.min - year;
    const dated = ctx.programme.deadline || ctx.programme.opens || ctx.programme.calls;
    return { state: 'unmet', back: dated ? callIn(ctx.programme, short) : { at: `${nextMonth(ctx.today, 9) + short - 1}-09`, how: 'in' } };
  },
  yearsDone(rule, card, ctx) {
    if (isEmpty(card.level)) return 'card';
    if (atSchool(card)) return 'unmet';
    if (pastFirstDegree(card)) return 'met';
    if (isEmpty(card.year)) return 'card';
    const by = rule.by ? day(rule.by) : ctx.today;
    const done = yearsDoneBy(card, ctx.today, by);
    if (done >= rule.min) return 'met';
    const short = rule.min - done;
    return { state: 'unmet', back: rule.by ? callIn(ctx.programme, short, by) : { at: `${nextMonth(ctx.today, 6) + short - 1}-06`, how: 'in' } };
  },
  /** A finished degree, or one that will be finished by a date. Studies are taken to end on 1 July. */
  degree(rule, card, ctx) {
    if (isEmpty(card.level)) return 'card';
    const has = rule.need === 'master' ? ['mastered', 'phd'] : ['graduate', 'master', 'mastered', 'phd'];
    if (has.includes(card.level)) return 'met';
    if (rule.ask?.includes(card.level)) return 'ask';
    if (card.level !== rule.need) return 'unmet';
    if (isIntern(card)) return 'ask';
    if (isEmpty(card.finish)) return 'card';
    const by = rule.by ? day(rule.by) : ctx.today;
    if (day(`${card.finish}-07-01`) <= by) return 'met';
    if (!rule.by) return { state: 'unmet', back: { at: `${card.finish}-07`, how: 'in' } };
    // The same limit some years later: the first one that comes after they finish.
    return { state: 'unmet', back: callIn(ctx.programme, card.finish - by.getUTCFullYear() + (by.getUTCMonth() >= 6 ? 0 : 1), by) };
  },
  work(rule, card) {
    if (isEmpty(card.workYears)) return 'card';
    return card.workYears >= rule.min ? 'met' : 'unmet';
  },
  major(rule, card) {
    if (atSchool(card)) return 'note';
    if (isEmpty(card.major)) return 'card';
    if (card.major === 'other') return rule.other === 'yes' ? 'met' : 'ask';
    if (rule.yes?.includes(card.major)) return 'met';
    if (rule.no?.includes(card.major)) return 'unmet';
    if (rule.ask?.includes(card.major)) return 'ask';
    return { yes: 'met', no: 'unmet' }[rule.other] ?? 'ask';
  },
  gpa(rule, card) {
    if (isEmpty(card.gpa) || isEmpty(card.gpa.value)) return 'card';
    if (card.gpa.scale === rule.scale) return card.gpa.value >= rule.min ? 'met' : 'unmet';
    const enough = toFour(card.gpa) >= toFour({ value: rule.min, scale: rule.scale });
    return { state: enough ? 'met' : 'ask', approx: true };
  },
  age(rule, card) {
    if (isEmpty(card.age)) return 'card';
    if (rule.ask?.includes(card.age)) return 'ask';
    return card.age >= (rule.min ?? 0) && card.age <= (rule.max ?? Infinity) ? 'met' : 'unmet';
  },
  country(rule, card) {
    // A nationality or a home in the list is enough; two answers are needed before saying no.
    const either = (r, c) => { const given = [c.nationality, c.study].filter((x) => !isEmpty(x)); return given.some((x) => r.in.includes(x)) ? 'met' : given.length < 2 ? 'card' : 'unmet'; };
    if (rule.of === 'either') return either(rule, card);
    const places = { nationality: ['nationality'], study: ['study'], both: ['nationality', 'study'] }[rule.of];
    if (places.some((p) => isEmpty(card[p]))) return 'card';
    const fits = (c) => (rule.in ? rule.in.includes(c) : true) && !rule.out?.includes(c);
    return places.every((p) => fits(card[p])) ? 'met' : 'unmet';
  },
  language(rule, card) {
    if (isEmpty(card.languages)) return 'card';
    return rule.anyOf.some((l) => card.languages.includes(l)) ? 'met' : 'unmet';
  },
  confirm(rule, card, ctx) {
    const answer = ctx.mine.confirmed?.[rule.id];
    if (answer != null) return answer ? 'met' : 'unmet';
    if (!rule.still) return 'ask';
    // Still enrolled on a certain day: surely yes for whoever finishes in a later year. Anyone else may be going on to a master's.
    if (isEmpty(card.level) || (['bachelor', 'master'].includes(card.level) && isEmpty(card.finish))) return 'card';
    return card.finish > Number(rule.still.slice(0, 4)) ? { state: 'met', known: true } : 'ask';
  },
  note: () => 'note',
};

function checkRule(rule, card, ctx) {
  const out = RULES[rule.kind] ? RULES[rule.kind](rule, card, ctx) : 'ask';
  return { rule, ...(typeof out === 'string' ? { state: out } : out) };
}

/** The name a paper is remembered by: letters are numbered, the rest are not. */
export const paperKey = (paper) => (paper.id === 'letter' ? `letter${paper.n}` : paper.id);
export const isShared = (paper) => SHARED_PAPERS.includes(paper.id);

function checkPaper(paper, card, mine) {
  const key = paperKey(paper);
  const marked = mine.papers?.[key];
  const onCard = paper.id === 'letter'
    ? (card.papers?.letters ?? 0) >= paper.n
    : isShared(paper) && Boolean(card.papers?.[paper.id]);
  const have = marked ?? onCard;
  let state = have ? 'have' : 'missing';
  if (!have && paper.when === 'accepted') state = 'later';
  else if (!have && paper.optional) state = 'optional';
  return { ...paper, key, state };
}

/** Kinds of rule that settle whether a pupil may come. */
const SETTLES = ['level', 'finish', 'year', 'yearsDone', 'degree', 'age'];
const PUPILS = {
  kind: 'level', id: 'pupils', in: ['school'], quote: null, ours: true,
  text: { ar: 'بياخدوا طلبة ثانوي؟', en: 'Do they take high school students?' },
  why: { ar: 'صفحتهم مش كاتبة لو بياخدوا طلبة ثانوي', en: "Their page doesn't say if high school students can join" },
};
/** Said when a page never lists its documents. A student who has seen the list and has them all can say so. "No" only keeps the question open. */
const UNLISTED = {
  kind: 'confirm', id: 'their-papers', quote: null, ours: true,
  text: { ar: 'شفت الورق اللي طالبينه، وكله معاك', en: "You've seen the documents they ask for, and you have them all" },
  why: { ar: 'صفحتهم مش كاتبة الورق المطلوب', en: "Their page doesn't list the documents you need" },
};
/** The class a pupil finishes with is nobody else's business. */
const forThem = (rule, card) => rule.kind !== 'finish' || isEmpty(card.level) || atSchool(card);

/** University starts after school ends. A call that closes from October on is for the next autumn. */
function intakeOf(programme, today) {
  const on = programme.deadline ? day(programme.deadline) : programme.opens && day(programme.opens) > today ? day(programme.opens) : today;
  return on.getUTCFullYear() + (on.getUTCMonth() >= 9 ? 1 : 0);
}
const schoolOver = (programme, today) => ({ kind: 'finish', id: 'school-over', max: intakeOf(programme, today), quote: null, ours: true });

function judgeTrack(programme, track, card, mine, ctx) {
  const rules = [...(programme.rules ?? []), ...(track?.rules ?? [])].filter((r) => forThem(r, card)).map((r) => checkRule(r, card, ctx));
  if (atSchool(card) && !rules.some((r) => SETTLES.includes(r.rule.kind))) rules.push({ rule: PUPILS, state: 'ask' });
  if (programme.kind === 'bachelor' && atSchool(card) && !isEmpty(card.finish) && !rules.some((r) => r.rule.kind === 'finish')) {
    const over = checkRule(schoolOver(programme, ctx.today), card, ctx);
    if (over.state === 'unmet') rules.push(over);
  }
  // A track for certain students stays a question until we know whether this is one of them.
  for (const rule of unsaid(track, card)) if (!rules.some((r) => r.state === 'card' && r.rule.kind === rule.kind && r.rule.of === rule.of)) rules.push({ rule, state: 'card' });
  const papers = (track?.papers ?? programme.papers ?? []).map((p) => checkPaper(p, card, mine));
  const missing = papers.filter((p) => p.state === 'missing');
  if (!papers.length && !programme.paperless) rules.push({ rule: UNLISTED, state: mine.confirmed?.[UNLISTED.id] ? 'met' : 'ask' });
  const has = (...states) => rules.some((r) => states.includes(r.state));
  let verdict = 'on';
  if (has('unmet')) verdict = 'no';
  else if (has('ask', 'card')) verdict = 'ask';
  else if (missing.length) verdict = 'papers';
  return { verdict, track: track?.id ?? null, rules, papers, missing, ...sessionsOf(programme, track, card) };
}

/** What a track asks about that the card does not say, written as rules so the student can fill them in. */
const unsaid = (track, card) => ['only', 'except'].flatMap((side) => Object.keys(track?.[side] ?? {}))
  .filter((field, i, all) => isEmpty(card[field]) && all.indexOf(field) === i)
  .map((field) => (['nationality', 'study'].includes(field) ? { kind: 'country', of: field, id: `track-${field}`, quote: null } : { kind: field, id: `track-${field}`, in: [], quote: null }));

/** Some tracks are only for certain students, for example medical students or a list of countries. */
function openTracks(programme, card) {
  if (!programme.tracks?.length) return [null];
  const matches = (list) => Object.entries(list ?? {}).filter(([field]) => !isEmpty(card[field])).map(([field, values]) => values.includes(card[field]));
  const open = programme.tracks.filter((t) => matches(t.only).every(Boolean) && !matches(t.except).some(Boolean));
  return open.length ? open : programme.tracks;
}

function sessionsOf(programme, track, card) {
  const source = track?.start ? track : programme;
  const sessions = source.sessions ?? (source.start ? [{ start: source.start, end: source.end }] : []);
  const fits = (s) => (!card.freeFrom || s.start >= card.freeFrom) && (!card.freeTo || s.end <= card.freeTo);
  return { sessions, clash: sessions.length > 0 && !sessions.some(fits) };
}

const lastMinute = (to) => `${to}T23:59:00+02:00`;
/**
 * A programme with several dated rounds, seen from one day: the round that is running, else the next one, else the last one there was.
 * One whose page only gives rough dates has words for them (`window`) and stays as it is. With `exact` the words are only for a round that has no last day yet.
 */
export function thisRound(programme, today) {
  const { calls, window: words, round, exact } = programme;
  if (!calls || round || (words && !exact)) return programme;
  const [opens, to] = calls.find(([, end]) => !end || today <= day(lastMinute(end))) ?? calls.at(-1);
  return to ? { ...programme, calls: undefined, window: undefined, opens, deadline: lastMinute(to), noHour: true } : programme;
}

/** Is the opening day only our guess from their words? With `day`, their own sentence names it. */
export const roughly = (p) => Boolean(p.window && !p.window.day);

const MONTH = 30 * 86400e3;
/**
 * Where today falls among a programme's calls. A call with no known closing day is a question after its first month.
 * `round` is for pages that give no day at all: 'undated' is a question every day, and 'shut' is a round their own page calls closed.
 */
function callOn(programme, today) {
  const { calls, deadline, opens, round } = programme;
  if (round) return { gone: round === 'shut', notOpenYet: false, unsure: round === 'undated', opens: null };
  if (!calls) {
    const early = Boolean(opens) && today < day(opens);
    return { gone: Boolean(deadline) && today > day(deadline), notOpenYet: early, unsure: false, opens: early ? opens : null };
  }
  const now = calls.find(([, to]) => !to || today < new Date(day(to).getTime() + 86400e3));
  if (!now) return { gone: true, notOpenYet: false, unsure: false, opens: null };
  const early = today < day(now[0]);
  return { gone: false, notOpenYet: early, unsure: !early && !now[1] && today - day(now[0]) > MONTH, opens: early ? now[0] : null };
}

/**
 * @param entry     one entry of data/programmes.json
 * @param card      the student card, or null when it is not filled in yet
 * @param mine      what this student marked on this programme: { papers, confirmed }
 */
export function judge(entry, card, mine, today = new Date()) {
  const programme = thisRound(entry, today);
  const base = { programme, ...callOn(programme, today) };
  if (!card) return { ...base, verdict: null, track: null, rules: [], papers: [], missing: [], sessions: [], clash: false };
  const ctx = { today, mine: mine ?? {}, programme };
  const best = openTracks(programme, card)
    .map((t) => judgeTrack(programme, t, card, ctx.mine, ctx))
    .reduce((a, b) => (RANK[b.verdict] < RANK[a.verdict] ? b : a));
  return { ...base, ...best };
}

export function sortStation(results) {
  const when = (r) => (r.programme.deadline ? day(r.programme.deadline).getTime() : Infinity);
  const rank = (r) => RANK[r.verdict] ?? 0;
  return [...results].sort((a, b) => rank(a) - rank(b) || (when(a) === when(b) ? 0 : when(a) - when(b)));
}
