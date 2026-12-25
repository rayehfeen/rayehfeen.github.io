// Everything the student tells us stays in this browser. If storage is blocked, the page still works until it is closed.
const KEY = 'station.v1';
export const EMPTY = { lang: null, her: false, card: null, about: null, mine: {}, links: {}, reminded: [], draft: null, filters: null, sort: 'fit', compare: [], look: null, snow: null, lastVisit: null, since: null };
const KEEP = Object.keys(EMPTY);

export function load() {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...EMPTY }; }
}
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, state[k] ?? EMPTY[k]])))); return true; } catch { return false; }
}
export function wipe() {
  try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ }
}
