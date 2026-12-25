// The roast on screen: what is written on the back of the bus in front, and it is about you.
import { html } from './dom.js';
import { title } from './bits.js';
import { busBack } from './art.js';
import { roast, HEATS } from '../core/roast.js';

export const ROAST = Object.freeze({ heat: 1, turn: 0 });
export const roastOf = (c) => roast({ card: c.card, mine: c.mine, results: c.results, filters: c.filters, since: c.since, today: c.today, lang: c.lang, her: c.her, ...c.roast });

export function roastPage(c) {
  const s = c.t.roast;
  const r = roastOf(c);
  return html`${title(c, s.title, s.note, 'roasthead')}<div class="wide roastfloor">
    <section class="roastcard"><div class="tail">${busBack(c.lang)}<p>${r.open}</p></div></section>
    <section class="roastlines"><div class="heats" role="group" aria-label="${s.heat}">${HEATS.map((k) => html`<button data-do="heat" data-value="${k}" data-key="heat-${k}" aria-pressed="${String(c.roast.heat === k)}">${s.heats[k - 1]}</button>`)}</div>
      <ol aria-live="polite">${r.lines.map((l) => html`<li><p class="joke">${l.text}</p><p class="wayout">${l.tip} <a href="${l.to}" data-key="way-${l.id}">${s.go}</a></p></li>`)}</ol>
      <p class="close">${r.close}</p>
      <div class="pair"><button class="btn" data-do="roast-again" data-key="roast-again">${s.again}</button><button class="btn sign" data-do="roast-picture" data-key="roast-picture">${s.picture}</button><button class="btn line" data-do="roast-send" data-key="roast-send">${s.send}</button></div>
      <p class="quiet">${s.private}</p></section></div>`;
}
