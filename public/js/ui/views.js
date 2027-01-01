// The help for one ride, and the student card. Each takes the state and gives back HTML; nothing here changes anything.
import { html } from './dom.js';
import { title, say, text, cityOf, comma, icon } from './bits.js';
import { cardPapers } from '../core/mine.js';
import { num, className, shortDate, yearName, yearLong, LANGS, LEVELS, langName, levelName, paperName, paperHelp, ruleLine, manyYears, monthYear, monthName } from './words.js';
import { countryList, countryName } from '../core/countries.js';
import { MAJORS, MAJOR_GROUPS } from '../core/majors.js';
import { letterFor } from '../core/letters.js';
import { yearsOf, keyOf, canSkipPrep, hasInternship, schoolYears } from '../core/years.js';
import { busFront } from './art.js';

/* ---------- help with one ride ---------- */
export function topicsOf(c) {
  const r = c.result;
  const unclear = r.rules.filter((x) => x.state === 'ask');
  const uni = r.rules.find((x) => x.rule.id === 'agreement');
  const wanted = r.papers.filter((p) => p.state !== 'have');
  return [
    ...(unclear.length ? [{ key: 'rule', name: c.w.askThem, rule: (unclear.find((x) => x.rule.id !== 'agreement') ?? unclear[0]).rule }] : []),
    ...(uni ? [{ key: 'university', name: c.w.askUni }] : []),
    ...wanted.map((paper) => ({ key: paper.key, name: paperName(paper, c.lang), paper })),
  ];
}

function mail(c, kind, about, to) {
  const letter = letterFor(kind, { programme: c.result.programme, card: c.card ?? {}, lang: c.lang, her: c.her, ...about });
  const foreign = kind === 'programme';
  return html`<label class="picker"><span>${letter.subject}</span><textarea id="letter" rows="13" data-key="letter" data-subject="${letter.subject}" ${foreign ? html`dir="ltr" lang="en"` : ''}>${letter.body}</textarea></label>
    <p class="quiet">${c.w.blanks}</p>
    <div class="pair"><button class="btn" data-do="copy-letter" data-key="copy-letter">${c.w.copy}</button><button class="btn line" data-do="mail" data-to="${to ?? ''}" data-key="mail">${c.w.openMail}</button></div>`;
}

/** The emails and steps for one ride. It is opened from that ride and leads back to it. */
export function ridehelp(c) {
  const ride = c.result.programme;
  const top = title(c, c.w.help, comma(c, [cityOf(c, c.result), c.t.kinds[ride.kind], ride.what[c.lang]]), 'ridehelp');
  const topics = topicsOf(c);
  const topic = topics.find((t) => t.key === c.topic) ?? topics[0];
  const answer = () => {
    if (!topic) return html`<p>${(c.card ? c.w.allGood : c.t.all.askP)}</p>`;
    if (topic.key === 'university') return html`<h2>${topic.name}</h2>${mail(c, 'university', {})}`;
    if (topic.rule) return html`<h2>${topic.name}</h2><p>${say(c, ruleLine({ rule: topic.rule, state: 'ask' }, c.card, c.lang, c.her).what)}</p>${mail(c, 'programme', { rule: topic.rule }, c.result.programme.email)}`;
    const help = paperHelp(topic.paper, c.lang, c.her, c.card?.level === 'school');
    return html`<h2>${topic.name}</h2><p><strong>${c.w.whoGives}:</strong> ${help.who}${topic.paper.note && html`. ${text(c, topic.paper.note)}`}</p><ol>${help.steps.map((s) => html`<li>${s}</li>`)}</ol>
      ${topic.paper.id === 'letter' && mail(c, 'recommendation', { paper: topic.paper })}`;
  };
  return html`${top}<div class="wide helpfloor"><aside class="helpside">
    <p><a class="btn line" href="#/check/${ride.id}" data-key="help-back">${c.w.toRide}</a></p>
    ${topics.length > 0 && html`<nav class="topics" aria-label="${c.w.whatNeed}"><p><strong>${c.w.whatNeed}</strong></p>${topics.map((t) => html`<a class="topic" href="#/ask/${ride.id}/${t.key}" data-key="topic-${t.key}" ${t === topic ? html`aria-current="true"` : ''}>${t.name}</a>`)}</nav>`}
    <div class="driver">${busFront({ sign: cityOf(c, c.result), lang: c.lang, paint: 0 })}</div></aside>
    <div class="helpmain"><section class="answer">${answer()}</section>
    <section class="panelbox question"><label class="picker"><span>${c.w.askLabel}</span><input type="text" id="question" data-key="question" maxlength="300" placeholder="${c.w.askPlace}" value="${c.question ?? ''}"></label>
      ${c.server && html`<button class="btn go" data-do="ask-ai" data-key="ask-ai">${c.w.askSend}</button><p class="quiet">${c.w.agree}</p>`}
      ${c.reply && html`<div class="answer" role="status"><p>${c.reply}</p>${c.replied && html`<p class="quiet">${c.w.aiMark}</p>`}</div>`}
      <button class="btn line" data-do="own-ai" data-key="own-ai">${c.w.ownAi}</button><p class="quiet">${c.w.ownAiNote}</p></section></div>
  </div>`;
}

/* ---------- the student card ---------- */
export const cardTitle = (c) => {
  const k = c.card;
  const major = k.major && MAJORS.get(k.major)[c.lang];
  const at = k.level === 'bachelor' && k.year ? yearName(k.year, c.lang, k) : k.level === 'school' && className(k.finish, c.t.ask.level.classes, c.today) ? className(k.finish, c.t.ask.level.classes, c.today) : k.level && levelName(k.level, c.lang);
  return [at, major].filter(Boolean).join(c.lang === 'ar' ? '، ' : ', ') || c.w.card;
};
export function cardRows(c) {
  const k = c.card;
  const { q } = c.w;
  const date = (d) => d && shortDate(d, c.lang);
  const scale = (g) => (g.scale === 100 ? `${num(g.value, c.lang)}${c.lang === 'ar' ? '٪' : '%'}` : `${num(g.value, c.lang)} ${c.w.outOf} ${num(g.scale, c.lang)}`);
  const papers = Object.entries(k.papers ?? {}).reduce((n, [key, v]) => n + (key === 'letters' ? v : v ? 1 : 0), 0);
  const free = [k.freeFrom && `${c.w.from1} ${date(k.freeFrom)}`, k.freeTo && `${c.w.to1} ${date(k.freeTo)}`].filter(Boolean).join(' ');
  const ends = ['school', 'bachelor', 'master'].includes(k.level) ? [k.level === 'school' ? c.t.card.classOf : c.t.card.finish, k.finish && String(num(k.finish, c.lang))] : ['graduate', 'mastered'].includes(k.level) ? [c.t.card.graduated, k.graduated && monthYear(k.graduated, c.lang)] : null;
  return [[q.gpa, k.gpa && scale(k.gpa)], ...(ends ? [ends] : []), [q.nationality, k.nationality && countryName(k.nationality, c.lang)], [q.study, k.study && countryName(k.study, c.lang)], [q.age, k.age && num(k.age, c.lang)], [c.t.card.work, k.workYears != null && (k.workYears ? manyYears(k.workYears, c.lang) : c.t.card.noWork)],
    [q.languages, k.languages?.map((l) => langName(l, c.lang)).join(c.lang === 'ar' ? '، ' : ', ')], [q.free, free], [c.w.papersReady, papers ? num(papers, c.lang) : c.w.none]].map(([a, b]) => [a, b || c.w.notYet]);
}

const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
function form(c) {
  const d = c.draft;
  const now = c.today.getUTCFullYear();
  const { q } = c.w;
  const hit = (k) => (c.found?.includes(k) ? 'found' : '');
  const bad = (k) => c.errors?.includes(k) && html`<p class="warn" id="bad-${k}">${c.w.bad[k]}</p>`;
  const option = (v, name, now) => html`<option value="${v}" ${String(now ?? '') === String(v) ? html`selected` : ''}>${name}</option>`;
  const { arab, rest } = countryList(c.lang);
  const country = (name) => html`<select id="f-${name}" name="${name}" class="${hit(name)}">${option('', c.w.choose, d[name])}<optgroup label="${c.w.arab}">${arab.map(([v, n]) => option(v, n, d[name]))}</optgroup><optgroup label="${c.w.world}">${rest.map(([v, n]) => option(v, n, d[name]))}</optgroup></select>`;
  const tick = (type, name, v, label, on) => html`<label class="chip"><input type="${type}" name="${name}" value="${v}" ${on ? html`checked` : ''}>${label}</label>`;
  return html`<form class="fill" id="cardform" novalidate>
    <div class="q" ${d.level === 'school' ? html`hidden` : ''}><label for="f-major">${q.major}</label><select id="f-major" name="major" class="${hit('major')}">${option('', c.w.choose, d.major)}${MAJOR_GROUPS.map((g) => html`<optgroup label="${g[c.lang === 'ar' ? 0 : 1]}">${g[2].map(([id, ar, en]) => option(id, c.lang === 'ar' ? ar : en, d.major))}</optgroup>`)}</select></div>
    <fieldset id="f-level" tabindex="-1"><legend>${q.level}</legend><div class="chips">${Object.keys(LEVELS).map((l) => tick('radio', 'level', l, c.t.ask.level.options[l], d.level === l))}</div></fieldset>
    <div class="q" id="q-year" ${d.level === 'bachelor' ? '' : html`hidden`}><label for="f-year">${q.year}</label><select id="f-year" name="year" class="${hit('year')}">${option('', c.w.choose, d.year)}${yearsOf(d).map((k) => option(k, yearLong(k, c.lang), d.year && keyOf(d)))}</select>${canSkipPrep(d) && html`<div class="chips">${tick('checkbox', 'noprep', 'on', c.t.ask.level.noPrep, d.prep === false)}</div>`}</div>
    <div class="q" id="q-finish" ${['school', 'bachelor', 'master'].includes(d.level) ? '' : html`hidden`}><label for="f-finish">${d.level === 'school' ? c.t.card.classOf : c.t.card.finish}${d.level === 'bachelor' && hasInternship(d) && html` <small>${c.t.ask.level.withIntern}</small>`}</label><select id="f-finish" name="finish" class="${hit('finish')}">${option('', c.w.choose, d.finish)}${(d.level === 'school' ? schoolYears(c.today) : span(now, now + 7)).map((y) => option(y, d.level === 'school' ? comma(c, [className(y, c.t.ask.level.classes, c.today), num(y, c.lang)]) : num(y, c.lang), d.finish))}</select></div>
    <div class="q" id="q-graduated" ${['graduate', 'mastered'].includes(d.level) ? '' : html`hidden`}><label for="f-graduated">${c.t.card.graduated}</label><div class="two"><select id="f-graduated" name="graduated" class="${hit('graduated')}">${option('', c.w.choose, d.graduated)}${span(now - 25, now).reverse().map((y) => option(y, num(y, c.lang), d.graduated?.slice(0, 4)))}</select><select name="graduatedMonth" aria-label="${c.t.ask.level.month}">${option('', c.t.ask.level.monthShort, '')}${span(1, 12).map((m) => option(String(m).padStart(2, '0'), monthName(m, c.lang), d.graduated?.slice(5)))}</select></div></div>
    <div class="q"><label for="f-gpa">${q.gpa}</label><div class="two"><input type="text" inputmode="decimal" id="f-gpa" name="gpa" autocomplete="off" class="${hit('gpa')}" value="${d.gpa?.value ?? ''}" ${c.errors?.includes('gpa') ? html`aria-invalid="true" aria-describedby="bad-gpa"` : ''}><select name="scale" aria-label="${c.w.outOf}">${[[4, `${c.w.outOf} ${num(4, c.lang)}`], [5, `${c.w.outOf} ${num(5, c.lang)}`], [100, c.w.percent]].map(([v, n]) => option(v, n, d.gpa?.scale ?? 4))}</select></div>${bad('gpa')}</div>
    <div class="two"><label for="f-nationality">${q.nationality}${country('nationality')}</label><label for="f-study">${q.study}${country('study')}</label></div>
    <div class="two"><div class="q"><label for="f-age">${q.age}</label><input type="text" inputmode="numeric" id="f-age" name="age" autocomplete="off" class="${hit('age')}" value="${d.age ?? ''}">${bad('age')}</div>
    <div class="q"><label for="f-workYears">${c.t.card.work}</label><select id="f-workYears" name="workYears">${option('', c.w.choose, d.workYears)}${[0, 1, 2, 3, 4, 5, 6, 8, 10].map((y) => option(y, y ? manyYears(y, c.lang) : c.t.card.noWork, d.workYears))}</select></div></div>
    <fieldset id="f-languages" tabindex="-1"><legend>${q.languages}</legend><div class="chips">${Object.keys(LANGS).map((l) => tick('checkbox', 'languages', l, langName(l, c.lang), d.languages?.includes(l)))}</div></fieldset>
    <fieldset><legend>${q.free}</legend><div class="two"><label>${c.w.from1}<input type="date" name="freeFrom" value="${d.freeFrom ?? ''}"></label><label>${c.w.to1}<input type="date" name="freeTo" value="${d.freeTo ?? ''}"></label></div>${bad('free')}</fieldset>
    <fieldset><legend>${q.papers}</legend><div class="chips">${cardPapers(d).map((p) => tick('checkbox', 'papers', p, paperName({ id: p }, c.lang), d.papers?.[p]))}</div></fieldset>
    <div class="q"><label for="f-letters">${c.w.letters}</label><select id="f-letters" name="letters">${[0, 1, 2, 3].map((n) => option(n, n ? num(n, c.lang) : c.w.none, d.papers?.letters ?? 0))}</select></div>
    <div class="acts"><button class="btn" type="submit">${c.w.saveCard}</button>${c.card && html`<button class="btn line" type="button" data-do="cancel-edit">${c.w.back}</button>`}</div>
  </form>`;
}

const readCvButton = (c, name) => html`<label class="btn sign">${name}<input class="sr" type="file" id="cvfile" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>`;
const restore = (c) => html`<div class="acts"><label class="btn line">${c.w.restore}<input class="sr" type="file" id="copyfile" accept="image/*"></label><p class="quiet">${c.w.restoreNote}</p></div>`;

/** The lines kept from the CV, so nothing is held that the student cannot see and remove. */
const aboutList = (c) => {
  const a = c.about;
  const s = c.t.opinion;
  if (!a) return '';
  const rows = [...['experience', 'projects', 'volunteering', 'research', 'awards'].map((k) => [k, a[k]]), ['skills', a.skills.length ? [a.skills.join(', ')] : []], ['scores', a.scores.length ? [a.scores.map((x) => `${x.test} ${x.value}`).join(', ')] : []]].filter(([, v]) => v.length);
  return html`<div class="kepthere"><p><strong>${rows.length ? s.found : s.nothing}</strong></p>${rows.length > 0 && html`<dl>${rows.map(([k, v]) => html`<div><dt>${s.parts[k]}</dt>${v.map((x) => html`<dd dir="auto">${x}</dd>`)}</div>`)}</dl>`}<button class="textbtn" data-do="forget-cv" data-key="forget-cv">${s.forget}</button></div>`;
};

const idCard = (c) => html`<section class="cardbox"><div class="top"><h2>${cardTitle(c)}</h2><div class="photo">${busFront({ sign: c.lang === 'ar' ? 'أنا' : 'Me', lang: c.lang, paint: 1 })}</div></div><dl>${cardRows(c).map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl></section>`;

export function card(c) {
  const t = c.t.card;
  const voice = c.lang === 'ar' && html`<div class="chips" role="group" aria-label="${c.w.callMe}"><span>${c.w.callMe}</span>${[[false, c.w.him], [true, c.w.herS]].map(([v, name]) => html`<button class="chip" data-do="her" data-her="${String(v)}" data-key="her-${String(v)}" aria-pressed="${String(c.her === v)}">${name}</button>`)}</div>`;
  if (c.editing) {
    return html`${title(c, c.w.card, c.w.cardIntro)}<div class="wide cardfloor"><div class="cardside">${idCard(c)}<div class="panelbox">${readCvButton(c, c.w.readCv)}<p class="quiet">${c.w.privacy}</p>${c.status && html`<p class="warn" role="status">${c.status}</p>`}</div>${voice}</div>${form(c)}</div>`;
  }
  return html`${title(c, c.w.card, t.note)}<div class="wide cardfloor"><div class="cardside">
    ${!c.kept && html`<p class="warn">${c.w.blocked}</p>`}${idCard(c)}
    <div class="pair"><button class="btn" data-do="edit" data-key="edit">${c.w.edit}</button><a class="btn line" href="#/start" data-key="again-all">${t.again}</a></div></div>
    <div class="cardopts">
      <section class="panelbox"><h2>${t.cv}</h2><p>${c.w.privacy}</p>${aboutList(c)}${readCvButton(c, c.w.readNew)}</section>
      <section class="panelbox"><h2>${t.copy}</h2><p>${c.w.copyNote}</p><button class="btn line" data-do="copy-card" data-key="copy-card">${c.w.saveCopy}</button>${restore(c)}</section>
      <section class="panelbox"><h2>${t.look}</h2>${voice}<div class="chips"><button class="chip" data-do="look" data-key="look2" aria-pressed="${String(c.night)}">${icon(c.night ? 'moon' : 'sun', 20)}${c.t.station.look}</button><button class="chip" data-do="lang" data-key="lang2" lang="${c.lang === 'ar' ? 'en' : 'ar'}">${c.w.other}</button></div>${c.canInstall && html`<button class="btn sign" data-do="install">${c.w.installMe}</button>`}</section>
      <section class="panelbox"><h2>${t.wipe}</h2>${c.wiping ? html`<div class="warn"><p>${c.w.wipeSure}</p><div class="pair"><button class="btn" data-do="wipe-yes">${c.w.wipeYes}</button><button class="btn line" data-do="wipe-no" data-key="wipe-no">${c.w.cancel}</button></div></div>` : html`<p>${t.wipeP}</p><button class="textbtn" data-do="wipe" data-key="wipe">${c.w.wipe}</button>`}</section>
      <p class="behind"><a href="../${c.lang === 'en' ? 'en/' : ''}about/" data-key="about">${t.who}</a><a href="../${c.lang === 'en' ? 'en/' : ''}privacy/" data-key="privacy">${t.privacy}</a></p>
    </div></div>`;
}
