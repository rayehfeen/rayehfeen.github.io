// What to do next, and when to speak up about a deadline.
const DAY = 86400e3;

/** Where an application stands. Ones marked before stages existed only knew "applied". */
export const stageOf = (entry) => entry?.stage ?? (entry?.applied ? 'sent' : 'papers');

const MARKS = [1, 3, 7, 14];

/** Days between today's date and the date shown, the way people count: tomorrow is one, whatever the hour. */
export const daysLeft = (at, today = new Date()) => Math.round((Date.parse(safeDay(at)) - Date.parse(dayHere(today))) / DAY);

// Other people are slow: a letter comes first, then papers that take thought, then the ones an office prints.
export const slowness = (paper) => (['letter', 'referees', 'referees3', 'work-proof'].includes(paper.id) ? 0 : ['statement', 'motivation', 'project', 'proposal', 'essay', 'sample', 'video', 'form', 'admission'].includes(paper.id) ? 1 : 2);

/** The one thing to do now across everything the student saved, or null. */
export function nextStep(results, mine) {
  const time = (r) => (r.programme.deadline ? new Date(r.programme.deadline).getTime() : Infinity);
  const live = results
    .filter((r) => !r.gone && r.verdict !== 'no' && r.verdict && stageOf(mine[r.programme.id]) === 'papers')
    .sort((a, b) => (time(a) === time(b) ? 0 : time(a) - time(b)));
  for (const result of live) {
    const unclear = result.rules.find((r) => r.state === 'ask' || r.state === 'card');
    if (unclear) return { kind: unclear.state, result, rule: unclear.rule };
    const paper = [...result.missing].sort((a, b) => slowness(a) - slowness(b))[0];
    if (paper) return { kind: 'paper', result, paper };
    if (!result.notOpenYet && !result.unsure) return { kind: 'apply', result };
  }
  return null;
}

/** @param items [{ id, at }]  @param sent keys already shown */
export function dueReminders(items, sent, today = new Date()) {
  return items.flatMap((it) => {
    const left = daysLeft(it.at, today);
    if (new Date(it.at) <= today) return [];
    const mark = MARKS.find((m) => left <= m);
    const key = `${it.id}:${mark}`;
    return mark && !sent.includes(key) ? [{ ...it, key, left }] : [];
  });
}

// Making a day writer is slow, so there is one for each time zone.
const writers = new Map();
const writerFor = (timeZone) => writers.get(timeZone) ?? writers.set(timeZone, new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })).get(timeZone);

/** The date on this device, or in another time zone. */
export const dayHere = (now = new Date(), timeZone) => writerFor(timeZone).format(now);

/** The day to show for a deadline: their date or the date here, whichever comes first, so nobody is told a day too late. */
export function safeDay(iso, timeZone) {
  const theirs = iso.slice(0, 10);
  if (iso.length === 10) return theirs;
  const here = writerFor(timeZone).format(new Date(iso));
  return here < theirs ? here : theirs;
}
