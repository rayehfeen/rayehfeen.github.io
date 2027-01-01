// Everything the student tells us stays in this browser. If storage is blocked, the page still works until it is closed.
import { settle } from '../core/years.js';

const KEY = 'station.v1';
export const EMPTY = { lang: null, her: false, card: null, skipped: false, about: null, mine: {}, links: {}, reminded: [], draft: null, filters: null, sort: 'fit', compare: [], look: null, snow: null, lastVisit: null, since: null, seen: [] };
const KEEP = Object.keys(EMPTY);

export function load() {
  try {
    const kept = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    return { ...kept, card: settle(kept.card) };
  } catch { return { ...EMPTY }; }
}
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, state[k] ?? EMPTY[k]])))); return true; } catch { return false; }
}
export function wipe() {
  try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ }
}
