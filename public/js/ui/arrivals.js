// What the robot brought today. Nobody here checked it, and the screen says so before anything else.
import { html } from './dom.js';
import { title, icon, comma, say } from './bits.js';
import { num, shortDate } from './words.js';
import { countryName } from '../core/countries.js';
import { arrivals, asks, asksFor, elsewhere } from '../core/steer.js';

export const STEP = 6;
export const ARR = Object.freeze({ kind: '', all: false, text: '', shown: STEP });
const KIND_ORDER = ['bachelor', 'internship', 'research', 'scholarship', 'exchange', 'course', 'contest', 'masters', 'volunteer'];
const DAY = 86400e3;
const daysAgo = (iso, today) => Math.max(0, Math.floor((today - Date.parse(iso)) / DAY));

export const board = (c, over = {}) => arrivals(c.fresh?.items ?? [], { card: c.card, filters: c.filters, today: c.today, ...c.arr, ...over, ...(!c.card && { all: true }) });
export const outside = (url, words, cls, key) => html`<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer" data-key="${key}">${words}</a>`;
export function placeOfAd(c, x) {
  // Most ads already write their country; add it only when they do not.
  const name = x.country && countryName(x.country, c.lang);
  return x.place ? (name && !x.place.includes(countryName(x.country, 'en')) ? comma(c, [x.place, name]) : x.place) : name ?? '';
}

function row(c, { item: x, fits }) {
  const s = c.t.arr;
  const lang = x.lang ?? asksFor(x.title).langs[0];
  const at = x.at ?? x.country;
  const where = at ? countryName(at, c.lang) : '';
  const saved = Boolean(c.links?.[x.id]);
  return html`<li class="arr k-${x.kind}"><div class="arr-k"><b>${s.kinds[x.kind]}</b><span>${s.ago(daysAgo(x.posted ?? x.seen, c.today))}</span></div>
    <div class="arr-m"><h2 dir="auto">${x.title}</h2><p class="org" dir="auto">${[x.org, placeOfAd(c, x)].filter(Boolean).join(' · ')}</p>
    ${fits?.why.length > 0 && html`<ul class="whys">${fits.why.map((k) => html`<li class="w-${k}">${s.why[k]}</li>`)}</ul>`}
    ${lang && html`<p class="care">${s.tongue[lang]}</p>`}${x.only && !fits?.why.includes('yours') && html`<p class="care">${s.only}</p>`}${(fits?.care ?? asks(x)).map((k) => html`<p class="care">${s.care[k](['grad', 'last', 'fee', 'ages'].includes(k) ? x[k] : where)}</p>`)}${fits?.visa && html`<p class="care">${s.visa}</p>`}
    ${x.says && html`<p class="said">${s.says} <q lang="${x.lang ?? 'en'}" dir="ltr">${x.says}</q></p>`}</div>
    <div class="arr-b">${x.closes && html`<span class="plate ${Date.parse(x.closes) - c.today < 7 * DAY ? 'hurry' : ''}">${shortDate(x.closes, c.lang)}<small>${s.last}</small></span>`}${outside(x.official ?? x.url, x.official ? s.official : s.open, 'btn go', `arr-${x.id}`)}<button class="act" data-do="link" data-id="${x.id}" data-key="link-${x.id}" aria-pressed="${String(saved)}">${icon('save', 20)}<span>${saved ? c.t.station.saved : c.t.station.save}</span></button>${x.official && outside(x.url, s.via, 'via', `via-${x.id}`)}</div></li>`;
}

/** The part that changes while someone types. */
export function arrivalList(c) {
  const s = c.t.arr;
  if (!c.fresh) return html`<p class="arr-none">${s.fail}</p>`;
  const list = board(c);
  const now = list.slice(0, c.arr.shown);
  const more = Math.min(STEP, list.length - now.length);
  return html`${list.length ? html`<ol class="arrlist">${now.map((x) => row(c, x))}</ol>` : html`<p class="arr-none">${c.arr.all || c.arr.text || c.arr.kind ? s.noneFound : s.none}</p>`}
    ${more > 0 && html`<div class="arr-more"><button class="btn line" data-do="arr-more" data-key="arr-more">${s.more(more)}</button><span>${s.shown(now.length, list.length)}</span></div>`}`;
}

export function arrivalsPage(c) {
  const s = c.t.arr;
  const f = c.fresh;
  const good = f && f.sources.filter((x) => x.ok).length;
  const old = f && daysAgo(f.updated, c.today) > 3;
  const kinds = KIND_ORDER.map((k) => [k, board(c, { kind: k, shown: undefined }).length]).filter(([k, x]) => x || c.arr.kind === k);
  const scope = (all, name) => html`<button data-do="arr-scope" data-value="${all ? 'all' : ''}" data-key="scope-${all}" aria-pressed="${String(c.arr.all === all)}">${name} <b>${num(board(c, { all }).length, c.lang)}</b></button>`;
  return html`${title(c, s.title, f ? s.note(good) : '', 'arrhead')}<div class="wide arrfloor">
    <p class="uncheck">${icon('ask', 26)}<span>${s.unchecked}${old && html` <b>${s.old(shortDate(f.updated, c.lang))}</b>`}</span></p>
    ${f && html`<div class="arrbar">${c.card && html`<div class="scope" role="group" aria-label="${s.title}">${scope(false, s.forYou)}${scope(true, s.all)}</div>`}
      <label class="seek2"><span class="sr">${s.find}</span><input type="search" id="find-ad" data-key="find-ad" autocomplete="off" placeholder="${s.find}" value="${c.arr.text}">${icon('find')}<kbd class="slash" aria-hidden="true">/</kbd><button type="button" class="unsay" data-do="unsay" data-for="find-ad" aria-label="${c.t.unsay}">${icon('x')}</button></label>
      <div class="picks"><button class="pick" data-do="arr-kind" data-value="" data-key="ak-any" aria-pressed="${String(!c.arr.kind)}">${s.any}</button>${kinds.map(([k, x]) => html`<button class="pick" data-do="arr-kind" data-value="${k}" data-key="ak-${k}" aria-pressed="${String(c.arr.kind === k)}">${s.kinds[k]} <b>${num(x, c.lang)}</b></button>`)}</div></div>`}
    <div id="arrivals">${arrivalList(c)}</div>
    <section class="further"><h2>${s.further}</h2><p>${s.furtherP}</p><ul>${elsewhere({ card: c.card, filters: c.filters }).map((x) => html`<li>${outside(x.url, html`${x.name}<small>${s.where[x.id]}</small>`, 'way', `way-${x.id}`)}</li>`)}</ul></section>
    ${f && html`<details class="fold" data-key="fold-sources"><summary data-key="sum-sources"><span>${s.sources}</span><b>${num(f.sources.length, c.lang)}</b><small>${s.sourcesP}</small></summary><ul class="srcs">${f.sources.map((x) => html`<li class="${x.ok ? '' : 'rest'}">${x.name}${!x.ok && html` <small>${s.resting}</small>`}</li>`)}</ul></details>`}</div>`;
}

/** Ads the student kept, for the applications screen. */
export function savedAds(c) {
  const all = Object.entries(c.links ?? {});
  if (!all.length) return '';
  return html`<section class="kept"><h2>${c.t.arr.saved}</h2><p>${c.t.arr.savedP}</p><ul>${all.map(([id, x]) => html`<li><div><b dir="auto">${x.title}</b><span dir="auto">${x.org}</span>${x.closes && html`<small>${say(c, `${c.t.arr.last}: ${shortDate(x.closes, c.lang)}`)}</small>`}</div>${outside(x.url, c.t.arr.open, 'btn line', `kept-${id}`)}<button class="textbtn" data-do="link" data-id="${id}" data-key="unlink-${id}">${c.w.remove}</button></li>`)}</ul></section>`;
}
