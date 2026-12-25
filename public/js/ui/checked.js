// What we looked at and left out. A list is only complete when it also says what is missing from it, and why.
import { html } from './dom.js';
import { title } from './bits.js';
import { num } from './words.js';
import { KINDS } from '../core/browse.js';

const ORDER = ['not-egypt', 'not-students', 'closed', 'no-answer'];
export function checkedPage(c) {
  const s = c.t.checked;
  const rows = c.checked?.rows ?? [];
  const part = (kind) => rows.filter((r) => r.kind === kind).sort((a, b) => ORDER.indexOf(a.result) - ORDER.indexOf(b.result));
  return html`${title(c, s.title, s.note(c.programmes, rows.length))}<div class="wide checkedpage">
    ${!c.checked && html`<p class="arr-none">${s.wait}</p>`}
    ${KINDS.map((k) => [k, part(k)]).filter(([, list]) => list.length).map(([k, list]) => html`<section class="leftout k-${k}"><h2>${c.t.kinds[k]} <b>${num(list.length, c.lang)}</b></h2><ul>${list.map((r) => html`<li class="r-${r.result}"><b class="tag">${s.results[r.result]}</b><div><a href="${r.page}" target="_blank" rel="noopener noreferrer" data-key="lo-${r.name}" dir="ltr">${r.name}</a><p>${r.why[c.lang]}</p></div></li>`)}</ul></section>`)}
    ${rows.length > 0 && html`<p class="hint">${s.more}</p>`}<a class="btn" href="#/station" data-key="lo-back">${s.back}</a></div>`;
}
