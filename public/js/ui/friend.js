// Two students, one bus: the rides that turn neither away.
import { html } from './dom.js';
import { title, text, cityOf, icon, say } from './bits.js';
import { MAJORS } from '../core/majors.js';
import { className, levelName, reason, yearName } from './words.js';
import { friendCode, readFriend, both } from '../core/friend.js';
import { busFront } from './art.js';
import { scene } from './scenes.js';

const FIRST = 8;
const who = (c, f) => (f.level === 'school' ? className(f.finish, c.t.ask.level.classes, c.today) ?? levelName(f.level, c.lang) : `${f.year ? yearName(f.year, c.lang, f) : levelName(f.level, c.lang)}${c.lang === 'ar' ? '، ' : ', '}${MAJORS.get(f.major)[c.lang]}`);
const row = (c, { mine: r, theirs }) => html`<li class="small"><a href="#/check/${r.programme.id}" data-key="b-${r.programme.id}">${scene(r.programme.scene)}<span><b>${cityOf(c, r)}</b><span class="k">${c.t.kinds[r.programme.kind]}${c.lang === 'ar' ? '، ' : ', '}${text(c, r.programme.what)}</span><span class="why">${c.t.friend.you}: ${say(c, reason(r, c.card, c.lang, c.her))}</span>${theirs.verdict === 'ask' && html`<span class="why ask">${c.t.friend.they}</span>`}</span></a></li>`;

const send = (c, first) => (friendCode(c.card) ? html`<button class="btn ${first ? '' : 'sign'}" data-do="friend-send" data-key="friend-send">${icon('share', 20)}${c.t.friend.send}</button>` : html`<a class="btn" href="#/card/major" data-key="friend-card">${c.w.finishCard}</a>`);

export function friendPage(c) {
  const s = c.t.friend;
  const friend = readFriend(c.friendId);
  const bus = busFront({ sign: c.lang === 'ar' ? 'إحنا الاتنين' : 'Us two', lang: c.lang, paint: 1 });
  if (!friend) return html`${title(c, s.title, s.p)}<div class="wide friendfloor">${c.friendId && html`<p class="warn">${s.broken}</p>`}<div class="empty big">${bus}<div><h2>${s.how}</h2><p>${s.holds}</p>${send(c, true)}</div></div></div>`;
  const list = both(c.rides, c.card, friend, c.today);
  const rest = list.slice(FIRST);
  return html`${title(c, s.title, s.with(who(c, friend)))}<div class="wide friendfloor">
    ${list.length ? html`<section class="bay"><div class="bay-h"><h2>${s.found(list.length)}</h2><p>${s.foundP}</p></div><div class="plain"><ul class="smalls">${list.slice(0, FIRST).map((x) => row(c, x))}</ul></div>${rest.length > 0 && html`<details class="more" data-key="more-both"><summary data-key="summ-both">${c.t.picks.more(rest.length)}</summary><ul class="smalls">${rest.map((x) => row(c, x))}</ul></details>`}</section>`
    : html`<div class="empty big">${bus}<div><h2>${s.none}</h2><p>${s.noneP}</p></div></div>`}
    <div class="pair">${send(c, false)}<a class="btn line" href="#/station" data-key="friend-back">${c.w.station}</a></div><p class="quiet">${s.holds}</p></div>`;
}
