// When each ride leaves: how long is left, which one is next, and the whole timetable in order.
import { daysLeft, safeDay } from './plan.js';

const MINUTE = 60e3;
/** Days, hours and minutes to a deadline. A page that names a day and no hour gets days only: the hour in our file is ours, not theirs. */
export function timeLeft({ deadline, noHour }, now = new Date()) {
  const ms = deadline ? new Date(deadline) - now : 0;
  if (!deadline || ms <= 0) return null;
  if (noHour) return { days: daysLeft(deadline, now) };
  const minutes = Math.floor(ms / MINUTE);
  return { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
}

const at = (r) => new Date(r.programme.deadline).getTime();
const byDay = (a, b) => at(a) - at(b);
const running = (r) => !r.gone && !r.notOpenYet && r.verdict !== 'no';
const dated = (results, now) => results.filter((r) => running(r) && timeLeft(r.programme, now));

/** The next one out that this student can catch as things stand, then the next one that still has a question, then the first one to open. */
export function nextOut(results, now = new Date()) {
  const list = dated(results, now).sort(byDay);
  return list.find((r) => r.verdict !== 'ask') ?? list[0] ?? results.filter((r) => r.notOpenYet && r.verdict !== 'no').sort(ORDER.soon)[0] ?? null;
}

export const leavingWithin = (results, days, now = new Date()) => dated(results, now).filter((r) => daysLeft(r.programme.deadline, now) <= days);

const WEEK = 7;
function placeOf(r, now) {
  if (r.gone) return 'left';
  if (r.notOpenYet) return 'soon';
  if (r.programme.deadline) return daysLeft(r.programme.deadline, now) <= WEEK ? 'week' : safeDay(r.programme.deadline).slice(0, 7);
  return r.unsure || r.programme.window ? 'ask' : 'always';
}
const LAST = ['soon', 'always', 'ask', 'left'];
const ORDER = { soon: (a, b) => String(a.opens).localeCompare(String(b.opens)), always: () => 0, ask: () => 0, left: (a, b) => (at(b) || 0) - (at(a) || 0) };

/** Every ride in one place: within a week, then month by month, then what waits, what never closes, what gives no day, and what has left. */
export function timetable(results, now = new Date()) {
  const parts = new Map();
  for (const r of results) { const key = placeOf(r, now); parts.set(key, [...(parts.get(key) ?? []), r]); }
  const months = [...parts.keys()].filter((k) => k !== 'week' && !LAST.includes(k)).sort();
  return ['week', ...months, ...LAST].filter((k) => parts.has(k)).map((key) => ({ key, rows: parts.get(key).sort(ORDER[key] ?? byDay) }));
}
