// The departures board: everything that suits this student, in the order it leaves.
import { html } from './dom.js';
import { title, text, cityOf, say, opening } from './bits.js';
import { num, leftWords, monthName, monthYear, shortDate } from './words.js';
import { timetable } from '../core/times.js';
import { roughly } from '../core/check.js';
import { safeDay } from '../core/plan.js';
import { EMPTY_FILTERS, applyFilters } from '../core/browse.js';
import { linesNow } from './line.js';
import { doors } from './station.js';

/** Parts laid out when the board opens. The rest are one press away, so the year does not arrive all at once. */
const LAID = 3;

/** The day in its box, or a mark where their page gives none. */
function dayBox(c, r) {
  const day = r.notOpenYet ? r.opens : r.programme.deadline && safeDay(r.programme.deadline);
  if (!day) return html`<span class="out-d none" aria-hidden="true">${r.programme.window || r.unsure ? '؟' : '∞'}</span>`;
  const [, m, d] = day.split('-').map(Number);
  if (r.notOpenYet && roughly(r.programme)) return html`<span class="out-d rough"><small>${c.t.times.about}</small><small>${monthName(m, c.lang)}</small></span>`;
  return html`<span class="out-d"><b>${num(d, c.lang)}</b><small>${monthName(m, c.lang)}</small></span>`;
}
function when(c, r) {
  const p = r.programme;
  if (r.gone) return p.deadline ? shortDate(p.deadline, c.lang) : p.window[c.lang];
  if (r.notOpenYet) return opening(c, r);
  return p.deadline ? leftWords(p, c.lang, c.today) : p.window ? p.window[c.lang] : c.w.stubYear;
}
function row(c, r) {
  const p = r.programme;
  const s = c.t.times;
  const state = r.gone || r.line ? '' : r.verdict === 'papers' ? s.papers(r.missing.length) : s.state[r.verdict];
  const name = r.line ? c.t.line.title : cityOf(c, r);
  return html`<li><a class="out ${r.verdict ?? ''}" href="${r.line ? `#/line/${p.id}` : `#/check/${p.id}`}" data-key="tt-${p.id}">${dayBox(c, r)}<span class="out-m"><strong>${name}</strong><span>${r.line ? s.line(r.line.fit.length) : text(c, p.what)}</span></span><span class="out-k k-${p.kind}">${c.t.kinds[p.kind]}</span><span class="out-w"><b>${when(c, r)}</b>${state && html`<small>${say(c, state)}</small>`}</span></a></li>`;
}

/** A line of many takes one row, on the day its first ride leaves. */
function lineRow(l) {
  const first = l.fit.filter((r) => r.programme.deadline && !r.notOpenYet).sort((a, b) => new Date(a.programme.deadline) - new Date(b.programme.deadline))[0] ?? l.fit[0];
  return { ...first, verdict: 'ask', line: l, programme: { ...first.programme, id: l.id } };
}

export function timesPage(c) {
  const s = c.t.times;
  const only = { ...EMPTY_FILTERS, kinds: c.filters.kinds };
  const all = [...c.visible.filter((r) => r.verdict !== 'no'), ...linesNow(c, EMPTY_FILTERS).map(lineRow)];
  const parts = timetable(applyFilters(all, only), c.today);
  const name = (key) => s.parts[key] ?? monthYear(key, c.lang);
  return html`${title(c, s.title, c.card ? s.p : c.t.all.timesP)}<div class="wide timesfloor">${doors({ ...c, filters: only }, all.filter((r) => !r.gone))}
    <div class="outs">${parts.length ? parts.map(({ key, rows }, i) => html`<details class="outpart" data-key="out-${key}" ${i < LAID && key !== 'left' ? html`open` : ''}><summary data-key="sumo-${key}"><h2>${name(key)}</h2><b>${num(rows.length, c.lang)}</b></summary>${s.notes[key] && html`<p>${s.notes[key]}</p>`}<ul>${rows.map((r) => row(c, r))}</ul></details>`) : html`<p class="out-none">${s.none}</p>`}</div></div>`;
}
