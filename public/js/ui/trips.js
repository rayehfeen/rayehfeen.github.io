// Saved rides: the next step, the road of deadlines, how far each one got, and one bag of papers.
import { html } from './dom.js';
import { title, say, text, cityOf, icon, plateBox, opening } from './bits.js';
import { num, reason, paperName, shortDate, manyDays, leftWords } from './words.js';
import { nextStep, daysLeft } from '../core/plan.js';
import { STAGES, stageOf } from '../core/mine.js';
import { bag } from '../core/bag.js';
import { scene } from './scenes.js';
import { busFront } from './art.js';
import { savedAds } from './arrivals.js';
import { bagRow, bestPaper } from './station.js';

/** The one thing to do now, across everything saved. */
export function nextBox(c, saved) {
  // Without answers there is no next step to name, and "nothing urgent" would be a guess.
  if (!c.card) return html`<a class="next" href="#/start" data-key="next"><span>${c.t.all.go}</span><strong>${c.t.all.askP}</strong></a>`;
  const step = nextStep(saved, c.mine, c.today);
  if (!step) return html`<div class="next"><strong>${c.w.nextNone}</strong></div>`;
  const city = cityOf(c, step.result);
  const { id } = step.result.programme;
  const words = { apply: () => c.w.nextApply(city), ask: () => c.w.nextAsk(city), card: () => c.w.nextCard(city), paper: () => (step.paper.id === 'letter' ? c.w.nextLetter : c.w.nextPaper)(paperName(step.paper, c.lang), city) }[step.kind]();
  const to = { apply: `check/${id}`, ask: `ask/${id}/rule`, card: `check/${id}`, paper: `ask/${id}/${step.paper?.key}` }[step.kind];
  return html`<a class="next" href="#/${to}" data-key="next"><span>${c.w.nextLabel}</span><strong>${words}</strong></a>`;
}

export const stagePicker = (c, id) => html`<label class="stagepick"><span>${c.t.check.stage}</span><select data-do="stage" data-id="${id}" data-key="stage-${id}">${STAGES.map((k) => html`<option value="${k}" ${stageOf(c.mine[id]) === k ? html`selected` : ''}>${c.t.trips.stages[k]}</option>`)}</select></label>`;

function ticket(c, r, stage) {
  const p = r.programme;
  const m = c.mine[p.id];
  const words = stage === 'accepted' ? c.t.trips.hooray(cityOf(c, r)) : stage === 'rejected' ? c.t.trips.sorry : stage === 'papers' ? r.gone ? c.w.gone : reason(r, c.card, c.lang, c.her) : p.what[c.lang];
  return html`<li class="ticket ${stage} ${r.verdict ?? ''}"><a class="t-pic" href="#/check/${p.id}" data-key="t-${p.id}">${scene(p.scene)}<span class="led">${cityOf(c, r)}</span></a><div class="t-in"><p>${say(c, words)}</p>${stage === 'papers' && plateBox(c, r)}${m.note && html`<p class="t-note">${m.note}</p>`}${stagePicker(c, p.id)}
    <div class="t-tools">${p.deadline && stage === 'papers' && !r.gone && html`<button class="textbtn" data-do="calendar" data-id="${p.id}" data-key="cal-${p.id}">${c.w.oneCalendar}</button>`}<button class="textbtn" data-do="remove" data-id="${p.id}" data-key="rm-${p.id}">${c.w.remove}</button></div></div></li>`;
}

function road(c, saved) {
  const stops = saved.filter((r) => stageOf(c.mine[r.programme.id]) === 'papers' && !r.gone && (r.programme.deadline || r.notOpenYet)).map((r) => ({ r, at: r.notOpenYet ? r.opens : r.programme.deadline })).sort((a, b) => new Date(a.at) - new Date(b.at));
  if (!stops.length) return '';
  return html`<section class="roadbox"><h2>${c.t.trips.road}</h2><div class="roadline" tabindex="0" role="region" aria-label="${c.t.trips.road}"><div class="roadbus">${busFront({ sign: c.lang === 'ar' ? 'النهارده' : 'Today', lang: c.lang })}</div><ol>${stops.map(({ r, at }) => { const left = daysLeft(at, c.today); return html`<li class="${left <= 14 ? 'hurry' : ''}"><a href="#/check/${r.programme.id}" data-key="road-${r.programme.id}"><b>${cityOf(c, r)}</b><span>${r.notOpenYet ? opening(c, r) : shortDate(at, c.lang)}</span>${!(r.notOpenYet && r.programme.window) && html`<small>${r.notOpenYet ? manyDays(left, c.lang) : leftWords(r.programme, c.lang, c.today)}</small>`}</a></li>`; })}</ol></div><a class="outall" href="#/times" data-key="outall">${c.t.times.all}</a></section>`;
}

export function trips(c) {
  const s = c.t.trips;
  const saved = c.results.filter((r) => c.mine[r.programme.id]?.saved);
  if (!saved.length) return html`${title(c, c.w.trips)}<div class="wide"><div class="empty big">${busFront({ sign: c.lang === 'ar' ? 'مستنيك' : 'Waiting', lang: c.lang, paint: 1 })}<div><h2>${s.none}</h2><p>${s.noneP}</p><a class="btn" href="#/station">${c.w.goStation}</a></div></div>${savedAds(c)}</div>`;
  const at = (k) => saved.filter((r) => stageOf(c.mine[r.programme.id]) === k);
  const now = at('papers').filter((r) => !r.gone);
  const lines = bag(now);
  const dated = now.some((r) => r.programme.deadline);
  const shown = STAGES.filter((k) => k !== 'rejected' || at(k).length);
  const who = (ids) => ids.map((id) => c.results.find((r) => r.programme.id === id)).map((r) => html`<a href="#/check/${r.programme.id}">${cityOf(c, r)}</a>`);
  return html`${title(c, c.w.trips)}<div class="wide tripsfloor">${nextBox(c, saved)}
    ${road(c, saved)}
    <section class="board" style="--cols:${shown.length};--rest:${shown.length - 1}">${shown.map((k) => html`<div class="col col-${k}" data-stage="${k}"><h2>${s.stages[k]} <b>${num(at(k).length, c.lang)}</b></h2>${at(k).length ? html`<ul>${at(k).map((r) => ticket(c, r, k))}</ul>` : html`<p class="col-empty">${s.emptyCol[k]}</p>`}</div>`)}</section>
    ${savedAds(c)}
    ${lines.length > 0 && html`<section class="bagtable"><h2>${s.bag}</h2><p>${s.bagP}</p>${bestPaper(c, lines)}<ul>${lines.map((l) => html`<li class="${l.needs.length ? '' : 'have'}">${l.shared ? html`<ul class="ticks">${bagRow(c, l)}</ul>` : html`<p class="own"><b>${paperName(l.paper, c.lang)}</b></p>`}<p class="who">${who([...l.needs, ...l.done])}</p>${l.needs.length > 0 && html`<a class="how" href="#/ask/${l.needs[0]}/${l.key}">${s.bagGet}</a>`}</li>`)}</ul></section>`}
    ${dated && html`<section class="dates"><h2>${s.extras}</h2><div class="pair"><button class="btn line" data-do="calendar-all" data-key="cal-all">${icon('date')}${c.w.toCalendar}</button>${c.notify !== 'none' && c.notify !== 'granted' && html`<button class="btn line" data-do="notify" data-key="notify">${c.w.notify}</button>`}</div>${c.notify === 'granted' && html`<p class="quiet">${c.w.notifyOn}</p>`}</section>`}
  </div>`;
}
