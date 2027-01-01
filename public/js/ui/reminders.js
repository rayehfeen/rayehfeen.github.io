// Reminders on the phone itself. Browsers do not promise them, so the calendar file stays the main one.
import { dueReminders, safeDay } from '../core/plan.js';
import { stageOf } from '../core/mine.js';
import { thisRound } from '../core/check.js';
import { manyDays } from './words.js';
import { phone } from './device.js';

const BOX = 'station-reminders';

export const notifyState = () => (phone() ? phone().notifyState() : 'Notification' in window && 'serviceWorker' in navigator ? Notification.permission : 'none');

export const waiting = (state, programmes, today = new Date()) => programmes.filter((p) => state.mine[p.id]?.saved).map((p) => thisRound(p, today)).filter((p) => p.deadline && stageOf(state.mine[p.id]) === 'papers').map((p) => ({ id: p.id, at: p.deadline, title: p.city[state.lang], lang: state.lang }));

export async function askToNotify() {
  if (phone()) return new Promise((done) => { globalThis.stationAnswer = done; phone().askToNotify(); });
  const answer = await Notification.requestPermission();
  if (answer === 'granted') {
    try { await (await navigator.serviceWorker.ready).periodicSync?.register('deadlines', { minInterval: 12 * 3600e3 }); } catch { /* only installed apps on some phones may do this */ }
  }
  return answer;
}

async function alreadySent() {
  try { return (await (await (await caches.open(BOX)).match('list'))?.json())?.sent ?? []; } catch { return []; }
}
export const forget = async () => { if (phone()) { phone().remind('[]'); return; } try { await caches.delete(BOX); } catch { /* nothing kept */ } };

/** The background part cannot read the page's storage, so it gets a small list: city and date, nothing else. */
export async function shareWithWorker(state, programmes) {
  if (!programmes) return;
  const items = waiting(state, programmes).map((i) => ({ ...i, words: Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((d) => [d, manyDays(d, i.lang)])) }));
  if (phone()) { phone().remind(JSON.stringify(items.map(({ id, at, title, words }) => ({ id, time: Date.parse(at), day: Date.parse(safeDay(at)) / 864e5, title, words })))); return; }
  if (!('caches' in window)) return;
  try {
    await (await caches.open(BOX)).put('list', new Response(JSON.stringify({ items, sent: [...new Set([...state.reminded, ...await alreadySent()])] })));
  } catch { /* private windows have no such box */ }
}

/** @returns the reminders shown now */
export async function showDue(state, programmes) {
  if (phone() || notifyState() !== 'granted') return [];
  const due = dueReminders(waiting(state, programmes), [...state.reminded, ...await alreadySent()]);
  const worker = await navigator.serviceWorker.ready;
  for (const d of due) await worker.showNotification(d.title, { body: manyDays(d.left, d.lang), tag: d.key, lang: d.lang, dir: d.lang === 'ar' ? 'rtl' : 'ltr', icon: '../icons/icon-192.png', data: { id: d.id } });
  return due.map((d) => d.key);
}
