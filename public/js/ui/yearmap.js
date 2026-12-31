// The years ahead as a road: what opens at each stop, and what to have ready before the bus gets there.
import { html } from './dom.js';
import { title, text } from './bits.js';
import { num, paperName, yearName } from './words.js';
import { busFront } from './art.js';
import { scene } from './scenes.js';

const NAMED = 4;
const row = (c, p) => html`<li><a href="#/check/${p.id}" data-key="m-${p.id}">${scene(p.scene)}<span><b>${p.city[c.lang]}</b><small>${text(c, p.what)}</small></span></a></li>`;

function stop(c, s, i, all) {
  const w = c.t.map;
  const list = s.opens.map((id) => c.byId(id));
  // One of each kind first, so four names say more than four of the same.
  const kinds = [...new Set(list.map((p) => p.kind))];
  const named = [...kinds.map((k) => list.find((p) => p.kind === k)), ...list].filter((p, j, a) => a.indexOf(p) === j);
  const head = { now: w.now, after: w.after, uni: w.uni }[s.stage] ?? (/^school/.test(s.stage) ? c.t.ask.level.classes[s.stage.slice(6)] : yearName(s.stage, c.lang, c.card));
  const rest = named.slice(NAMED);
  return html`<li class="stopyear ${i ? '' : 'here'}" data-key="year-${s.from}"><div class="sy-h"><h2>${head}</h2><p>${s.stage === 'after' || s.stage === 'now' ? num(s.from + (s.stage === 'after' ? 0 : 1), c.lang) : `${num(s.from, c.lang)}/${num(s.from + 1, c.lang)}`}</p></div>
    <p class="sy-n">${i ? w.opens(s.opens.length) : w.open(s.opens.length)}</p><ul class="sy-list">${named.slice(0, NAMED).map((p) => row(c, p))}</ul>
    ${rest.length > 0 && html`<details class="more" data-key="more-y${s.from}"><summary data-key="summ-y${s.from}">${c.t.picks.more(rest.length)}</summary><ul class="sy-list">${rest.map((p) => row(c, p))}</ul></details>`}
    ${s.prepare.length > 0 && html`<div class="sy-bag"><p>${i ? w.before : w.today}</p><ul>${s.prepare.map((x) => html`<li><b>${paperName(x.paper, c.lang)}</b> ${w.asked(x.for)}</li>`)}</ul></div>`}</li>`;
}

export function mapPage(c) {
  const w = c.t.map;
  const m = c.years;
  return html`${title(c, w.title, w.p)}<div class="wide mapfloor">
    ${m.unknown === 'finish' && html`<p class="warn">${w.finish} <a href="#/card/finish" data-key="map-finish">${w.finishGo}</a></p>`}
    ${m.length ? html`<div class="mapbus">${busFront({ sign: c.lang === 'ar' ? 'إنت هنا' : 'You', lang: c.lang, paint: 0 })}</div><ol class="years">${m.map((s, i) => stop(c, s, i, m))}</ol>` : html`<p class="warn">${w.none}</p>`}
    <p class="quiet">${w.guess}</p></div>`;
}
