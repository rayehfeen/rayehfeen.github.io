// The station: what this student can catch, picture first, with the reasons. Filters above, their papers and dates beside.
import { html } from './dom.js';
import { icon, say, text, cityOf, comma, placeName, plate, plateBox, countdown, opening } from './bits.js';
import { num, reason, paperName } from './words.js';
import { callName } from './talk.js';
import { scene } from './scenes.js';
import { skyline, busFront } from './art.js';
import { cardTitle, cardRows } from './views.js';
import { EMPTY_FILTERS, REGIONS, VERDICTS, applyFilters, countsFor, whichToDrop, sortBy, sections, isFiltered, placeOf, regionOf } from '../core/browse.js';
import { linesFor, standsOf } from '../core/lines.js';
import { money, moneyFits } from '../core/money.js';
import { bag } from '../core/bag.js';
import { isNew, stageOf } from '../core/mine.js';
import { nextBox } from './trips.js';
import { board } from './arrivals.js';
import { picks } from '../core/steer.js';
import { nextOut } from '../core/times.js';
import { lineCard, linesNow, alsoOnLine, lineCountries } from './line.js';

const open = (c) => c.visible.filter((r) => !r.gone && r.verdict !== 'no');
/** Everything the choices are counted over: the rides on the station and those that wait on a line. */
const everything = (c) => [...open(c), ...alsoOnLine(c, EMPTY_FILTERS)];

/** The order the rides are in. Nothing can be the closest to someone we know nothing about, so theirs goes by the closing day. */
const orderOf = (c) => (!c.card && c.sort === 'fit' ? 'deadline' : c.sort);

/* ---------- one ride ---------- */
const act = (c, r, name, on, words, cls = '') => html`<button class="act ${cls}" data-do="${name}" data-id="${r.programme.id}" data-key="${name}-${r.programme.id}" aria-pressed="${String(on)}">${icon(name === 'save' ? 'save' : name, 20)}<span>${words[on ? 1 : 0]}</span><span class="sr">${cityOf(c, r)}</span></button>`;
/** Rides this student has already opened, so a long list does not have to be read twice. */
const been = (c, p) => Boolean(c.seen?.includes(p.id));
/** Why this one: what is left for this student, or who it is for when nothing is known about them. */
function whyLine(c, r) {
  const words = c.card ? say(c, reason(r, c.card, c.lang, c.her, true)) : c.t.all.who[standsOf(r.programme).join(' ')];
  return words && html`<p class="why">${words}</p>`;
}
function ride(c, r, lead) {
  const p = r.programme;
  const s = c.t.station;
  const m = c.mine[p.id] ?? {};
  return html`<li class="ride ${r.verdict ?? ''} ${lead ? 'lead' : ''}" data-key="at-${p.id}"><a class="cover" href="#/check/${p.id}" data-key="ride-${p.id}" aria-label="${comma(c, [cityOf(c, r), text(c, p.what)])}">${scene(p.scene)}<span class="kind">${c.t.kinds[p.kind]}</span>${been(c, p) ? html`<span class="fresh been">${c.t.been}</span>` : isNew(p, c.since) && html`<span class="fresh">${s.fresh}</span>`}</a><strong class="led">${cityOf(c, r)}</strong>
    <div class="about"><p class="what">${text(c, p.what)}</p>${whyLine(c, r)}
    ${lead && html`<ul class="perks">${['housing', 'travel', 'living', 'fees'].filter((k) => p.fare[k]).map((k) => html`<li class="who-${p.fare[k].who}">${k === 'fees' ? c.t.check.fees : c.w[k]}<b>${c.t.check.pays[p.fare[k].who]}</b></li>`)}<li>${c.w.length}<b>${text(c, p.length)}</b></li></ul>`}
    <div class="facts"><span class="pay ${money(p)}">${s.level[money(p)]}</span>${plateBox(c, r)}</div></div>
    ${act(c, r, 'save', Boolean(m.saved), [s.save, s.saved], 'keep')}</li>`;
}
function small(c, r, back) {
  const p = r.programme;
  return html`<li class="small"><a href="#/check/${p.id}" data-key="small-${p.id}">${scene(p.scene)}<span><b>${cityOf(c, r)}${been(c, p) && html` <i class="been">${c.t.been}</i>`}</b><span class="k">${text(c, p.what).toLowerCase().includes(c.t.kinds[p.kind].toLowerCase()) ? text(c, p.what) : comma(c, [c.t.kinds[p.kind], text(c, p.what)])}</span><span class="why">${say(c, r.gone ? comma(c, [c.w.gone, plate(c, r).big]) : reason(r, c.card, c.lang, c.her))}</span></span></a>${back && html`<button class="textbtn" data-do="unhide" data-id="${p.id}" data-key="unhide-${p.id}">${c.t.station.unhide}</button>`}</li>`;
}

/* ---------- searching ---------- */
const pick = (c, field, value, name, x, on) => html`<button class="pick" data-do="filter" data-field="${field}" data-value="${value}" data-key="f-${field}-${value}" aria-pressed="${String(on)}" ${x || on ? '' : html`data-none`}>${name} <b>${num(x, c.lang)}</b></button>`;
function finder(c) {
  const s = c.t.station;
  const f = c.filters;
  const base = everything(c);
  const regions = countsFor(base, f, 'regions');
  const places = countsFor(base, f, 'countries');
  const pays = countsFor(base, f, 'money');
  const all = [...new Set([...c.results.map((r) => placeOf(r.programme)), ...lineCountries(countsFor(base, EMPTY_FILTERS, 'countries'), f.countries)])].map((k) => [k, placeName(c, k)]).sort((a, b) => (places.get(b[0]) ?? 0) - (places.get(a[0]) ?? 0) || a[1].localeCompare(b[1], c.lang));
  const short = (names, any) => (names.length === 0 ? any : names.length === 1 ? names[0] : s.two(names[0], names.length - 1));
  const chosen = {
    places: short([...f.regions.map((r) => c.t.regions[r]), ...f.countries.map((k) => placeName(c, k))], s.any.places), money: f.money === 'any' ? s.any.money : s.wish[f.money], order: s.sorts[orderOf(c)],
  };
  const by = countsFor(base, f, 'verdicts');
  const seg = (key, panel) => html`<details class="seg" name="finder" data-key="seg-${key}"><summary data-key="sum-${key}"><small>${s.seg[key]}</small><strong>${chosen[key]}</strong></summary><div class="panel panel-${key}">${panel}</div></details>`;
  return html`<div class="finder" role="search">
    ${seg('places', html`<p>${s.regionsT}</p><div class="picks">${REGIONS.map((k) => pick(c, 'regions', k, c.t.regions[k], regions.get(k) ?? 0, f.regions.includes(k)))}</div><p>${s.countriesT}</p><div class="picks">${all.map(([k, name]) => pick(c, 'countries', k, name, places.get(k) ?? 0, f.countries.includes(k)))}</div>`)}
    ${seg('money', html`<div class="picks">${['full', 'some', 'any'].map((k) => pick(c, 'money', k, s.wish[k], pays.get(k) ?? 0, f.money === k))}</div>`)}
    ${seg('order', html`<label class="sort"><span>${s.sort}</span><select data-do="sort" data-key="sort">${Object.entries(s.sorts).filter(([k]) => c.card || k !== 'fit').map(([k, name]) => html`<option value="${k}" ${orderOf(c) === k ? html`selected` : ''}>${name}</option>`)}</select></label>
      ${c.card && html`<label class="sort"><span>${s.only}</span><select data-do="verdict" data-key="verdict"><option value="">${s.onlyAll}</option>${VERDICTS.map((v) => html`<option value="${v}" ${f.verdicts.includes(v) ? html`selected` : ''}>${s.heads[v][0]} (${num(by.get(v) ?? 0, c.lang)})</option>`)}</select></label>`}`)}
    <label class="seg seek"><small>${s.seg.text}</small><input type="search" id="find" data-key="find" autocomplete="off" placeholder="${s.find}" value="${f.text}">${icon('find')}<kbd class="slash" aria-hidden="true">/</kbd><button type="button" class="unsay" data-do="unsay" data-for="find" aria-label="${c.t.unsay}">${icon('x')}</button></label></div>`;
}

function chosenRow(c, shown, base) {
  const s = c.t.station;
  const f = c.filters;
  const chip = (field, value, name) => html`<button class="chosen" data-do="filter" data-field="${field}" data-value="${value}" data-key="x-${field}-${value}" aria-label="${s.off(name)}">${name}${icon('x', 16)}</button>`;
  const fresh = base.filter((r) => isNew(r.programme, c.since)).length;
  return html`<div class="tally"><p role="status"><strong>${s.shown(shown, base.length)}</strong>${fresh > 0 && html` <span class="fresh-n">${s.since(fresh)}</span>`}</p>
    ${isFiltered(f) && html`<div class="chosens">${f.kinds.map((k) => chip('kinds', k, c.t.kinds[k]))}${f.regions.map((k) => chip('regions', k, c.t.regions[k]))}${f.countries.map((k) => chip('countries', k, placeName(c, k)))}${f.money !== 'any' && chip('money', 'any', s.wish[f.money])}${f.verdicts.map((v) => chip('verdicts', v, s.heads[v][0]))}${f.text && chip('text', '', f.text)}<button class="textbtn" data-do="clear" data-key="clear">${s.clear}</button></div>`}</div>`;
}

/** Cards laid out when the station opens. Everything else is a row, one press away. */
export const SHOWN = 6;
const FEW = 3;
/** This many rides or fewer, and the station says which choice is hiding the rest. */
const SCARCE = 3;
/** How much of each part is laid out: a row of cards, then three plain rows of the next part, then closed drawers. */
function shares(parts, few) {
  let left = few ? FEW : SHOWN;
  let rowed = false;
  return parts.map((p) => {
    const cards = Math.min(p.results.length, left);
    left -= cards;
    const plain = !cards && !rowed ? FEW : 0;
    rowed ||= plain > 0;
    return { cards, plain };
  });
}

/** The lines that leave from where this student stands, each a door with the number of rides behind it. */
export function doors(c, base) {
  const by = countsFor(base, c.filters, 'kinds');
  const lines = linesFor(c.card);
  return html`<div class="doors" data-n="${lines.length}" role="group" aria-label="${c.t.station.seg.kinds}">${lines.map((k) => html`<button class="door k-${k}" data-do="filter" data-field="kinds" data-value="${k}" data-key="f-kinds-${k}" aria-pressed="${String(c.filters.kinds.includes(k))}" ${by.get(k) ? '' : html`data-none`}>${c.t.kinds[k]} <b>${num(by.get(k) ?? 0, c.lang)}</b></button>`)}</div>`;
}
/** Three rides to start with, so nobody has to read the whole station. */
function pickRow(c, list) {
  const s = c.t.picks;
  const inside = {
    ride: ({ result: r }) => html`<strong>${cityOf(c, r)}</strong><span>${text(c, r.programme.what)}</span><small>${say(c, reason(r, c.card, c.lang, c.her))}</small>`,
    ad: ({ item }) => html`<strong class="ad" dir="auto">${item.title}</strong><span dir="auto">${item.org}</span>`,
  };
  return html`<section class="pickbox"><h2>${s.title}</h2><ul>${list.map((x) => html`<li><a class="pickcard p-${x.why}" href="${x.result ? `#/check/${x.result.programme.id}` : '#/arrivals'}" data-key="pick-${x.why}"><b>${s[x.why][0]}<i>${s[x.why][1]}</i></b><div>${(x.result ? inside.ride : inside.ad)(x)}</div></a></li>`)}</ul></section>`;
}
/** A closed drawer holds nothing until it is opened: a phone need not carry two hundred rows nobody asked for. Without a list of opened ones, everything is laid out. */
const isShut = (c, key) => Boolean(c.opened) && !c.opened.has(key);
/** One that was open when the student left for a ride is open when they come back. */
const wasOpen = (c, key) => (c.opened?.has(key) ? html`open` : '');
const rows = (c, list, back) => html`<ul class="smalls">${list.map((r) => small(c, r, back))}</ul>`;
function bay(c, part, head, { cards, plain }, lead) {
  const rest = part.results.slice(cards + plain);
  return html`<section class="bay" data-part="${part.key}"><div class="bay-h"><h2>${head[0]}</h2><p>${head[1]}</p></div>${cards ? html`<ul class="rides">${part.results.slice(0, cards).map((r, j) => ride(c, r, (lead && j === 0 && cards !== 3) || cards === 1))}</ul>` : html`<div class="plain">${rows(c, part.results.slice(0, plain))}</div>`}${rest.length > 0 && html`<details class="more" data-key="more-${part.key}" ${wasOpen(c, `more-${part.key}`)}><summary data-key="summ-${part.key}">${c.t.picks.more(rest.length)}</summary>${!isShut(c, `more-${part.key}`) && rows(c, rest)}</details>`}</section>`;
}
const fold = (c, part, head) => html`<details class="fold f-${part.key}" data-part="${part.key}" data-key="fold-${part.key}" ${wasOpen(c, `fold-${part.key}`)}><summary data-key="sumf-${part.key}"><span>${head[0]}</span><b>${num(part.results.length, c.lang)}</b><small>${head[1]}</small></summary>${!isShut(c, `fold-${part.key}`) && rows(c, part.results, part.key === 'hidden')}</details>`;

/** The rides in the order they are laid out. Who pays comes first when the student said so, and what pays less gets a part of its own after it. */
function laidOut(c, list) {
  const how = orderOf(c);
  if (how !== 'fit') return list.length ? [{ key: how, results: sortBy(list, how) }] : [];
  const { wish = 'any' } = c.filters;
  const fits = (r) => moneyFits(money(r.programme), wish);
  const first = list.filter(fits);
  if (first.length === list.length || !first.length) return sections(sortBy(list, 'fit', c.today));
  const after = sortBy(list.filter((r) => !fits(r)), 'fit', c.today);
  const parts = sections(sortBy(first, 'fit', c.today)).filter((p) => p.key !== 'later');
  const partly = after.filter((r) => !r.notOpenYet);
  const later = sortBy(list.filter((r) => r.notOpenYet), 'fit', c.today);
  return [...parts, ...(partly.length ? [{ key: 'partly', results: partly }] : []), ...(later.length ? [{ key: 'later', results: later }] : [])];
}
/** The ride after this one, in the order and with the choices the student left on the station. */
export function rideAfter(c, id) {
  const list = applyFilters(open(c), c.filters);
  const order = laidOut(c, list).flatMap((p) => p.results);
  const at = order.findIndex((r) => r.programme.id === id);
  return at < 0 ? null : order[at + 1] ?? null;
}
/** The part that changes while someone types in the search box. */
export function stationResults(c) {
  const s = c.t.station;
  const base = everything(c);
  const now = applyFilters(open(c), c.filters);
  const lines = linesNow(c);
  const total = applyFilters(base, c.filters).length;
  const { wish = 'any' } = c.filters;
  const paid = now.filter((r) => moneyFits(money(r.programme), wish));
  const top = c.card && c.sort === 'fit' && !c.filters.text && !c.filters.verdicts.length ? picks(paid.length ? paid : now, board(c, { kind: '', text: '', all: false }), c.card.level === 'school', c.today, c.her) : [];
  const start = top.length > 1 ? pickRow(c, top) : '';
  // What is already on a ticket at the top is not laid out again right under it.
  const onTop = new Set(start ? top.map((x) => x.result?.programme.id) : []);
  const left = now.filter((r) => !onTop.has(r.programme.id));
  // Grouped by what is missing, or one line when the student asked for an order.
  const every = laidOut(c, orderOf(c) === 'fit' ? left : now);
  const open6 = every.filter((p) => p.key !== 'later');
  // Nothing open yet: what opens next is then the best there is to show.
  const parts = open6.length ? open6 : every;
  const waits = open6.length ? every.filter((p) => p.key === 'later') : [];
  const heads = { ...s.heads, partly: s.heads.partly[wish], deadline: c.card ? [s.sorts.deadline, ''] : c.t.all.head, money: [s.sorts.money, ''] };
  const rest = applyFilters(c.visible.filter((r) => r.gone || r.verdict === 'no'), { ...c.filters, verdicts: [] });
  const folds = [...sections(sortBy(rest, c.sort)), ...(c.hidden.length ? [{ key: 'hidden', results: c.hidden }] : [])];
  const drop = total <= SCARCE && whichToDrop(base, c.filters);
  // Rides that wait for the year this pupil finishes school: an empty list would say there is nothing for them.
  const early = !total && c.card?.level === 'school' ? rest.filter((r) => { const no = r.rules.filter((x) => x.state === 'unmet'); return !r.gone && no.length > 0 && no.every((x) => x.rule.kind === 'finish' && x.back); }).length : 0;
  const wished = wish !== 'any' && c.filters.money === 'any' && total > 0 && applyFilters(base, c.filters).filter((r) => moneyFits(money(r.programme), wish)).length;
  const shown = shares(parts, Boolean(start));
  const wholeLine = c.filters.kinds.length === 1 && c.filters.kinds[0] === 'masters';
  return html`${start}${lines.map((l) => lineCard(c, l, !wholeLine))}${chosenRow(c, total, base)}${wished !== false && html`<p class="wished">${s.wished[wish](wished)}</p>`}${total > 0 && drop?.count >= total + SCARCE && html`<p class="nudge"><span>${s.few(s.dropNames[drop.field], drop.count)}</span><button class="btn line" data-do="drop" data-field="${drop.field}" data-key="drop">${s.dropIt(s.dropNames[drop.field])}</button></p>`}
    ${early > 0 && html`<div class="empty">${busFront({ sign: num(c.card.finish, c.lang), lang: c.lang, paint: 2 })}<div><p>${s.early(early, c.card.finish)}</p><p>${c.t.ways.mapP}</p><a class="btn" href="#/map" data-key="early">${c.t.ways.map}</a></div></div>`}
    ${!total && !early && html`<div class="empty">${busFront({ sign: c.lang === 'ar' ? 'فاضي' : 'Empty', lang: c.lang, paint: 1 })}<div><p>${drop?.count ? s.none(s.dropNames[drop.field], drop.count) : isFiltered(c.filters) ? s.noneAll : c.w.noneNow}</p>${drop?.count > 0 && html`<button class="btn" data-do="drop" data-field="${drop.field}" data-key="drop">${s.dropIt(s.dropNames[drop.field])}</button>`}</div></div>`}
    ${parts.map((part, i) => (shown[i].cards || shown[i].plain ? bay(c, part, heads[part.key], shown[i], i === 0 && !start) : fold(c, part, heads[part.key])))}
    ${[...waits, ...folds].map((part) => fold(c, part, s.heads[part.key]))}
    <a class="leftway" href="#/checked" data-key="leftway">${c.t.checked.way}</a>`;
}

/* ---------- beside it ---------- */
export function bagRow(c, line) {
  const had = line.needs.length === 0;
  return html`<li><button class="tick" data-do="tick" data-paper="${line.key}" data-key="tick-${line.key}" aria-pressed="${String(had)}"><i aria-hidden="true"></i><span><b>${paperName(line.paper, c.lang)}</b><small>${c.t.station.bagFor(line.needs.length + line.done.length)}</small></span></button></li>`;
}
export const bestPaper = (c, lines) => { const best = lines.find((l) => l.opens.length); return best && html`<p class="best">${c.t.station.bagBest(paperName(best.paper, c.lang), best.opens.length)}</p>`; };

function rail(c) {
  const s = c.t.station;
  const saved = c.visible.filter((r) => c.mine[r.programme.id]?.saved && stageOf(c.mine[r.programme.id]) === 'papers' && !r.gone);
  const lines = c.card ? bag(saved.length ? saved : open(c)).filter((l) => l.shared) : [];
  return html`<aside class="rail">
    ${c.card && html`<section class="idcard"><div class="id-top"><h2>${cardTitle(c)}</h2></div><dl>${cardRows(c).slice(0, 4).map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl><a class="btn line" href="#/start" data-key="change">${s.change}</a></section>`}
    ${c.card && saved.length > 0 && nextBox(c, saved)}
    ${lines.length > 0 && html`<section class="bagbox"><h2>${s.bag}</h2>${bestPaper(c, lines)}<p class="hint">${s.bagHint}</p><ul class="ticks">${lines.slice(0, 3).map((l) => bagRow(c, l))}</ul>${saved.length > 0 && html`<a href="#/trips" data-key="open-bag">${s.bagOpen}</a>`}</section>`}
    <nav class="ways" aria-label="${c.t.ways.map}">${[...(c.card ? [['map', 'map', c.t.ways.map, c.t.ways.mapP], ['with', 'with', c.t.ways.friend, c.t.ways.friendP]] : []), ...(c.signIn && !c.cafeOpen ? [['cafe', 'cafeway', c.t.ways.cafe, c.t.ways.cafeP]] : [])].map(([to, key, name, p]) => html`<a class="wayto" href="#/${to}" data-key="${key}"><b>${name}</b><span>${p}</span></a>`)}</nav>
  </aside>`;
}

export function compareBar(c) {
  const s = c.t.station;
  if (!c.compare.length) return '';
  const chosen = c.compare.map((id) => c.results.find((r) => r.programme.id === id)).filter(Boolean);
  return html`<div class="comparebar"><div class="wide"><ul>${chosen.map((r) => html`<li><button class="chosen" data-do="compare" data-id="${r.programme.id}" data-key="cb-${r.programme.id}" aria-label="${s.off(cityOf(c, r))}">${cityOf(c, r)}${icon('x', 16)}</button></li>`)}</ul><p>${s.bar(chosen.length)}</p>${chosen.length > 1 && html`<a class="btn sign" href="#/compare" data-key="go-compare">${s.barGo}</a>`}</div></div>`;
}

/** The lit strip on the station's road: the next one out, and the way to the whole board. */
function outStrip(c, r) {
  if (!r) return '';
  const s = c.t.times;
  const p = r.programme;
  return html`<div class="outroad"><div class="wide outway"><a class="outall" href="#/times" data-key="outall">${s.all}</a><a class="outnext" href="#/check/${p.id}" data-key="outnext"><span>${r.notOpenYet ? s.first : s.next}</span><strong>${cityOf(c, r)}</strong><span class="out-t">${r.notOpenYet ? opening(c, r) : countdown(c, p, s.in)}</span></a></div></div>`;
}

export function station(c) {
  const wish = { ...c.filters, text: '' };
  const chosen = applyFilters(open(c), wish);
  const onLine = alsoOnLine(c, wish);
  const line = onLine.length;
  const base = chosen.length || line || isFiltered(c.filters) ? chosen : open(c);
  const x = (v) => base.filter((r) => r.verdict === v).length;
  const sums = [x('on') && c.w.ready(x('on')), x('papers') && c.w.needPapers(x('papers')), x('ask') && c.w.toAsk(x('ask')), line && c.t.line.also(line)].filter(Boolean);
  const next = nextOut([...base, ...onLine], c.today);
  const first = next ?? sortBy(base.filter((r) => r.programme.deadline), 'deadline')[0];
  return html`<header class="yard ${next ? 'lit' : ''}"><div class="city">${skyline()}</div><div class="wide"><div class="yard-t"><h1>${c.card ? c.t.station.hello(callName(c.card.level === 'school' ? 'school' : c.card.major, c.lang, c.her)) : c.t.all.title}</h1><p>${!c.card && base.length ? c.t.all.open(everything(c).length) : sums.length ? `${sums.join(c.lang === 'ar' ? '، و' : ', ')}.` : isFiltered(c.filters) ? c.t.station.noneAll : c.w.noneNow}</p></div>${first && html`<a class="yard-bus" href="#/check/${first.programme.id}" data-key="yard-bus" aria-label="${comma(c, [cityOf(c, first), plate(c, first).big])}">${busFront({ sign: cityOf(c, first), plate: plate(c, first).big, lang: c.lang, paint: 0 })}</a>`}</div><div class="road"></div></header>${outStrip(c, next)}
    <div class="wide finderline">${doors(c, everything(c))}${finder(c)}</div>
    <div class="wide floor"><div class="results">${!c.card && html`<section class="askfirst"><div><h2>${c.t.all.ask}</h2><p>${c.t.all.askP}</p></div><a class="btn sign" href="#/start" data-key="ask-first">${c.t.all.go}</a></section>`}<div id="results">${stationResults(c)}</div></div>${rail(c)}</div>${compareBar(c)}`;
}
