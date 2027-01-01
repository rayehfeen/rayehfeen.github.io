// Holds the state, draws the right screen and answers every button.
import { watchCopy, watchPhone } from './ui/renew.js';
import { SETTINGS, after } from './settings.js';
import { togglePaper, tickPaper, answerConfirm, mark, setStage, stageOf, setNote, hide, undoHide, toggleCompare, copyOf, visit, cardFrom, cleanSaved } from './core/mine.js';
import { afterQuestions, friendCode } from './core/friend.js';
import { openRoom } from './core/caferoom.js';
import { readCv } from './core/cv.js';
import { calendarFile } from './core/ics.js';
import { questionForAi } from './core/letters.js';
import { resume, needsAsking } from './core/ask.js';
import { EMPTY_FILTERS, cleanFilters, dropFilter, shown as onShow } from './core/browse.js';
import { bag } from './core/bag.js';
import { packCard } from './core/cardcode.js';
import { draw, html } from './ui/dom.js';
import { load, save, wipe, EMPTY } from './ui/store.js';
import { words, shortDate, paperName } from './ui/words.js';
import { talk } from './ui/talk.js';
import { makeContext, screenOf } from './ui/context.js';
import { stationResults } from './ui/station.js';
import { arrivalList, ARR, STEP } from './ui/arrivals.js';
import { lineList, LINE, STOPS } from './ui/line.js';
import { expand } from './core/family.js';
import { topicsOf, cardTitle, cardRows } from './ui/views.js';
import { mountAsk, rankView } from './ui/ask.js';
import { startPage } from './ui/startpage.js';
import { opening } from './ui/opening.js';
import { tick, wind } from './ui/clock.js';
import { dressWinter, inSeason } from './ui/winter.js';
import { linkTo, placesOf, newer } from './core/link.js';
import { count } from './count.js';
import { phone, download, printPage } from './ui/device.js';
import { showDue, shareWithWorker, notifyState, askToNotify, forget } from './ui/reminders.js';

const root = document.getElementById('app');
const toastBox = document.getElementById('toast');
/** The day on this device's own clock. Written by hand: asking the browser's calendar for it holds a slow phone at the door. */
const dayOf = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
let state = visit(load(), dayOf(new Date()));
const asked = new URLSearchParams(location.search).get('lang');
if (asked === 'ar' || asked === 'en') state.lang = asked;
state.lang ??= 'ar';
let kept = save(state);
/** Every programme, with the rides of each line among them. `main` is what the questions count over: no rides of a line, and no line that is put away. */
let programmes = null;
let main = null;
let fresh = null;
let failed = false;
const ui = { editing: false, wiping: false, draft: {}, found: [], errors: [], status: '', question: '', reply: '', replied: false, server: false, installer: null, arr: { ...ARR }, line: { ...LINE }, signIn: SETTINGS.firebase?.with ?? null, cafeOpen: SETTINGS.cafeOpen, cafe: null, saying: {}, adult: false, leaving: false, opened: new Set() };

const route = () => {
  const [screen = 'station', id, topic] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const known = ['station', 'arrivals', 'check', 'trips', 'compare', 'ask', 'card', 'line', 'checked', 'map', 'times', 'with', 'cafe', 'start'].includes(screen) ? screen : 'station';
  return { screen: needsAsking(known, state) ? 'start' : known, id, topic };
};

let winter = null;
let snowing = false;
const isNight = () => { const h = new Date().getHours(); return state.look ? state.look === 'night' : h >= 18 || h < 6; };
const context = () => makeContext({ state, programmes: programmes ?? [], fresh, route: route(), ui, kept, notify: notifyState(), canInstall: Boolean(ui.installer), night: isNight(), season: inSeason(), snowing });

/** The ride someone was looking at when they went to answer a question. */
let cameFrom = '';
/** The questions keep their own place on the screen, so typing and focus are never lost. */
let asking = null;
function showQuestions(c) {
  if (asking) { asking.update({ lang: state.lang, her: state.her, programmes: main }); return; }
  draw(root, startPage(c));
  const drawRank = (draft) => draw(document.getElementById('rank'), rankView({ draft, lang: state.lang, her: state.her, programmes: main, today: new Date(), many: 3 }));
  const draft = resume(state);
  const keep = (changes) => { state = { ...state, ...changes }; kept = save(state); };
  asking = mountAsk(document.getElementById('booth'), {
    draft, lang: state.lang, her: state.her, programmes: main,
    onDraft(d) { keep({ draft: d }); drawRank(d); },
    onHer(her) { keep({ her }); },
    onAbout(about) { keep({ about }); },
    onSkip() { stopAsking(); state = { ...state, skipped: true }; location.hash = '#/station'; change(state); },
    onDone({ card, filters }) { count.did('questions'); stopAsking(); state = { ...state, card, filters, draft: null }; location.hash = afterQuestions(location.hash, cameFrom); change(state); },
  });
  drawRank(draft);
}
const stopAsking = () => { asking?.stop(); asking = null; };

let wasUp = false;
let wasVerdict = null;
let entering = 0;
/** Marks the page for a moment, so things move in once and the next redraw finds them at rest. */
function moment(name, ms) {
  // Only a movement already running has to be cut before it starts again. Measuring the page for nothing would lay it out twice.
  if (root.classList.contains(name)) { root.classList.remove(name); root.getBoundingClientRect(); }
  root.classList.add(name);
  clearTimeout(entering);
  entering = setTimeout(() => root.classList.remove('enter', 'restamp'), ms);
}
/** The café is reached only when someone opens it, so nobody else's browser ever contacts Google. */
let room = null;
let roomAt = null;
async function openCafe(to) {
  if (!SETTINGS.firebase || roomAt === to) return;
  roomAt = to;
  try {
    if (!room) { const { openAccount } = await import('./ui/account.js'); room = openRoom(await openAccount(SETTINGS.firebase, state.lang), () => { ui.cafe = room.state; if (route().screen === 'cafe') render(); }); }
    await room.enter(to);
  } catch (err) { console.warn('Café:', err); room = null; ui.cafe = { phase: 'broken' }; render(); }
}
let last = null;
/** Where the station was scrolled to, so coming back from a ride lands on the same ride. */
let stationAt = 0;
/** The other screens are remembered too, for the browser's back button. */
const leftAt = new Map();
let cameBack = false;
function render() {
  document.documentElement.dataset.sky = isNight() ? 'night' : 'day';
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  if (!programmes) {
    const w = words(state.lang, state.her);
    draw(root, failed ? html`<main><div class="wide fail"><p class="warn">${w.loadFail}</p><div><button class="btn" data-do="again">${w.again}</button></div></div></main>` : opening(talk(state.lang, state.her).opening));
    return;
  }
  if (route().screen === 'checked') getChecked();
  if (route().screen === 'cafe') openCafe(route().id ?? '');
  const c = context();
  const names = { map: c.t.map.title, times: c.t.times.title, with: c.t.friend.title, cafe: c.t.cafe.title, start: c.t.ask.booth, arrivals: c.t.arr.title, line: c.t.line.title, checked: c.t.checked.title, check: c.screen === 'check' && c.result.programme.city[state.lang], trips: c.w.trips, compare: c.t.compare.title, ask: c.w.help, card: c.w.card };
  document.title = names[c.screen] ? `${names[c.screen]} | ${SETTINGS.name[state.lang]}` : SETTINGS.name[state.lang];
  if (c.screen === 'start') { showQuestions(c); if (last !== 'start') count.screen('start'); if (last && last !== 'start') scrollTo(0, 0); last = 'start'; return; }
  stopAsking();
  draw(root, screenOf(c));
  const place = `${c.screen}/${route().id ?? ''}`;
  if (place !== last) {
    if (last) { scrollTo(0, c.screen === 'station' ? stationAt : cameBack ? leftAt.get(place) ?? 0 : 0); document.getElementById('main').focus({ preventScroll: true }); }
    last = place;
    count.screen(c.screen, c.screen === 'check' ? c.result.programme.id : '');
    if (c.screen === 'check' && !state.seen.includes(c.result.programme.id)) { state = { ...state, seen: [...state.seen, c.result.programme.id].slice(-400) }; kept = save(state); }
    wasUp = false;
    wasVerdict = null;
    moment('enter', 1100);
    if (c.screen === 'card' && route().id) document.getElementById(`f-${route().id}`)?.focus();
  }
  const gate = document.getElementById('gate');
  if (gate) {
    const up = c.result.verdict === 'on' && !c.result.gone;
    // Draw the arm where it was, then move it, so it is seen going up.
    gate.classList.toggle('up', wasUp);
    if (up !== wasUp) { gate.getBoundingClientRect(); requestAnimationFrame(() => gate.classList.toggle('up', up)); }
    wasUp = up;
    if (wasVerdict && wasVerdict !== c.result.verdict) moment('restamp', 600);
    wasVerdict = c.result.verdict;
  }
}

function change(next) {
  state = next;
  kept = save(state);
  shareWithWorker(state, programmes);
  render();
}

let toastTimer;
function toast(message, undo, act) {
  const button = act?.name ?? (undo && talk(state.lang, state.her).station.undo);
  draw(toastBox, html`<span>${message}</span>${button && html`<button data-undo>${button}</button>`}`);
  toastBox.onclick = (e) => { if (!e.target.closest('[data-undo]')) return; toastBox.textContent = ''; if (act) act.go(); else change(undo()); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastBox.textContent = ''; }, act ? 30000 : undo ? 9000 : 5000);
}

/** A newer copy came while the station was open. */
function tellNewer(kind, go) {
  const w = words(state.lang, state.her);
  if (kind === 'old') toast(w.tooOld, null, { name: w.getNew, go: () => { location.href = `${SETTINGS.url}/${SETTINGS.androidFile}`; } });
  else toast(w.renewed, null, { name: w.renew, go });
}

/** Changes the choices above the rides. Picking the same thing twice takes it off again. */
function filter({ field, value }) {
  const f = { ...EMPTY_FILTERS, ...state.filters };
  const next = field === 'money' || field === 'text' ? value : f[field].includes(value) ? f[field].filter((v) => v !== value) : [...f[field], value];
  change({ ...state, filters: { ...f, [field]: next } });
}

const addressOf = (programme) => linkTo({ programme, here: `${location.origin}${location.pathname}`, site: SETTINGS.url, inPhone: Boolean(phone()), lang: state.lang });
const homeLink = () => SETTINGS.url || (phone() ? '' : new URL('../', location.href).href.split('?')[0]);
const invitation = ({ programme: p }) => `${talk(state.lang, state.her).check.shareText(`${p.city[state.lang]}: ${p.name[state.lang]}`, p.deadline && shortDate(p.deadline, state.lang))}\n${addressOf(p)}`;

async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
  }
  toast(context().w.copied);
}

const calendarItem = (r) => ({ id: r.programme.id, title: after(state.lang, r.programme.city[state.lang]), at: r.programme.deadline, allDay: r.programme.noHour, url: r.programme.apply, note: r.programme.name[state.lang] });
async function giveCalendar(results) {
  await download(new Blob([calendarFile(results.map(calendarItem))], { type: 'text/calendar' }), 'deadlines.ics');
}

const formValues = () => {
  const f = new FormData(document.getElementById('cardform'));
  return { ...Object.fromEntries(f), languages: f.getAll('languages'), papers: f.getAll('papers') };
};
const startEdit = (card, found = []) => Object.assign(ui, { editing: true, draft: structuredClone(card ?? {}), found, errors: [] });
/** Keeps what was typed when the screen is drawn again for another reason. */
const keepTyping = () => {
  if (!document.getElementById('cardform')) return;
  const f = formValues();
  ui.draft = { ...cardFrom({ ...f, gpa: '', age: '' }).card, gpa: { value: f.gpa, scale: f.scale }, age: f.age };
};

const ACTIONS = {
  lang() { keepTyping(); stopAsking(); change({ ...state, lang: state.lang === 'ar' ? 'en' : 'ar' }); winter.speak(state.lang); },
  look() { keepTyping(); change({ ...state, look: isNight() ? 'day' : 'night' }); },
  her(el) { keepTyping(); change({ ...state, her: el.dataset.her === 'true' }); },
  again: () => getProgrammes(),
  unsay(el) { const box = document.getElementById(el.dataset.for); box.value = ''; box.dispatchEvent(new Event('input', { bubbles: true })); box.focus(); },
  paper(el) {
    const { result } = context();
    const paper = result.papers.find((p) => p.key === el.dataset.paper);
    if (!state.card) return;
    change(togglePaper(state, result.programme.id, paper, paper.state === 'have'));
  },
  confirm(el) { change(answerConfirm(state, context().result.programme.id, el.dataset.id, el.dataset.answer === 'true')); },
  tick(el) {
    const line = bag(context().results).find((l) => l.key === el.dataset.paper);
    if (line && state.card) change(tickPaper(state, line.paper, el.getAttribute('aria-pressed') === 'true'));
  },
  filter(el) { filter(el.dataset); },
  drop(el) { change({ ...state, filters: dropFilter({ ...EMPTY_FILTERS, ...state.filters }, el.dataset.field) }); },
  clear() { change({ ...state, filters: { ...EMPTY_FILTERS, wish: state.filters?.wish ?? 'any' } }); },
  save(el) { const { id } = el.dataset; if (state.mine[id]?.saved) ACTIONS.remove(el); else change(mark(state, id, { saved: true })); },
  compare(el) {
    const next = toggleCompare(state, el.dataset.id);
    if (next === state) toast(talk(state.lang, state.her).station.max); else change(next);
  },
  snow() { snowing = winter.wear(!snowing); change({ ...state, snow: snowing }); },
  async 'friend-send'() {
    const c = context();
    const said = `${c.t.friend.msg} ${homeLink()}app/#/with/${friendCode(state.card)}`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: said }); } catch (err) { if (err.name !== 'AbortError') console.warn('Not sent:', err); } } else open(`https://wa.me/?text=${encodeURIComponent(said)}`, '_blank', 'noopener');
  },
  async story() {
    const c = context();
    const r = c.result;
    const s = c.t.story;
    // Missing papers first: they are the joke and the job. Six fit on the sheet.
    const papers = [...r.papers].filter((p) => ['have', 'missing'].includes(p.state)).sort((a, b) => (a.state === 'missing' ? 0 : 1) - (b.state === 'missing' ? 0 : 1));
    const full = !r.missing.length;
    try {
      const { storyPicture } = await import('./ui/picture.js');
      const picture = await storyPicture({ city: r.programme.city[state.lang], line: r.programme.name[state.lang], papers: papers.slice(0, 6).map((p) => ({ name: paperName(p, state.lang), have: p.state === 'have' })), more: papers.length > 6 ? s.more(papers.length - 6) : '', stamp: full ? s.full : s.short, full, words: { to: s.to, check: s.check, have: s.have, missing: s.missing, yours: s.yours }, brand: SETTINGS.name[state.lang], address: homeLink().replace(/^https?:\/\/|\/$/g, ''), rtl: state.lang === 'ar' });
      const file = new File([picture], 'my-papers.png', { type: 'image/png' });
      if (!phone() && navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) await navigator.share({ files: [file] });
      else await download(picture, 'my-papers.png');
    } catch (err) { if (err.name !== 'AbortError') { console.warn('No picture:', err); toast(c.w.loadFail); } }
  },
  'cafe-again'() { roomAt = null; ui.cafe = null; render(); },
  'cafe-adult': () => 'follow',
  'cafe-in'(el) { room.act('signIn', el.dataset.value); },
  'cafe-out'() { ui.leaving = false; room.act('signOut'); },
  'cafe-leave'() { ui.leaving = true; render(); },
  'cafe-leave-no'() { ui.leaving = false; render(); },
  async 'cafe-leave-yes'() { if (await room.act('leave')) { ui.leaving = false; ui.saying = {}; render(); } },
  async 'cafe-send'() {
    const value = (id) => document.getElementById(id)?.value ?? '';
    ui.saying = { nick: value('cafe-nick'), text: value('cafe-text'), topic: value('cafe-topic') || 'question' };
    if (await room.act('send', { ...ui.saying, to: room.state.to })) { ui.saying = { nick: ui.saying.nick }; render(); }
  },
  'cafe-report'(el) { room.act('report', el.dataset.id); },
  'cafe-remove'(el) { room.act('remove', el.dataset.id); },
  'cafe-ok'(el) { room.act('decide', el.dataset.id, 'up'); },
  'cafe-no'(el) { room.act('decide', el.dataset.id, 'hidden'); },
  'cafe-open'(el) { room.act('setOpen', Boolean(el.dataset.value)); },
  'arr-kind'(el) { Object.assign(ui.arr, { kind: el.dataset.value, shown: STEP }); render(); },
  'arr-scope'(el) { Object.assign(ui.arr, { all: el.dataset.value === 'all', shown: STEP }); render(); },
  'arr-more'() {
    const from = ui.arr.shown;
    ui.arr.shown += STEP;
    render();
    // The reader goes on from the first new one, not from the button that moved.
    root.querySelectorAll('.arr .btn')[from]?.focus({ preventScroll: true });
  },
  'line-scope'(el) { Object.assign(ui.line, { all: el.dataset.value === 'all', shown: STOPS }); render(); },
  'line-more'() {
    const from = ui.line.shown;
    ui.line.shown += STOPS;
    render();
    root.querySelectorAll('.halt h2 a')[from]?.focus({ preventScroll: true });
  },
  link(el) {
    const { id } = el.dataset;
    const { [id]: kept, ...links } = state.links;
    const x = fresh?.items.find((i) => i.id === id);
    if (kept) { change({ ...state, links }); toast(talk(state.lang, state.her).trips.removed(kept.title), () => ({ ...state, links: { ...state.links, [id]: kept } })); }
    else if (x) change({ ...state, links: { ...links, [id]: { title: x.title, org: x.org, url: x.official ?? x.url, ...(x.closes && { closes: x.closes }) } } });
  },
  hide(el) {
    const { id } = el.dataset;
    const before = state;
    const hidden = !state.mine[id]?.hidden;
    change(hide(state, id, hidden));
    if (hidden) toast(talk(state.lang, state.her).station.didHide(programmes.find((p) => p.id === id).city[state.lang]), () => undoHide(state, before, id));
  },
  unhide(el) { change(hide(state, el.dataset.id, false)); },
  whatsapp() { open(`https://wa.me/?text=${encodeURIComponent(invitation(context().result))}`, '_blank', 'noopener'); },
  'copy-link'() { copy(addressOf(context().result.programme)); },
  print() { printPage(document.title); },
  applying() { setTimeout(() => change(mark(state, context().result.programme.id, { saved: true })), 0); return 'follow'; },
  remove(el) {
    const { id } = el.dataset;
    const before = state.mine[id];
    const { stage, applied, ...rest } = before;
    change({ ...state, mine: { ...state.mine, [id]: { ...rest, saved: false } } });
    toast(talk(state.lang, state.her).trips.removed(programmes.find((p) => p.id === id).city[state.lang]), () => ({ ...state, mine: { ...state.mine, [id]: before } }));
  },
  calendar(el) { giveCalendar(context().results.filter((r) => r.programme.id === el.dataset.id)); },
  'calendar-all'() { giveCalendar(context().results.filter((r) => state.mine[r.programme.id]?.saved && stageOf(state.mine[r.programme.id]) === 'papers' && r.programme.deadline && !r.gone)); },
  async notify() {
    const answer = await askToNotify();
    if (answer !== 'granted') toast(context().w.notifyNo);
    shareWithWorker(state, programmes);
    render();
  },
  'copy-letter'() { const t = document.getElementById('letter'); copy(`${t.dataset.subject}\n\n${t.value}`); },
  mail(el) { const t = document.getElementById('letter'); location.href = `mailto:${el.dataset.to}?subject=${encodeURIComponent(t.dataset.subject)}&body=${encodeURIComponent(t.value)}`; },
  'own-ai'() { copy(questionText()); },
  async 'ask-ai'() {
    const { w } = context();
    if (!document.getElementById('question').value.trim()) { document.getElementById('question').focus(); return; }
    const body = JSON.stringify({ text: questionText() });
    Object.assign(ui, { reply: w.thinking, replied: false });
    render();
    try {
      const res = await fetch('../api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body });
      if (!res.ok) throw new Error(res.status);
      Object.assign(ui, { reply: (await res.json()).answer, replied: true });
    } catch { ui.reply = w.askFail; }
    render();
  },
  async wrong() {
    const { result, w } = context();
    const p = result.programme;
    try {
      if (!ui.server) throw new Error('no server');
      const res = await fetch('../api/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ programme: p.id, verdict: result.verdict, unclear: result.rules.filter((r) => r.state !== 'met').map((r) => r.rule.id ?? r.rule.kind) }) });
      if (!res.ok) throw new Error(res.status);
      toast(w.wrongSent);
    } catch { await copy(`${SETTINGS.name.en}: ${p.name.en} (${p.id}), ${result.verdict}, ${p.checked}, ${p.apply}`); toast(w.wrongCopy); }
  },
  edit() { startEdit(state.card); ui.status = ''; render(); scrollTo(0, 0); },
  'cancel-edit'() { Object.assign(ui, { editing: false, status: '' }); if (route().id) location.hash = '#/card'; else render(); },
  wipe() { ui.wiping = true; render(); root.querySelector('[data-key="wipe-no"]').focus(); },
  'forget-cv'() { change({ ...state, about: null }); toast(context().t.opinion.forgot); },
  'wipe-no'() { ui.wiping = false; render(); },
  async 'wipe-yes'() {
    wipe();
    await forget();
    Object.assign(ui, { wiping: false, editing: false, draft: {}, found: [], status: '', question: '', reply: '' });
    location.hash = '#/start';
    change({ ...structuredClone(EMPTY), lang: state.lang, look: state.look });
  },
  async 'copy-card'() {
    const c = context();
    const { cardPicture } = await import('./ui/files.js');
    const { data, whole } = copyOf(state, (d) => packCard(d).length);
    try {
      await download(await cardPicture({ data, title: cardTitle(c), brand: SETTINGS.name[state.lang], rows: cardRows(c), note: c.w.copyKeep, rtl: state.lang === 'ar' }), 'my-card.png');
      if (!whole) toast(c.t.card.noNotes);
    } catch (err) {
      console.warn('No copy made:', err);
      toast(c.t.card.copyFail);
    }
  },
  async install() { const p = ui.installer; ui.installer = null; await p.prompt(); render(); },
};

function questionText() {
  const c = context();
  const topic = topicsOf(c).find((t) => t.key === c.topic) ?? topicsOf(c)[0];
  const typed = document.getElementById('question').value.trim();
  ui.question = typed;
  return questionForAi({ programme: c.result.programme, card: state.card, result: c.result, lang: state.lang, question: typed || (topic?.paper ? `How do I get this paper ready: ${topic.name}?` : 'What should I do first?') });
}

root.addEventListener('click', (e) => {
  // Pressing the tab you are already on takes you back to its top, as phones do.
  const tab = e.target.closest('.nav a, .brand');
  if (tab && !e.ctrlKey && !e.metaKey && !e.shiftKey && tab.hash === (location.hash || '#/station')) { e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
  const el = e.target.closest('[data-do]');
  if (!el || el.matches('select')) return;
  if (el.tagName === 'A' && (e.ctrlKey || e.metaKey || e.shiftKey)) return;
  if (ACTIONS[el.dataset.do]?.(el) !== 'follow' && el.tagName === 'A') e.preventDefault();
});

root.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.id === 'cafe-adult') { ui.adult = el.checked; render(); }
  else if (el.dataset.do === 'sort') change({ ...state, sort: el.value });
  else if (el.dataset.do === 'line-country') { Object.assign(ui.line, { country: el.value, shown: STOPS }); render(); }
  else if (el.dataset.do === 'verdict') change({ ...state, filters: { ...EMPTY_FILTERS, ...state.filters, verdicts: el.value ? [el.value] : [] } });
  else if (el.dataset.do === 'stage') {
    change(setStage(state, el.dataset.id, el.value));
    if (el.value === 'accepted') toast(talk(state.lang, state.her).trips.hooray(programmes.find((p) => p.id === el.dataset.id).city[state.lang]));
  }
  else if (el.name === 'level' && el.form?.id === 'cardform') {
    const was = ui.draft.level;
    keepTyping();
    // The year someone finishes school is not the year they finish university.
    if ([was, el.value].includes('school') && was !== el.value) delete ui.draft.finish;
    render();
  } else if (['major', 'study', 'nationality', 'noprep'].includes(el.name) && el.form?.id === 'cardform') { keepTyping(); render(); }
  else if (el.id === 'cvhere' && el.files[0]) await readAbout(el.files[0]);
  else if (el.id === 'cvfile' && el.files[0]) await takeCv(el.files[0]);
  else if (el.id === 'copyfile' && el.files[0]) await takeCopy(el.files[0]);
});
root.addEventListener('input', ({ target }) => {
  if (target.id === 'question') ui.question = target.value;
  if (/^cafe-(nick|text|topic)$/.test(target.id)) ui.saying = { ...ui.saying, [target.id.slice(5)]: target.value };
  if (target.id === 'note') { state = setNote(state, target.dataset.id, target.value); kept = save(state); }
  if (target.id === 'find-ad') { Object.assign(ui.arr, { text: target.value.slice(0, 60), shown: STEP }); draw(document.getElementById('arrivals'), arrivalList(context())); }
  if (target.id === 'find-line') { Object.assign(ui.line, { text: target.value.slice(0, 60), shown: STOPS }); draw(document.getElementById('line'), lineList(context())); }
  if (target.id === 'find') {
    state = { ...state, filters: { ...EMPTY_FILTERS, ...state.filters, text: target.value.slice(0, 60) } };
    kept = save(state);
    draw(document.getElementById('results'), stationResults(context()));
  }
});

// A drawer is filled when it opens. The event does not bubble, so it is caught on its way down.
root.addEventListener('toggle', ({ target: d }) => { const { key } = d.dataset; if (!key || !d.matches('.fold,.more') || d.open === ui.opened.has(key)) return; if (!d.open) { ui.opened.delete(key); return; } ui.opened.add(key); const at = document.getElementById('results'); if (at) draw(at, stationResults(context())); }, true);
const closePanels = (except) => { for (const d of root.querySelectorAll('.seg[open]')) if (d !== except) d.open = false; };
addEventListener('pointerdown', (e) => closePanels(e.target.closest?.('.seg')));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && e.target.type === 'search' && e.target.value) { e.preventDefault(); e.target.value = ''; e.target.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (e.key === 'Escape') { const open = root.querySelector('.seg[open]'); if (open) { open.open = false; open.querySelector('summary').focus(); } }
  const typing = e.target.closest?.('input, textarea, select');
  const box = document.getElementById('find') ?? document.getElementById('find-ad') ?? document.getElementById('find-line');
  if (e.key === '/' && !typing && box) { e.preventDefault(); box.focus(); box.select(); }
});
addEventListener('scroll', () => { if (!last) return; if (last.startsWith('station')) { if (route().screen === 'station') stationAt = scrollY; } else if (last === `${route().screen}/${route().id ?? ''}`) leftAt.set(last, scrollY); }, { passive: true });
addEventListener('offline', () => toast(talk(state.lang, state.her).offline));
addEventListener('online', () => toast(talk(state.lang, state.her).online));

async function takeCv(file) {
  const { w } = context();
  if (ui.editing || !state.card) keepTyping(); else startEdit(state.card);
  ui.status = w.reading;
  render();
  try {
    const { fileText } = await import('./ui/files.js');
    const read = readCv(await fileText(file));
    const { papers, about, ...fields } = read;
    state = { ...state, about };
    kept = save(state);
    const typed = Object.fromEntries(Object.entries(ui.draft).filter(([, v]) => v !== undefined && v !== ''));
    ui.draft = { ...typed, ...fields, papers: { ...ui.draft.papers, ...papers } };
    ui.found = Object.keys(fields);
    ui.status = w.readDone(ui.found.length);
  } catch (err) {
    console.warn('CV not read:', err);
    ui.status = w.readFail;
  }
  render();
}

/** On a ride's page only what the CV shows is read. The answers on the card stay as the student gave them. */
async function readAbout(file) {
  const { t } = context();
  toast(t.opinion.reading);
  try {
    const { fileText } = await import('./ui/files.js');
    const { about } = readCv(await fileText(file));
    change({ ...state, about, card: { ...state.card, papers: { ...state.card.papers, cv: true } } });
    toast(t.opinion.done);
  } catch (err) {
    console.warn('CV not read:', err);
    toast(t.opinion.fail);
  }
}

async function takeCopy(file) {
  const { w } = context();
  try {
    const { readPicture } = await import('./ui/files.js');
    const back = cleanSaved(await readPicture(file), programmes.map((p) => p.id));
    if (!back) throw new Error('no card');
    Object.assign(ui, { editing: false, draft: {}, status: '' });
    if (route().screen === 'start') { stopAsking(); state = { ...state, ...back, draft: null }; location.hash = '#/station'; }
    change({ ...state, ...back, draft: null });
    toast(w.restoreOk);
  } catch { toast(w.restoreBad); }
}

root.addEventListener('submit', (e) => {
  // The ticket window has a form of its own.
  if (e.target.id !== 'cardform') return;
  e.preventDefault();
  const { card, errors } = cardFrom(formValues());
  if (errors.length) {
    keepTyping();
    ui.errors = errors;
    render();
    toast(context().w.fixThese);
    document.getElementById(`bad-${errors[0]}`)?.scrollIntoView({ block: 'center' });
    return;
  }
  Object.assign(ui, { editing: false, draft: {}, found: [], errors: [], status: '' });
  // Coming from one ride's missing answer goes back to that ride; otherwise on to the station.
  const back = cameFrom || '#/station';
  state = { ...state, card };
  location.hash = back;
  change(state);
});

history.replaceState({ here: true }, '');
addEventListener('hashchange', (e) => {
  // A page we have marked before was reached with the back or forward button, not with a link.
  cameBack = Boolean(history.state?.here);
  if (!cameBack) history.replaceState({ here: true }, '');
  const old = new URL(e.oldURL).hash;
  // Someone who left a ride to answer a question wants that ride back afterwards.
  if (['card', 'start'].includes(route().screen) && !/^#\/(card|start)/.test(old)) cameFrom = /^#\/(check|with)\//.test(old) ? old : '';
  const { screen, id } = route();
  if (screen !== 'card') Object.assign(ui, { editing: false, wiping: false, status: '' });
  else if (id && state.card && !ui.editing) startEdit(state.card);
  if (last && !last.endsWith(`/${id ?? ''}`)) ui.reply = '';
  render();
});
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ui.installer = e; if (route().screen === 'card') { keepTyping(); render(); } });

/** Our own copy first. In the phone app, today's copy from the site takes its place when it arrives. */
async function readList(name, part = name) {
  const [here, away] = placesOf({ file: `${name}.json`, site: SETTINGS.url, inPhone: phone() });
  const res = await fetch(here);
  if (!res.ok) throw new Error(res.status);
  const ours = await res.json();
  if (!away) return ours;
  const wait = new Promise((done) => setTimeout(done, 2000, null));
  return await Promise.race([newer(ours, away, fetch, part), wait]) ?? ours;
}

let drawn = false;
let adsIn = null;
async function getProgrammes() {
  failed = false;
  try {
    const [list, lines] = await Promise.all([readList('programmes'), getLines()]);
    main = onShow(list.programmes);
    programmes = [...list.programmes, ...expand(list.programmes, lines)];
    if (state.filters) state.filters = cleanFilters(state.filters, programmes);
    if (route().screen === 'card' && route().id && state.card) startEdit(state.card);
  } catch { failed = true; }
  // The day's ads usually land with the list. A short wait for them saves a slow phone drawing the whole station twice.
  if (programmes) await Promise.race([adsIn, new Promise((go) => setTimeout(go, 150))]);
  drawn = true;
  render();
  if (!programmes) return;
  watchPhone({ phone: phone(), tell: tellNewer });
  shareWithWorker(state, programmes);
  const shown = await showDue(state, programmes);
  if (shown.length) { state = { ...state, reminded: [...state.reminded, ...shown] }; kept = save(state); }
}

/** The lines are a bonus too: without them, each stays the single programme it was. */
const getLines = () => readList('families').then((x) => x.families, (err) => { console.warn('No lines:', err); return []; });

/** What we left out is read only by someone who asks for it. */
let askedChecked = false;
async function getChecked() {
  if (askedChecked) return;
  askedChecked = true;
  try { ui.checked = await readList('checked'); render(); } catch (err) { askedChecked = false; console.warn('No list of what was left out:', err); }
}

/** The robot's list is a bonus: the station opens without it. */
async function getFresh() {
  try {
    fresh = await readList('fresh', 'items');
    if (drawn && programmes && ['station', 'arrivals'].includes(route().screen)) render();
  } catch (err) { console.warn('No new ads:', err); }
}

/** The small server is optional: without it, the app hides the built-in AI and copies reports instead. */
async function findServer() {
  if (!SETTINGS.server) return;
  try {
    const res = await fetch('../api/health');
    ui.server = res.ok && (await res.json()).ok === true;
    if (ui.server && route().screen === 'ask') render();
  } catch { ui.server = false; }
}

winter = dressWinter({ lang: state.lang, her: state.her, choice: state.snow, onTip: (words) => toast(words), host: () => {
  // He crosses over the station only, above whatever is drawn there, so a redraw never cuts his flight.
  const yard = route().screen === 'station' && document.querySelector('.yard');
  if (!yard) return null;
  const sky = document.getElementById('sky') ?? Object.assign(document.createElement('div'), { id: 'sky' });
  sky.style.height = `${yard.getBoundingClientRect().bottom + scrollY}px`;
  document.body.append(sky);
  return sky;
} });
snowing = winter.on;
wind(() => { if (programmes && tick(root.querySelectorAll('[data-until]'), state.lang)) render(); });
adsIn = getFresh();
getProgrammes();
findServer();
if ('serviceWorker' in navigator && !phone()) {
  watchCopy({ worker: navigator.serviceWorker, page: window, tell: (go) => tellNewer('new', go), reload: () => location.reload() });
  navigator.serviceWorker.register('../sw.js').then((sw) => {
    // A page left open for days looks for a newer copy when someone comes back to it.
    let looked = Date.now();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - looked > 3600e3) { looked = Date.now(); sw.update().catch(() => {}); } });
  }, (err) => console.warn('No offline copy:', err));
}
