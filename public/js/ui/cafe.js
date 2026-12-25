// The station's café: a small moderated room. Anyone can read, a seat is needed to write, and the owner sees every post first.
import { html } from './dom.js';
import { title, icon } from './bits.js';
import { num, shortDate } from './words.js';
import { SEATS, LONG, TOPICS } from '../core/cafe.js';
import { SETTINGS } from '../settings.js';
import { phone } from './device.js';
import { teaTray } from './art.js';

const ADULT = 18;
const day = (c, p) => (p.at ? shortDate(p.at.slice(0, 10), c.lang) : '');
const safety = (c) => html`<p class="warn cafesafe">${c.t.cafe.safe}</p>`;

/** The one place where signing in is offered. It says what is kept before it asks. */
function door(c, r) {
  const s = c.t.cafe;
  if (c.card?.age && c.card.age < ADULT) return html`<p class="warn">${s.young}</p>`;
  // Google does not let people sign in inside another app, so the phone app opens the website for this.
  if (phone()) return html`<p><a class="btn" href="${SETTINGS.url}/app/#/cafe" target="_blank" rel="noopener" data-key="cafe-web">${s.web}</a></p>`;
  return html`<form class="cafein" data-key="cafe-door"><label class="tick"><input type="checkbox" id="cafe-adult" data-do="cafe-adult" data-key="cafe-adult" ${c.adult ? html`checked` : ''}><span>${s.adult}</span></label>
    <div class="pair">${c.signIn.map((by) => html`<button type="button" class="btn sign" data-do="cafe-in" data-value="${by}" data-key="cafe-in-${by}" ${c.adult && !r.busy ? '' : html`disabled`}>${s.withs[by]}</button>`)}</div><p class="quiet">${s.keeps}</p></form>`;
}

const trouble = (c, r) => r.trouble && html`<p class="warn" role="alert">${c.t.cafe.troubles[r.trouble]}</p>`;

function post(c, r, p, how = 'wall') {
  const s = c.t.cafe;
  const press = (what, name, cls = 'textbtn') => html`<button class="${cls}" data-do="${what}" data-id="${p.id}" data-key="${what}-${p.id}" ${r.busy ? html`disabled` : ''}>${name}</button>`;
  return html`<li class="note" data-key="post-${p.id}"><p class="note-h"><b><bdi>${p.nick}</bdi></b>${!p.to && html`<span>${s.topics[p.topic] ?? s.topics.question}</span>`}<time>${day(c, p)}</time></p><p class="note-t" dir="auto">${p.text}</p>
    <div class="note-b">${how === 'wall' && !p.to && !r.to && html`<a href="#/cafe/${p.id}" data-key="open-${p.id}">${s.replies}</a>`}${how === 'wall' && r.me?.seated && p.by !== r.me.id && !p.settled && press('cafe-report', s.report)}${how === 'mine' && html`<span class="tag">${s.states[p.state]}</span>${press('cafe-remove', s.remove)}`}${how === 'owner' && html`<span class="tag">${s.states[p.state]}</span>${press('cafe-ok', s.ok, 'btn small')}${press('cafe-no', s.no, 'btn line small')}`}</div></li>`;
}

function write(c, r) {
  const s = c.t.cafe;
  const d = c.saying ?? {};
  return html`<form class="cafewrite" data-key="cafe-write"><h2>${r.to ? s.reply : s.write}</h2>
    <label class="picker"><span>${s.nick}</span><input type="text" id="cafe-nick" maxlength="20" autocomplete="off" data-key="cafe-nick" value="${d.nick ?? ''}"></label>
    ${!r.to && html`<label class="picker"><span>${s.about}</span><select id="cafe-topic" data-key="cafe-topic">${TOPICS.map((t) => html`<option value="${t}" ${(d.topic ?? TOPICS[0]) === t ? html`selected` : ''}>${s.topics[t]}</option>`)}</select></label>`}
    <label class="picker"><span>${s.text}</span><textarea id="cafe-text" rows="4" maxlength="${LONG}" data-key="cafe-text">${d.text ?? ''}</textarea></label>
    ${trouble(c, r)}<div class="pair"><button type="button" class="btn sign" data-do="cafe-send" data-key="cafe-send" ${r.busy ? html`disabled` : ''}>${s.send}</button></div><p class="quiet">${s.first}</p></form>`;
}

function chairs(c, r) {
  const s = c.t.cafe;
  const taken = Math.min(r.door.seats, SEATS);
  return html`<div class="chairs"><p class="chairs-n"><span>${s.taken}</span> <b>${num(r.door.seats, c.lang)}</b> <span>${s.of(SEATS)}</span></p><progress max="${SEATS}" value="${taken}" aria-label="${s.taken}"></progress></div>`;
}

function account(c, r) {
  const s = c.t.cafe;
  return html`<section class="panelbox cafeme"><h2>${s.mine}</h2>${r.mine.length > 0 && html`<ul class="notes">${r.mine.map((p) => post(c, r, p, 'mine'))}</ul>`}
    ${c.leaving ? html`<div class="warn"><p>${s.leaveSure}</p><div class="pair"><button class="btn" data-do="cafe-leave-yes" data-key="cafe-leave-yes" ${r.busy ? html`disabled` : ''}>${s.leaveYes}</button><button class="btn line" data-do="cafe-leave-no" data-key="cafe-leave-no">${c.w.cancel}</button></div></div>`
    : html`<p class="links"><button class="textbtn" data-do="cafe-out" data-key="cafe-out">${s.out}</button><button class="textbtn" data-do="cafe-leave" data-key="cafe-leave">${s.leave}</button></p>`}</section>`;
}

export function cafePage(c) {
  const s = c.t.cafe;
  const r = c.cafe ?? { phase: 'wait' };
  const head = title(c, s.title, s.p);
  if (r.phase === 'wait') return html`${head}<div class="wide cafefloor"><p role="status">${s.wait}</p></div>`;
  if (r.phase === 'broken') return html`${head}<div class="wide cafefloor"><p class="warn">${s.broken}</p><p><button class="btn" data-do="cafe-again" data-key="cafe-again">${c.w.again}</button></p></div>`;
  const inside = r.door.open || r.me?.owner;
  const gone = r.to && !r.parent;
  const seat = r.me?.seated;
  const wall = html`<section class="bay"><div class="bay-h"><h2>${r.to ? s.thread : s.wall}</h2></div>${r.to && html`<p><a href="#/cafe" data-key="cafe-back">${s.back}</a></p>`}${r.parent && html`<ul class="notes asked">${post(c, r, r.parent)}</ul>`}${gone ? html`<p class="warn">${s.gone}</p>` : r.posts.length ? html`<ul class="notes">${r.posts.map((p) => post(c, r, p))}</ul>` : html`<p class="quiet">${r.to ? s.noReply : s.empty}</p>`}</section>`;
  return html`${head}<div class="wide cafefloor">
    ${r.me?.owner && html`<section class="panelbox ownerdesk"><h2>${s.desk}</h2><p>${s.taken} <b>${num(r.door.seats, c.lang)}</b></p>${r.waiting.length ? html`<ul class="notes">${r.waiting.map((p) => post(c, r, p, 'owner'))}</ul>` : html`<p class="quiet">${s.deskEmpty}</p>`}<p><button class="btn line" data-do="cafe-open" data-value="${r.door.open ? '' : '1'}" data-key="cafe-open" ${r.busy ? html`disabled` : ''}>${r.door.open ? s.close : s.open}</button></p></section>`}
    ${!r.door.open && html`<div class="cafedoor"><section class="cafesoon"><h2>${seat ? s.seated : s.soon}</h2><p>${seat ? s.seatedP : s.soonP(SEATS)}</p>${chairs(c, r)}${!seat && html`${trouble(c, r)}${door(c, r)}`}</section>${teaTray()}</div>`}
    ${inside && html`${safety(c)}<div class="cafecols">${wall}<div>${gone ? '' : !r.door.open ? html`<p class="quiet" data-key="cafe-shut">${s.shut}</p>` : seat ? write(c, r) : html`<section class="cafesoon"><h2>${s.join}</h2><p>${s.joinP}</p>${trouble(c, r)}${door(c, r)}</section>`}</div></div>`}
    ${r.me && account(c, r)}</div>`;
}
