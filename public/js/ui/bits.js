// Small pieces every screen shares.
import { html } from './dom.js';
import { toHer } from '../core/her.js';
import { shortDate, leftWords, countWords, num } from './words.js';
import { daysLeft } from '../core/plan.js';
import { timeLeft } from '../core/times.js';
import { placeOf } from '../core/browse.js';
import { countryName } from '../core/countries.js';
import { SETTINGS } from '../settings.js';

const ICONS = {
  snow: 'M12 2v20M3.4 7l17.2 10M20.6 7 3.4 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3M3.2 11l4-1.2L6 5.8M20.8 13l-4 1.2 1.2 4M3.2 13l4 1.2L6 18.2M20.8 11l-4-1.2L18 5.8',
  arrivals: 'M12 3l2.6 5.6 6 .7-4.4 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.4 9.3l6-.7z',   station: 'M3 6h13l5 6v5H3zM3 12h18M7 17v3M17 17v3M10 6v6', trips: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM14 6v12', ask: 'M3 10v4h4l7 5V5L7 10zM17 9a4 4 0 0 1 0 6M19.5 6a8 8 0 0 1 0 12', cafe: 'M5 9h11l-1.300 11H6.300zM16 11h2.500a2.500 2.500 0 0 1 0 5h-3.100M8.500 6c-1.600-1.700 1.400-2 0-4M12.500 6c-1.600-1.700 1.400-2 0-4', card: 'M3 5h18v14H3zM6.5 9h4v5h-4zM13.5 10H18M13.5 14H18',
  save: 'M6 3h12v18l-6-5-6 5z', compare: 'M4 4h6v16H4zM14 4h6v16h-6z', hide: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM5 20 19 4', share: 'M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v8h14v-8', print: 'M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', moon: 'M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10z', find: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21', back: 'M15 4 7 12l8 8', x: 'M5 5l14 14M19 5 5 19', date: 'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5',
};
export const icon = (name, size = 24) => html`<svg class="i i-${name}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${ICONS[name]}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

export const say = (c, s) => (c.lang === 'ar' && c.her ? toHer(s) : s);
export const text = (c, both) => say(c, both[c.lang]);
export const cityOf = (c, r) => r.programme.city[c.lang];
export const comma = (c, list) => list.filter(Boolean).join(c.lang === 'ar' ? '، ' : ', ');
export const placeName = (c, place) => (place === 'world' ? c.t.world : place === 'home' ? c.t.fromHome : place === 'europe' ? c.t.manyEurope : countryName(place, c.lang));
export const placeText = (c, p) => placeName(c, placeOf(p));

/** The date on the plate: when it opens, when it closes, how many days are left when that is few. */
export function plate(c, r) {
  const p = r.programme;
  if (r.gone) return p.deadline ? { big: shortDate(p.deadline, c.lang), small: c.w.gone } : { big: p.window[c.lang], small: c.w.gone, long: true };
  if (r.notOpenYet) return { big: opening(c, r), long: true };
  if (p.window && !p.deadline) return { big: p.window[c.lang], long: true };
  if (!p.deadline) return { big: c.w.stubYear };
  const left = daysLeft(p.deadline, c.today);
  return { big: shortDate(p.deadline, c.lang), small: left <= 30 ? leftWords(p, c.lang, c.today) : '', hurry: left <= 14 };
}

/** What is left, turning with the clock when their page gives an hour. `before` goes in front of a running clock. */
export function countdown(c, p, before) {
  const left = timeLeft(p, c.today);
  return !left ? '' : p.noHour ? leftWords(p, c.lang, c.today) : html`${before} <b data-until="${p.deadline}">${countWords(left, c.lang)}</b>`;
}

/** When a ride opens: the day, or their own words when their page names none. */
export const opening = (c, r) => (r.programme.window ? r.programme.window[c.lang] : c.w.opensOn(shortDate(r.opens, c.lang)));

export function plateBox(c, r) {
  const d = plate(c, r);
  return html`<span class="plate ${d.hurry ? 'hurry' : ''} ${d.long ? 'long' : ''}">${d.big}${d.small && html`<small>${d.small}</small>`}</span>`;
}

export const title = (c, name, note, cls = '') => html`<header class="head ${cls}"><div class="wide"><h1>${name}</h1>${note && html`<p>${note}</p>`}</div></header>`;

export function topBar(c, here) {
  const names = { station: c.w.station, arrivals: c.t.arr.nav, ...(c.signIn && c.cafeOpen && { cafe: c.t.cafe.tab }), trips: c.w.trips, card: c.w.card };
  const night = c.night;
  const saved = Object.values(c.mine).filter((m) => m.saved).length;
  return html`<header class="topbar"><div class="wide"><a class="brand" href="#/station" data-key="brand">${SETTINGS.name[c.lang]}</a>
    <nav class="nav" aria-label="${SETTINGS.name[c.lang]}">${Object.entries(names).map(([k, name]) => html`<a href="#/${k === 'card' && !c.card ? 'start' : k}" data-key="nav-${k}" ${here === k ? html`aria-current="page"` : ''}>${icon(k)}<span>${name}</span>${k === 'trips' && saved > 0 && html`<b class="badge">${num(saved, c.lang)}</b>`}</a>`)}</nav>
    <div class="topbtns">${c.season && html`<button class="square" data-do="snow" data-key="snow" aria-pressed="${String(c.snowing)}" aria-label="${c.t.snow}" title="${c.t.snow}">${icon('snow')}</button>`}<button class="square" data-do="look" data-key="look" aria-pressed="${String(night)}" aria-label="${c.t.station.look}" title="${c.t.station.look}">${icon(night ? 'sun' : 'moon')}</button><button class="lang" data-do="lang" data-key="lang" lang="${c.lang === 'ar' ? 'en' : 'ar'}">${c.w.other}</button></div></div></header>`;
}
