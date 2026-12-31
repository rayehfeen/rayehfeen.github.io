// Where someone stands decides which lines leave from there. A pupil is never walked past thirty master's degrees, and a student is never sent back to school.
export const KINDS = ['bachelor', 'internship', 'research', 'exchange', 'course', 'contest', 'fellowship', 'volunteer', 'masters'];
export const LINES = {
  school: ['bachelor', 'exchange', 'contest', 'course', 'volunteer'],
  uni: ['internship', 'research', 'exchange', 'course', 'contest', 'fellowship', 'volunteer', 'masters'],
  done: ['masters', 'internship', 'fellowship', 'course', 'contest', 'volunteer'],
};
export const STANDS = Object.keys(LINES);
const STAND = { school: 'school', bachelor: 'uni', graduate: 'done', master: 'done', mastered: 'done', phd: 'done' };

/** The level a stage starts with, before anyone says more. */
export const FIRST = { school: 'school', uni: 'bachelor', done: 'graduate' };

/** @returns 'school' | 'uni' | 'done', or null while the card does not say */
export const standOf = (card) => STAND[card?.level] ?? null;
export const linesFor = (card) => LINES[standOf(card)] ?? KINDS;

/** A ride belongs on someone's station when its line does, or when its own page names their stage. */
export const onRoute = (programme, card) => linesFor(card).includes(programme.kind) || (programme.rules ?? []).some((r) => r.kind === 'level' && r.in.includes(card.level));
