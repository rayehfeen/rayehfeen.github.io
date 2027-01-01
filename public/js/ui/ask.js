// The ticket window: a few questions, one at a time. The same window stands on the website and in the app.
import { html, draw } from './dom.js';
import { talk } from './talk.js';
import { LANGS, langName, num, shortDate, monthName, yearShort } from './words.js';
import { scene } from './scenes.js';
import { busFront } from './art.js';
import { REQUIRED, stepsFor, pickStand, isAnswered, canPass, nextStep, prevStep, finish, fillFromCv, stillPossible, signs, pickNationality } from '../core/ask.js';
import { HIDDEN, REGIONS } from '../core/browse.js';
import { STANDS, linesFor, standOf } from '../core/lines.js';
import { MAJOR_GROUPS, MAJORS, findMajors } from '../core/majors.js';
import { countryList, countryName } from '../core/countries.js';
import { readNumber } from '../core/mine.js';
import { yearsOf, keyOf, withYear, follow, canSkipPrep, hasInternship, schoolYears } from '../core/years.js';

const NEAR = ['EG', 'SD', 'PS', 'SY', 'JO', 'SA', 'YE', 'MA'];
const REGION_PICTURE = { europe: 'holland', arab: 'redsea', asia: 'tokyo', america: 'washington', africa: 'capetown' };
const AGES = [13, 14, 15, 16, 17, 18, 19, 20];
const DONE_LEVELS = ['graduate', 'master', 'mastered', 'phd'];

const tile = (c, { type = 'checkbox', name, value, on, title, note, picture, cls = '' }) => html`<label class="tile ${cls}"><input type="${type}" name="${name}" value="${value}" data-key="${name}-${value}" ${on ? html`checked` : ''}>${picture && html`<span class="tile-pic">${picture}</span>`}<span class="tile-t">${title}</span>${note && html`<span class="tile-n">${note}</span>`}</label>`;
const years = (from, to) => Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from + (to > from ? i : -i));
const plainYear = (y, lang) => num(y, lang).replace(/[٬,]/g, '');

export function majorList(c) {
  const { t, lang, draft, ui } = c;
  const now = draft.card.major;
  const pick = ([id, ar, en]) => tile(c, { type: 'radio', name: 'major', value: id, on: id === now, title: lang === 'ar' ? ar : en, cls: 'mini' });
  if (ui.find.trim()) {
    const hits = findMajors(ui.find);
    return html`<div class="tiles">${hits.length ? hits.slice(0, 12).map(pick) : pick(['other', 'تخصص تاني', 'Another major'])}</div>${!hits.length && html`<p class="note">${t.major.none}</p>`}`;
  }
  const open = ui.group ?? MAJOR_GROUPS.findIndex(([, , list]) => list.some(([id]) => id === now));
  return html`<div class="groups">${MAJOR_GROUPS.map(([ar, en, list], i) => html`<div class="group"><button type="button" class="group-b" data-ask="group" data-group="${i}" data-key="group-${i}" aria-expanded="${String(open === i)}">${lang === 'ar' ? ar : en}</button>${open === i && html`<div class="tiles">${list.map(pick)}</div>`}</div>`)}</div>`;
}

const QUESTIONS = {
  goal(c) {
    const { t, draft } = c;
    const stand = standOf(draft.card);
    const lines = linesFor(draft.card);
    return html`<div class="tiles three stands">${STANDS.map((k) => tile(c, { type: 'radio', name: 'stand', value: k, on: stand === k, title: t.goal.stands[k][0], note: t.goal.stands[k][1], cls: 'stand' }))}</div>
      ${stand && html`<fieldset><legend>${t.goal.lines} <small>${t.goal.many}</small></legend><div class="tiles pics lines">${lines.map((k) => tile(c, { name: 'goal', value: k, on: draft.goals.includes(k), title: c.all.kinds[k], note: t.goal.notes[k], cls: `big k-${k}` }))}${tile(c, { name: 'goal-all', value: 'all', on: lines.every((k) => draft.goals.includes(k)), title: t.goal.all, cls: 'big unsure' })}</div></fieldset>`}`;
  },
  level(c) {
    const { t, lang, draft: { card }, today } = c;
    const y = today.getUTCFullYear();
    const chips = (label, name, list, now, say, more) => html`<fieldset><legend>${label}${more && html` <small>${more}</small>`}</legend><div class="tiles nums tight">${list.map((v) => tile(c, { type: 'radio', name, value: v, on: String(now) === String(v), title: say(v), cls: 'mini' }))}</div></fieldset>`;
    if (card.level === 'school') {
      const classes = schoolYears(today);
      return html`<div class="tiles pics">${classes.map((v, i) => [v, t.level.classes[i]]).reverse().map(([v, title]) => tile(c, { type: 'radio', name: 'finish', value: v, on: card.finish === v, title, note: t.level.classOf(v), cls: 'mini' }))}</div>
        ${chips(t.level.age, 'age', AGES, card.age, (v) => num(v, lang))}`;
    }
    return html`${DONE_LEVELS.includes(card.level) && html`<div class="tiles">${DONE_LEVELS.filter((k) => !HIDDEN.includes(k) || card.level === k).map((k) => tile(c, { type: 'radio', name: 'level', value: k, on: card.level === k, title: t.level.options[k], cls: 'mini' }))}</div>`}
      ${card.level === 'bachelor' && chips(t.level.year, 'year', yearsOf(card), keyOf(card), (k) => yearShort(k, lang))}
      ${card.level === 'bachelor' && canSkipPrep(card) && tile(c, { name: 'noprep', value: 'on', on: card.prep === false, title: t.level.noPrep, cls: 'small wide' })}
      ${['bachelor', 'master'].includes(card.level) && chips(t.level.finish, 'finish', years(y + (today.getUTCMonth() > 6 ? 1 : 0), y + (card.level === 'master' ? 4 : 7)), card.finish, (v) => plainYear(v, lang), card.level === 'bachelor' && hasInternship(card) && t.level.withIntern)}
      ${['graduate', 'mastered'].includes(card.level) && html`<label class="field"><span>${t.level.graduated}</span><select name="graduated" data-key="graduated"><option value="">${t.level.pick}</option>${years(y, y - 25).map((v) => html`<option value="${v}" ${card.graduated?.startsWith(String(v)) ? html`selected` : ''}>${plainYear(v, lang)}</option>`)}</select></label>`}
      ${['graduate', 'mastered'].includes(card.level) && card.graduated && html`<label class="field"><span>${t.level.month}</span><select name="graduatedMonth" data-key="graduatedMonth"><option value="">${t.level.anyMonth}</option>${years(1, 12).map((m) => { const v = String(m).padStart(2, '0'); return html`<option value="${v}" ${card.graduated.slice(5) === v ? html`selected` : ''}>${monthName(m, lang)}</option>`; })}</select></label>`}`;
  },
  major(c) {
    const { t, lang, draft: { card }, ui } = c;
    return html`<label class="field"><span class="sr">${t.major.q}</span><input type="search" name="find" data-key="find" autocomplete="off" placeholder="${t.major.find}" value="${ui.find}"></label>
      ${card.major && html`<p class="picked">${t.major.picked}: <strong>${MAJORS.get(card.major)[lang]}</strong></p>`}<div id="majors">${majorList(c)}</div>`;
  },
  home(c) {
    const { t, lang, draft: { card } } = c;
    const { arab, rest } = countryList(lang);
    const option = (now) => ([v, name]) => html`<option value="${v}" ${now === v ? html`selected` : ''}>${name}</option>`;
    const all = (name, now) => html`<select name="${name}" data-key="${name}"><option value="">${t.home.choose}</option>${arab.map(option(now))}<option disabled>──────</option>${rest.map(option(now))}</select>`;
    return html`<fieldset><legend>${t.home.nationality}</legend><div class="tiles nums">${NEAR.map((k) => tile(c, { type: 'radio', name: 'nation', value: k, on: card.nationality === k, title: countryName(k, lang), cls: 'mini' }))}</div></fieldset>
      <label class="field"><span>${t.home.more}</span>${all('nationality', card.nationality)}</label>
      <label class="field"><span>${t.home.study}</span>${all('study', card.study)}</label>`;
  },
  grade(c) {
    const { t, lang, draft: { card }, ui } = c;
    const mode = ui.scale ?? String(card.gpa?.scale ?? usual(card));
    return html`<fieldset><legend>${t.grade.scale}</legend><div class="tiles nums">${Object.entries(t.grade.scales).map(([k, title]) => tile(c, { type: 'radio', name: 'scale', value: k, on: mode === k, title, cls: 'mini' }))}</div></fieldset>
      ${mode === 'word' ? html`<fieldset><legend>${t.grade.value}</legend><div class="tiles nums">${[85, 75, 65, 50].map((k) => tile(c, { type: 'radio', name: 'gradeword', value: k, on: card.gpa?.scale === 100 && card.gpa.value === k, title: t.grade.words[k], cls: 'mini' }))}</div></fieldset>${card.gpa && html`<p class="note">${t.grade.wordNote(card.gpa.value)}</p>`}`
    : html`<label class="field"><span>${t.grade.value}</span><input type="text" inputmode="decimal" name="gpa" data-key="gpa" autocomplete="off" placeholder="${{ 4: num(3.4, lang), 5: num(4.2, lang), 100: num(82, lang) }[mode]}" value="${ui.gpa ?? (card.gpa ? num(card.gpa.value, lang) : '')}" ${ui.badGpa ? html`aria-invalid="true" aria-describedby="badgpa"` : ''}></label>${ui.badGpa && html`<p class="warn" id="badgpa" role="alert">${t.grade.bad}</p>`}`}`;
  },
  languages: (c) => html`<div class="tiles nums">${Object.keys(LANGS).map((l) => tile(c, { name: 'languages', value: l, on: c.draft.card.languages?.includes(l), title: langName(l, c.lang), cls: 'mini' }))}</div>`,
  place: (c) => html`<div class="tiles pics">${REGIONS.map((r) => tile(c, { name: 'regions', value: r, on: c.draft.regions.includes(r), title: c.all.regions[r], picture: scene(REGION_PICTURE[r]), cls: 'pic' }))}${tile(c, { name: 'anywhere', value: 'any', on: c.draft.anywhere, title: c.t.place.any, picture: scene('un'), cls: 'pic' })}</div>`,
  money: (c) => html`<div class="tiles">${Object.entries(c.t.money.options).map(([k, [title, note]]) => tile(c, { type: 'radio', name: 'money', value: k, on: c.draft.money === k, title, note, cls: 'row' }))}</div>`,
};

const leftOf = ({ draft, programmes, today }) => (programmes ? stillPossible(programmes, draft, today).length : null);
/** The line under the window. Empty until the programmes have arrived. */
export function counterText(c) {
  const { ask: t } = talk(c.lang, c.her);
  const left = leftOf(c);
  return left === null ? '' : c.draft.goals.length ? t.left(left) : t.waiting(left);
}

/** The window as HTML, so the website can print the first question before any code runs. */
export function askView({ draft, lang, her, programmes, today, ui }) {
  const all = talk(lang, her);
  const t = all.ask;
  const c = { t, all, draft, lang, her, today, ui };
  const steps = stepsFor(draft);
  const at = steps.indexOf(draft.step);
  const head = draft.step === 'level' ? t.level.by[standOf(draft.card)] : { ...t[draft.step], ...(draft.step === 'major' && standOf(draft.card) === 'done' && { q: t.major.was }) };
  const answered = isAnswered(draft.step, draft);
  // Nothing is picked yet: the three answers are the buttons, and a bar under them would only cover them.
  const blank = draft.step === 'goal' && !standOf(draft.card);
  const left = leftOf({ draft, programmes, today });
  const last = nextStep(draft, draft.step) === null;
  const reachable = (s) => steps.slice(0, steps.indexOf(s)).every((x) => canPass(x, draft));
  return html`<div class="booth" lang="${lang}"><div class="awning" aria-hidden="true"></div><p class="booth-name"><span>${t.booth}</span>${lang === 'ar' && html`<span class="voice" role="group" aria-label="${t.voice}">${[[false, t.him], [true, t.herS]].map(([v, name]) => html`<button type="button" data-ask="her" data-her="${String(v)}" data-key="her-${String(v)}" aria-pressed="${String(her === v)}">${name}</button>`)}</span>`}</p>
  <ol class="stops">${steps.map((s, i) => html`<li class="${i === at ? 'now' : isAnswered(s, draft) ? 'done' : ''}"><button type="button" data-ask="go" data-step="${s}" data-key="stop-${s}" aria-label="${t.stops[s]}" ${i === at ? html`aria-current="step"` : ''} ${reachable(s) ? '' : html`disabled`}><i aria-hidden="true"></i><span>${t.stops[s]}</span></button></li>`)}</ol>
  <form class="window" id="askform" novalidate><div class="window-in">
    <p class="nth">${t.of(at + 1, steps.length)}</p><h2 id="askq" tabindex="-1">${head.q}</h2><p class="why">${head.why}</p>
    ${QUESTIONS[draft.step](c)}
    ${(draft.step === 'major' || (draft.step === 'goal' && !standOf(draft.card))) && html`<label class="cvline"><svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26"><path d="M6 3h9l4 4v14H6zM12 17v-7M8.5 13 12 9.5 15.5 13" fill="none" stroke="currentColor" stroke-width="2.2"/></svg><span><b>${t.cv}</b><small>${t.cvNote}</small></span><input class="sr" type="file" name="cv" data-key="cv" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>`}
    ${ui.status && html`<p class="warn" role="status">${ui.status}</p>`}</div>
    ${!blank && html`<div class="window-foot">${prevStep(draft, draft.step) && html`<button type="button" class="btn line" data-ask="back" data-key="ask-back">${t.back}</button>`}<button class="btn ${last ? 'go' : ''}" type="submit" data-key="ask-next">${last ? t.done : answered || REQUIRED.includes(draft.step) ? t.next : t.skip}</button></div>`}
  </form>
  <p class="counter ${left === 0 ? 'none' : ''}" role="status">${counterText({ draft, lang, her, programmes, today })}${left === 0 && html`<small>${t.zero}</small>`}</p><button type="button" class="skipall" data-ask="skip-all" data-key="skip-all">${t.skipAll}</button></div>`;
}

/** Microbuses waiting for the answers: question marks first, real places once they mean something. */
export function rankView({ draft, lang, her, programmes, today, many = 4 }) {
  const known = programmes ? signs(programmes, draft, today, many) : [];
  const { maybe } = talk(lang, her).ask;
  return html`${Array.from({ length: many }, (_, i) => {
    const p = known[i]?.programme;
    const plate = p ? p.deadline ? shortDate(p.deadline, lang) : '' : '';
    return html`<div class="busat ${p ? 'known' : ''}">${p && html`<span class="sr">${maybe}: ${p.city[lang]}</span>`}${busFront({ sign: p ? p.city[lang] : lang === 'ar' ? '؟' : '?', plate, lang, paint: i })}</div>`;
  })}`;
}

/** Schools here mark out of a hundred, and most universities out of four. */
const usual = (card) => (card.level === 'school' ? 100 : 4);
export const freshUi = () => ({ find: '', group: null, scale: null, gpa: null, badGpa: false, status: '' });

/**
 * @param root  where the window goes
 * @param given { draft, lang, her, programmes, onDraft(draft), onHer(her), onAbout(what the CV shows), onDone({ card, filters }), onSkip() }
 */
export function mountAsk(root, given) {
  const c = { ...given, today: new Date(), ui: freshUi() };
  const render = () => { draw(root, askView(c)); };
  const set = (draft) => { c.draft = draft; c.onDraft(draft); };
  const card = (changes) => {
    const next = { ...c.draft.card, ...changes };
    for (const k of Object.keys(changes)) if (changes[k] === undefined || changes[k] === '') delete next[k];
    set({ ...c.draft, card: follow(c.draft.card, next) });
  };
  const goTo = (step) => {
    Object.assign(c.ui, { find: '', gpa: null, scale: null, badGpa: false, group: null });
    if (step !== 'level' && step !== 'major') c.ui.status = '';
    set({ ...c.draft, step });
    render();
    const title = root.querySelector('#askq');
    title.focus({ preventScroll: true });
    if (root.getBoundingClientRect().top < 0 || title.getBoundingClientRect().top > innerHeight * 0.7) root.scrollIntoView({ block: 'start' });
  };
  const forward = () => {
    if (!canPass(c.draft.step, c.draft)) { c.ui.status = talk(c.lang, c.her).ask.need; render(); return; }
    if (c.draft.step === 'grade' && c.ui.badGpa) { render(); root.querySelector('[name=gpa]').focus(); return; }
    c.ui.status = '';
    const step = nextStep(c.draft, c.draft.step);
    if (step) goTo(step); else c.onDone(finish(c.draft));
  };

  const CHANGED = {
    stand(el) { set(pickStand(c.draft, el.value)); },
    goal(el) { const { goals } = c.draft; set({ ...c.draft, goals: linesFor(c.draft.card).filter((k) => (k === el.value ? el.checked : goals.includes(k))) }); },
    'goal-all'(el) { set({ ...c.draft, goals: el.checked ? [...linesFor(c.draft.card)] : [] }); },
    level(el) { card({ level: el.value }); },
    year(el) { set({ ...c.draft, card: withYear(c.draft.card, el.value) }); },
    noprep(el) { card({ prep: !el.checked }); },
    finish(el) { card({ finish: Number(el.value) }); },
    age(el) { card({ age: Number(el.value) }); },
    graduated(el) { const month = c.draft.card.graduated?.slice(5); card({ graduated: el.value && month ? `${el.value}-${month}` : el.value }); },
    graduatedMonth(el) { const y = c.draft.card.graduated.slice(0, 4); card({ graduated: el.value ? `${y}-${el.value}` : y }); },
    major(el) { card({ major: el.value }); if (c.byTouch) { forward(); return false; } },
    nation(el) { set(pickNationality(c.draft, el.value)); },
    nationality(el) { set(pickNationality(c.draft, el.value)); },
    study(el) { set({ ...c.draft, studySet: Boolean(el.value) }); card({ study: el.value }); },
    scale(el) { c.ui.scale = el.value; c.ui.gpa = null; c.ui.badGpa = false; card({ gpa: undefined }); },
    gradeword(el) { card({ gpa: { value: Number(el.value), scale: 100 } }); },
    languages(el) { const now = c.draft.card.languages ?? []; card({ languages: Object.keys(LANGS).filter((l) => (l === el.value ? el.checked : now.includes(l))) }); },
    regions(el) { const { regions } = c.draft; set({ ...c.draft, anywhere: false, regions: REGIONS.filter((r) => (r === el.value ? el.checked : regions.includes(r))) }); },
    anywhere(el) { set({ ...c.draft, anywhere: el.checked, regions: [] }); },
    money(el) { set({ ...c.draft, money: el.value }); },
  };
  const TYPED = {
    find(el) { c.ui.find = el.value; draw(root.querySelector('#majors'), majorList({ ...c, t: talk(c.lang, c.her).ask })); },
    gpa(el) {
      c.ui.gpa = el.value;
      const scale = Number(c.ui.scale ?? c.draft.card.gpa?.scale ?? usual(c.draft.card));
      const value = readNumber(el.value);
      const ok = value > 0 && value <= scale;
      c.ui.scale = String(scale);
      c.ui.badGpa = Boolean(el.value.trim()) && !ok;
      card({ gpa: ok ? { value, scale } : undefined });
      // Only the button and the count change while someone is typing.
      root.querySelector('.counter').textContent = counterText(c);
      root.querySelector('[data-key="ask-next"]').textContent = isAnswered('grade', c.draft) || el.value.trim() ? talk(c.lang, c.her).ask.next : talk(c.lang, c.her).ask.skip;
    },
  };
  const PRESSED = {
    back: () => goTo(prevStep(c.draft, c.draft.step)),
    go: (el) => goTo(el.dataset.step),
    group(el) { const g = Number(el.dataset.group); c.ui.group = el.getAttribute('aria-expanded') === 'true' ? -1 : g; render(); },
    'skip-all'() { c.onSkip(); },
    her(el) { c.her = el.dataset.her === 'true'; c.onHer(c.her); render(); },
  };

  async function takeCv(file) {
    const { ask: t } = talk(c.lang, c.her);
    c.ui.status = t.reading;
    render();
    try {
      const [{ fileText }, { readCv }] = await Promise.all([import('./files.js'), import('../core/cv.js')]);
      const before = c.draft.fromCv.length;
      const read = readCv(await fileText(file));
      c.onAbout?.(read.about);
      set(fillFromCv(c.draft, read));
      c.ui.status = talk(c.lang, c.her).ask.read(c.draft.fromCv.length - before);
    } catch (err) {
      console.warn('CV not read:', err);
      c.ui.status = t.fail;
    }
    render();
  }

  const on = {
    pointerdown() { c.byTouch = true; },
    keydown() { c.byTouch = false; },
    click(e) { const el = e.target.closest('[data-ask]'); if (el) PRESSED[el.dataset.ask](el); },
    change(e) {
      const el = e.target;
      if (el.name === 'cv') { if (el.files[0]) takeCv(el.files[0]); return; }
      if (!CHANGED[el.name]) return;
      if (CHANGED[el.name](el) !== false) render();
    },
    input(e) { TYPED[e.target.name]?.(e.target); },
    submit(e) { e.preventDefault(); if (c.draft.step === 'major' && !c.draft.card.major && c.ui.find.trim()) { const [first] = findMajors(c.ui.find); if (first) card({ major: first[0] }); } forward(); },
  };
  for (const [name, f] of Object.entries(on)) root.addEventListener(name, f);
  render();
  return {
    update(changes) { Object.assign(c, changes); render(); },
    goal(kind, stand) { set({ ...pickStand(c.draft, stand), goals: [kind] }); goTo('goal'); },
    stop() { for (const [name, f] of Object.entries(on)) root.removeEventListener(name, f); },
  };
}
