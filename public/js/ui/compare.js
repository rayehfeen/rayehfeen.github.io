// Up to three rides side by side, one question per row.
import { html } from './dom.js';
import { title, text, cityOf, comma, placeText, plate } from './bits.js';
import { tagOf, paperName } from './words.js';
import { money } from '../core/money.js';
import { scene } from './scenes.js';

export function compare(c) {
  const s = c.t.compare;
  const list = c.compare.map((id) => c.results.find((r) => r.programme.id === id)).filter(Boolean);
  if (list.length < 2) return html`${title(c, s.title)}<div class="wide"><div class="empty big"><div><p>${s.empty}</p><a class="btn" href="#/station">${c.w.goStation}</a></div></div></div>`;
  const fare = (k) => (r) => (r.programme.fare[k] ? text(c, r.programme.fare[k].text) : s.nothing);
  const rows = [
    [s.verdict, (r) => html`<span class="tag ${r.verdict}">${r.verdict ? tagOf(r.verdict, c.lang, c.her) : c.w.noCardBtn}</span>`], [s.missing, (r) => !c.card ? c.t.all.unknown : comma(c, r.missing.map((p) => paperName(p, c.lang))) || s.nothing],
    [s.kind, (r) => c.t.kinds[r.programme.kind]], [c.t.check.where, (r) => placeText(c, r.programme)], [c.t.check.until, (r) => { const d = plate(c, r); return comma(c, [d.big, d.small]); }], [c.w.length, (r) => text(c, r.programme.length)],
    [c.w.fare, (r) => html`<strong>${c.t.station.level[money(r.programme)]}</strong>`], [c.w.housing, fare('housing')], [c.w.travel, fare('travel')], [c.w.living, fare('living')], [c.t.check.fees, fare('fees')],
  ];
  return html`${title(c, s.title)}<div class="wide"><div class="scrollx" tabindex="0" role="region" aria-label="${s.title}"><table class="versus"><thead><tr><td></td>${list.map((r) => html`<th scope="col"><a href="#/check/${r.programme.id}" data-key="v-${r.programme.id}">${scene(r.programme.scene)}<span class="led">${cityOf(c, r)}</span></a><p>${text(c, r.programme.what)}</p><button class="textbtn" data-do="compare" data-id="${r.programme.id}" data-key="vx-${r.programme.id}">${s.off}</button></th>`)}</tr></thead>
    <tbody>${rows.map(([name, cell]) => html`<tr><th scope="row">${name}</th>${list.map((r) => html`<td>${cell(r)}</td>`)}</tr>`)}</tbody></table></div></div>`;
}
