// Everything a screen needs, worked out from what is saved. Pure, so every screen can be tested without a browser.
import { cafePage } from './cafe.js';
import { mapPage } from './yearmap.js';
import { friendPage } from './friend.js';
import { yearMap } from '../core/yearmap.js';
import { judge, sortStation } from '../core/check.js';
import { EMPTY_FILTERS, HIDDEN, shown } from '../core/browse.js';
import { linesFor, onRoute } from '../core/lines.js';
import { words } from './words.js';
import { talk } from './talk.js';
import { html } from './dom.js';
import { topBar } from './bits.js';
import { station } from './station.js';
import { checkpoint } from './checkpoint.js';
import { trips } from './trips.js';
import { compare } from './compare.js';
import { ridehelp, card } from './views.js';
import { arrivalsPage, ARR } from './arrivals.js';
import { linePage, LINE } from './line.js';
import { checkedPage } from './checked.js';
import { timesPage } from './times.js';

// Every tap draws the screen again, and the answers hardly ever change. The card and the marks are never edited in place, so an answer
// stays good until one of them is replaced or the minute turns.
const answers = new WeakMap();
function judged(p, card, mine, today) {
  const minute = Math.floor(today / 6e4);
  const last = answers.get(p);
  if (last && last.card === card && last.mine === mine && last.minute === minute) return last.result;
  const result = judge(p, card, mine, today);
  answers.set(p, { card, mine, minute, result });
  return result;
}

export function makeContext({ state, programmes, fresh = null, route, ui = {}, today = new Date(), kept = true, notify = 'none', canInstall = false, night = state.look === 'night', season = false, snowing = false }) {
  const { lang, her } = state;
  // A line that is put away keeps only the rides this student already holds, and one they were sent a link to.
  const held = (p) => Boolean(state.mine[p.id]?.saved || state.compare?.includes(p.id)) || p.id === route.id;
  // So is a line that leaves for another stage: a pupil does not wade through master's degrees.
  const all = programmes.filter((p) => (!HIDDEN.includes(p.kind) && onRoute(p, state.card)) || held(p) || (route.screen === 'line' && p.of === route.id)).map((p) => judged(p, state.card, state.mine[p.id], today));
  const isHidden = (r) => Boolean(state.mine[r.programme.id]?.hidden);
  // A line's rides stay on their line, except the ones this student touched or is looking at.
  const alone = ({ programme: p }) => !p.of || Boolean(state.mine[p.id]?.saved || state.mine[p.id]?.hidden) || state.compare?.includes(p.id) || p.id === route.id;
  const results = sortStation(all.filter(alone));
  const lines = [...new Set(programmes.map((p) => p.of).filter(Boolean))].filter((id) => !state.mine[id]?.hidden)
    .filter((id) => route.id === id || onRoute(programmes.find((p) => p.of === id), state.card))
    .map((id) => ({ id, source: programmes.find((p) => p.of === id).sources.list, rides: all.filter((r) => r.programme.of === id && !isHidden(r)) }));
  // While a line has something open, its card stands in for the programme that describes it.
  const stoodIn = (r) => lines.some((l) => l.id === r.programme.id && l.rides.some((x) => !x.gone && x.verdict !== 'no'));
  const visible = results.filter((r) => !isHidden(r) && !stoodIn(r));
  const live = visible.filter((r) => !r.gone);
  const named = results.find((r) => r.programme.id === route.id);
  const result = named ?? live.find((r) => state.mine[r.programme.id]?.saved && r.verdict !== 'on') ?? live[0] ?? results[0];
  // A link to a ride we no longer have goes where that student would start.
  const lost = (route.screen === 'check' && !named) || (route.screen === 'line' && !lines.some((l) => l.id === route.id)) || (route.screen === 'cafe' && !ui.signIn) || (route.screen === 'ask' && !named);
  const screen = lost ? (state.card || state.skipped ? 'station' : 'start') : route.screen;
  const rides = screen === 'map' || screen === 'with' ? shown(programmes).filter((p) => !p.of) : [];
  return {
    rides, years: screen === 'map' ? yearMap(state.card, rides, today) : [], byId: (id) => rides.find((p) => p.id === id), friendId: route.id,
    draft: {}, found: [], errors: [], ...ui, ...state, compare: state.compare ?? [], filters: { ...EMPTY_FILTERS, ...state.filters, kinds: (state.filters?.kinds ?? []).filter((k) => linesFor(state.card).includes(k)) }, sort: state.sort ?? 'fit',
    ...(ui.draft && { draft: ui.draft }), w: words(lang, her), t: talk(lang, her), today, programmes: shown(programmes).filter((p) => !p.of).length, results, visible, lines, lineId: route.id, line: { ...LINE, ...ui.line }, hidden: results.filter(isHidden), result, screen, topic: route.topic, night, season, snowing, kept, notify, canInstall, fresh, arr: { ...ARR, ...ui.arr },
  };
}

const SCREENS = { station, arrivals: arrivalsPage, check: checkpoint, trips, compare, ask: ridehelp, card, line: linePage, checked: checkedPage, map: mapPage, times: timesPage, with: friendPage, cafe: cafePage };
export const screenOf = (c) => html`${topBar(c, { check: 'station', compare: 'station', ask: 'station', line: 'station', checked: 'station', map: 'station', times: 'station', with: 'station' }[c.screen] ?? c.screen)}<main id="main" tabindex="-1" class="on-${c.screen}">${SCREENS[c.screen](c)}</main>`;
