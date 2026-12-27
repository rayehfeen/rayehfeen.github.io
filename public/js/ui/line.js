// A line of many: 200 master's that take one card on the station, and a page of their own with the ones that suit the student on top.
import { html } from './dom.js';
import { title, icon, text, say, comma, plateBox } from './bits.js';
import { num, reason } from './words.js';
import { countryName } from '../core/countries.js';
import { money } from '../core/money.js';
import { lineOf } from '../core/family.js';
import { EMPTY_FILTERS, countsFor } from '../core/browse.js';

export const STOPS = 8;
export const LINE = Object.freeze({ all: false, country: '', text: '', shown: STOPS });
const NAMED = 3;
const SEVERAL = 8;

/** Lines with at least one ride still open to this student, after the choices above the rides. */
export const linesNow = (c, filters = c.filters) => c.lines.map((l) => ({ ...l, ...lineOf(l.rides, filters, c.card) })).filter((l) => l.fit.length);
/** The line's rides that are not already standing on the station by themselves. */
export const alsoOnLine = (c, filters) => linesNow(c, filters).flatMap((l) => l.fit).filter((r) => !c.results.includes(r));
/** Countries worth a button: several of the line's rides pass through them. */
export const lineCountries = (counts, always) => [...counts].filter(([k, x]) => x >= SEVERAL || always.includes(k)).map(([k]) => k);

export function lineCard(c, l, slim) {
  const s = c.t.line;
  if (slim) return l.fit.length ? html`<a class="lineslim" href="#/line/${l.id}" data-key="line-${l.id}"><b>${s.title}</b><span>${l.known ? s.near(l.fit.length, l.rides.length) : s.whole(l.fit.length)}</span></a>` : '';
  const paid = l.fit.filter((r) => r.programme.pay === 'grant' && r.programme.deadline);
  const named = l.known ? (paid.length ? paid : l.fit).slice(0, NAMED) : [];
  return html`<section class="lineway" data-key="line-${l.id}"><div class="lw-t"><h2>${s.title}</h2><p>${s.p}</p></div>
    ${named.length > 0 && html`<p class="lw-next">${s.next}</p><ol class="lw-stops">${named.map((r) => html`<li><a href="#/check/${r.programme.id}" data-key="lw-${r.programme.id}">${plateBox(c, r)}<strong>${text(c, r.programme.what)}</strong></a></li>`)}</ol>`}
    <div class="lw-go"><p>${l.known ? s.near(l.fit.length, l.rides.length) : s.whole(l.fit.length)}</p>${!l.known && !c.card?.major && html`<a class="btn sign" href="#/card/major" data-key="lw-tell">${s.tell}</a>`}<a class="btn sign" href="#/line/${l.id}" data-key="lw-go">${s.go}</a></div></section>`;
}

/* ---------- its own page ---------- */
const lineHere = (c) => c.lines.find((l) => l.id === c.lineId);
// The station's place and money choices still hold here; what kind of ride and its state do not.
const asked = (c) => ({ ...EMPTY_FILTERS, money: c.filters.money, countries: c.line.country ? [c.line.country] : c.filters.countries, text: c.line.text });
function shownOf(c) {
  const l = lineOf(lineHere(c).rides, asked(c), c.card);
  return { ...l, list: c.line.all ? [...l.fit, ...l.rest] : l.fit };
}

function places(c, p) {
  const names = p.countries.slice(0, 4).map((k) => countryName(k, c.lang));
  return names.length ? `${c.t.line.where} ${comma(c, names)}${p.countries.length > names.length ? ` ${c.t.line.others(p.countries.length - names.length)}` : ''}` : '';
}
function stop(c, r, far) {
  const p = r.programme;
  const s = c.t.line;
  const saved = Boolean(c.mine[p.id]?.saved);
  const level = money(p);
  const told = ['on', 'papers', 'no'].includes(r.verdict) || r.rules.some((x) => x.state === 'card');
  return html`<li class="halt ${far ? 'far' : ''}" data-key="stop-${p.id}"><div class="st-when">${plateBox(c, r)}</div>
    <div class="st-m"><h2><a href="#/check/${p.id}" data-key="st-${p.id}">${text(c, p.what)}</a></h2><p class="org" lang="en" dir="ltr">${c.lang === 'ar' ? p.name.en : p.city.en}</p>
    <ul class="whys"><li class="pay ${level}">${level === 'ask' ? s.askPay : c.t.station.level[level]}</li>${far && r.verdict !== 'no' && html`<li class="off">${s.far}</li>`}</ul>${told && html`<p class="care">${say(c, reason(r, c.card, c.lang, c.her))}</p>`}<p class="st-c">${places(c, p)}</p></div>
    <div class="st-b"><a class="btn line" href="#/check/${p.id}" data-key="stb-${p.id}">${s.open}<span class="sr">${text(c, p.what)}</span></a><button class="act" data-do="save" data-id="${p.id}" data-key="save-${p.id}" aria-pressed="${String(saved)}">${icon('save', 20)}<span>${saved ? c.t.station.saved : c.t.station.save}</span><span class="sr">${p.city.en}</span></button></div></li>`;
}

/** The part that changes while someone types. */
export function lineList(c) {
  const s = c.t.line;
  const l = shownOf(c);
  const now = l.list.slice(0, c.line.shown);
  const more = Math.min(STOPS, l.list.length - now.length);
  const far = new Set(c.line.all ? l.rest : []);
  const rest = c.line.all ? 0 : l.rest.length;
  // The student's own major can be on the line and still be a year too soon. That is not the same as nothing being there.
  const early = l.known ? l.rest.filter((r) => r.programme.majors.includes(c.card.major) && r.rules.some((x) => x.rule.kind === 'degree' && x.state === 'unmet')).length : 0;
  return html`${now.length ? html`<ol class="route">${now.map((r) => stop(c, r, far.has(r)))}</ol>` : html`<div class="arr-none"><p>${!rest ? s.none : early ? s.early(early) : s.noneMine}</p>${rest > 0 && html`<button class="btn sign" data-do="line-scope" data-value="all" data-key="line-rest">${s.inRest(rest)}</button>`}</div>`}
    ${more > 0 && html`<div class="arr-more"><button class="btn line" data-do="line-more" data-key="line-more">${c.t.arr.more(more)}</button><span>${c.t.arr.shown(now.length, l.list.length)}</span></div>`}
    ${l.shut.length > 0 && html`<details class="fold" data-key="fold-shut"><summary data-key="sum-shut"><span>${s.shut[0]}</span><b>${num(l.shut.length, c.lang)}</b><small>${s.shut[1]}</small></summary><ul class="srcs">${l.shut.map((r) => html`<li><a href="#/check/${r.programme.id}">${text(c, r.programme.what)}</a></li>`)}</ul></details>`}`;
}

export function linePage(c) {
  const s = c.t.line;
  const here = lineHere(c);
  const l = shownOf(c);
  const counts = countsFor(here.rides.filter((r) => !r.gone && (c.line.all || (l.known ? r.programme.majors.includes(c.card.major) : true))), { ...asked(c), countries: [], text: '' }, 'countries');
  const list = [...counts].filter(([k]) => /^[A-Z]{2}$/.test(k)).map(([k, x]) => [k, countryName(k, c.lang), x]).sort((a, b) => b[2] - a[2] || a[1].localeCompare(b[1], c.lang));
  const kept = [...(c.line.country ? [] : c.filters.countries.map((k) => ['countries', k, /^[A-Z]{2}$/.test(k) ? countryName(k, c.lang) : null])), c.filters.money !== 'any' && ['money', 'any', c.t.station.wish[c.filters.money]]].filter((x) => x && x[2]);
  const scope = (all, name, x) => html`<button data-do="line-scope" data-value="${all ? 'all' : ''}" data-key="ls-${all}" aria-pressed="${String(c.line.all === all)}">${name} <b>${num(x, c.lang)}</b></button>`;
  return html`${title(c, s.title, s.p, 'linehead')}<div class="wide arrfloor">
    <div class="arrbar linebar">${l.known ? html`<div class="scope" role="group" aria-label="${s.title}">${scope(false, s.mine, l.fit.length)}${scope(true, s.all, l.fit.length + l.rest.length)}</div>` : html`<p class="uncheck">${icon('ask', 26)}<span>${s.whole(l.fit.length)} <a href="#/card/major" data-key="line-tell">${s.tell}</a></span></p>`}
      <label class="seek2"><span class="sr">${s.find}</span><input type="search" id="find-line" data-key="find-line" autocomplete="off" placeholder="${s.find}" value="${c.line.text}">${icon('find')}<kbd class="slash" aria-hidden="true">/</kbd><button type="button" class="unsay" data-do="unsay" data-for="find-line" aria-label="${c.t.unsay}">${icon('x')}</button></label>
      <label class="sort"><span>${s.country}</span><select data-do="line-country" data-key="line-country"><option value="">${s.anyCountry}</option>${list.map(([k, name, x]) => html`<option value="${k}" ${c.line.country === k ? html`selected` : ''}>${name} (${num(x, c.lang)})</option>`)}</select></label>
      ${kept.length > 0 && html`<div class="chosens">${kept.map(([field, value, name]) => html`<button class="chosen" data-do="filter" data-field="${field}" data-value="${value}" data-key="x-${field}-${value}" aria-label="${c.t.station.off(name)}">${name}${icon('x', 16)}</button>`)}</div>`}</div>
    <div id="line">${lineList(c)}</div>
    <p class="quiet">${s.ours} ${s.source} <a href="${here.source}" target="_blank" rel="noopener">${s.list}</a>.</p></div>`;
}
