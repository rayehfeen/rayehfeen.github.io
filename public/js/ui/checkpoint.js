// The papers checkpoint for one ride: the barrier in front of the destination, the sheet of rules and papers, and what to do now.
import { opinionBox } from './opinion.js';
import { html } from './dom.js';
import { icon, say, text, cityOf, comma, placeText, plate, countdown } from './bits.js';
import { shortDate, clock, hour, paperName, ruleLine } from './words.js';
import { scene } from './scenes.js';
import { isShared, paperKey } from '../core/check.js';
import { isNew } from '../core/mine.js';
import { stagePicker } from './trips.js';
import { rideAfter } from './station.js';
import { quip } from '../core/quip.js';
import { mailTo } from '../core/mail.js';
import { SETTINGS } from '../settings.js';

const openPage = (c, p, src) => html`<a href="${p.sources[src] ?? p.apply}" target="_blank" rel="noopener" data-official="${p.id}">${c.w.openPage}</a>`;
/** Their own page stays one press away whatever is still missing. When applying is the main step, that button already leads there. */
const theirs = (c) => { const { verdict, gone, unsure, notOpenYet, programme: p } = c.result; return !gone && verdict !== 'no' && (verdict !== 'on' || notOpenYet) && !(unsure && verdict === 'on') && html`<a class="btn line" href="${p.sources[p.of ? 'own' : 'main'] ?? p.apply}" target="_blank" rel="noopener" data-official="${p.id}" data-key="theirs">${c.w.openPage}</a>`; };

/** Which question on the card settles this rule. */
export function fieldOf(rule, card) {
  if (rule.kind === 'level') return ['graduate', 'mastered'].includes(card.level) ? 'graduated' : 'level';
  if (rule.kind === 'degree') return !card.level || card.level === 'phd' ? 'level' : ['graduate', 'mastered'].includes(card.level) ? 'graduated' : 'finish';
  if (rule.kind === 'confirm') return card.level ? 'finish' : 'level';
  if (rule.kind === 'country') return rule.of === 'study' || (rule.of === 'both' && card.nationality) ? 'study' : 'nationality';
  return { yearsDone: 'year', language: 'languages', work: 'workYears' }[rule.kind] ?? rule.kind;
}

function ruleRow(c, r) {
  const p = c.result.programme;
  const { what, says } = ruleLine(r, c.card ?? {}, c.lang, c.her);
  const { rule, state } = r;
  const key = rule.id ?? rule.kind;
  const answer = c.mine[p.id]?.confirmed?.[rule.id];
  const soft = ['ask', 'card', 'note'].includes(state);
  return html`<div class="line"><details data-key="rule-${key}"><summary data-key="sum-${key}"><span class="t">${say(c, what)}</span>${says && c.card && state !== 'card' && html`<span class="val ${state === 'unmet' ? 'bad' : soft ? 'soft' : ''}">${says}</span>`}</summary>
    <div class="src">${rule.ours ? html`${c.w.ours}. ` : rule.quote ? html`${c.w.from}:<q lang="en">${rule.quote}</q>` : html`${c.w.ownWords}. `}${openPage(c, p, rule.src)}</div></details>
    ${c.card && state === 'card' && html`<a class="val soft" href="#/card/${fieldOf(rule, c.card)}" data-key="fill-${key}">${c.t.check.answer}</a>`}
    ${c.card && rule.kind === 'confirm' && state !== 'card' && !r.known && html`<div class="choice" role="group" aria-label="${what}">${[[true, c.w.yes], [false, c.w.no]].map(([v, name]) => html`<button data-do="confirm" data-id="${rule.id}" data-answer="${String(v)}" data-key="c-${rule.id}-${String(v)}" aria-pressed="${String(answer === v)}">${name}</button>`)}</div>`}</div>`;
}

function paperRow(c, p) {
  const label = { have: c.w.have, missing: c.w.missing, later: c.w.later, optional: c.w.optional }[p.state];
  const note = comma(c, [p.note && text(c, p.note), p.by && c.w.by(shortDate(p.by, c.lang))]);
  return html`<button class="paper" data-do="paper" data-paper="${p.key}" data-key="p-${p.key}" aria-pressed="${String(p.state === 'have')}"><i aria-hidden="true"></i><span>${p.state === 'missing' ? html`<b>${paperName(p, c.lang)}</b>` : paperName(p, c.lang)}${note && html`<small>${note}</small>`}</span><span class="val ${p.state === 'missing' ? 'bad' : p.state === 'have' ? '' : 'soft'}">${label}</span></button>`;
}

function mainAction(c) {
  const r = c.result;
  const p = r.programme;
  if (!r.verdict && !r.gone) return html`<p class="invite">${c.skipped ? c.t.check.skipped : c.t.check.shared}</p><a class="btn" href="#/start" data-key="main">${c.t.check.sharedGo}</a>`;
  if (r.gone || r.verdict === 'no') return html`<a class="btn line" href="#/station" data-key="main">${c.w.others}</a>`;
  if (r.verdict === 'ask') {
    if (r.rules.some((x) => x.state === 'ask')) return html`<a class="btn" href="#/ask/${p.id}/rule" data-key="main">${c.w.askNow}</a>`;
    return html`<a class="btn" href="#/card/${fieldOf(r.rules.find((x) => x.state === 'card').rule, c.card)}" data-key="main">${c.w.finishCard}</a>`;
  }
  if (r.verdict === 'papers') return html`<a class="btn" href="#/ask/${p.id}/${r.missing[0].key}" data-key="main">${c.w.fixPaper(paperName(r.missing[0], c.lang))}</a>`;
  if (r.notOpenYet) return html`<button class="btn go" disabled>${p.window ? p.window[c.lang] : c.w.opensOn(shortDate(r.opens, c.lang))}</button>`;
  if (r.unsure) return html`<p class="invite">${p.round ? c.t.check.undated : c.t.check.unsure}</p><a class="btn" href="${p.apply}" target="_blank" rel="noopener" data-official="${p.id}" data-key="main">${p.round ? c.t.check.askDate : c.t.check.checkOpen}</a>`;
  return html`<a class="btn go" href="${p.apply}" target="_blank" rel="noopener" data-do="applying" data-official="${p.id}" data-key="main">${c.w.apply}</a>`;
}

/** The closing day in full. A page that gives no hour never gets one from us. */
export function closing(c, r) {
  const p = r.programme;
  if (r.gone) return { line: `${c.w.gone}: ${p.deadline ? shortDate(p.deadline, c.lang) : p.window[c.lang]}` };
  if (p.window && (r.notOpenYet || !p.deadline)) return { line: p.window[c.lang] };
  if (r.notOpenYet) return { line: c.w.opensOn(shortDate(r.opens, c.lang)) };
  if (!p.deadline) return { line: c.w.allYear };
  const day = shortDate(p.deadline, c.lang);
  if (p.noHour) return { line: c.t.check.last(day), note: p.of ? c.t.line.hour : c.t.check.lastNote };
  return { line: c.w.leaves(day, clock(p.deadline, c.lang), hour(p.deadline, c.lang)) };
}

export function checkpoint(c) {
  const r = c.result;
  const p = r.programme;
  const s = c.t.check;
  const m = c.mine[p.id] ?? {};
  const track = r.track && p.tracks.find((t) => t.id === r.track);
  const stamp = r.gone ? c.w.gone : c.w.stamp[r.verdict];
  const joke = r.verdict === 'papers' && !r.gone && quip({ id: p.id, papers: r.papers.map((x) => x.id), missing: r.missing.map((x) => x.id), today: c.today, lang: c.lang, her: c.her });
  const when = closing(c, r);
  const left = plate(c, r);
  const fares = [['housing', c.w.housing], ['travel', c.w.travel], ['living', c.w.living], ['fees', s.fees]].filter(([k]) => p.fare[k]);
  const plain = { rules: [...p.rules, ...(p.tracks?.[0]?.rules ?? [])].map((rule) => ({ rule, state: 'note' })), papers: (p.papers ?? p.tracks[0].papers).map((x) => ({ ...x, key: paperKey(x), shared: isShared(x) })) };
  const after = c.card && !p.of ? rideAfter(c, p.id) : null;
  const act = (name, on, words) => html`<button class="act" data-do="${name}" data-id="${p.id}" data-key="${name}-${p.id}" aria-pressed="${String(on)}">${icon(name, 20)}<span>${words[on ? 1 : 0]}</span></button>`;
  return html`<header class="gate ${r.verdict === 'on' && !r.gone ? 'open' : ''}"><div class="wide"><div class="gate-t"><a class="backlink" href="${p.of ? `#/line/${p.of}` : '#/station'}" data-key="back">${icon('back', 20)}<span>${p.of ? c.t.line.title : c.w.station}</span></a>
      <p class="kinds"><span>${c.t.kinds[p.kind]}</span><span>${placeText(c, p)}</span>${isNew(p, c.since) && html`<span class="new">${c.t.station.fresh}</span>`}</p><h1>${cityOf(c, r)}</h1>${p.of && c.lang === 'ar' && html`<p class="full">${text(c, p.what)}</p>`}<p class="full">${text(c, p.name)}</p>
      <p class="when ${left.hurry ? 'hurry' : ''}"><strong>${when.line}</strong>${left.small && !r.gone && html`<span>${countdown(c, p, c.lang === 'ar' ? 'فاضل' : 'Time left:')}</span>`}</p>${when.note && html`<p class="quiet">${when.note}</p>`}${p.deadlineFrom?.src === 'dates' && html`<p class="quiet">${c.w.from}: <q lang="en">${p.deadlineFrom.quote}</q> ${openPage(c, p, 'dates')}</p>`}</div>
    <div class="barrier" id="gate">${scene(p.scene)}<span class="arm"></span><span class="post"></span></div></div></header>
  <div class="wide split"><div class="sheet"><div class="pink"><h2>${c.w.check}</h2>
      <h3>${c.w.rules}${track && html`: ${track.name[c.lang]}`}</h3>${(r.verdict ? r.rules : plain.rules).map((x) => ruleRow(c, x))}
      <h3>${c.w.papers}</h3>${r.verdict ? (r.papers.length ? r.papers.map((x) => paperRow(c, x)) : html`<p>${p.paperless ? c.w.noPapers : c.w.unlisted}</p>`) : plain.papers.map((x) => html`<div class="line"><div class="flat"><span>${paperName(x, c.lang)}</span></div></div>`)}
      ${stamp && html`<div class="stampbox" role="status"><div class="stamp">${stamp}</div>${joke && html`<p class="quip">${joke}</p>`}</div>`}</div></div>
    <aside class="side">
      <section class="panelbox now">${r.clash && r.verdict !== 'no' && html`<p class="warn">${c.w.clash}</p>`}${mainAction(c)}${theirs(c)}
        ${c.card && html`<div class="acts-row">${act('save', Boolean(m.saved), [c.t.station.save, c.t.station.saved])}${act('compare', c.compare.includes(p.id), [c.t.station.compare, c.t.station.comparing])}${act('hide', Boolean(m.hidden), [c.t.station.hide, c.t.station.unhide])}</div>`}</section>
      ${opinionBox(c)}
      ${m.saved && html`<section class="panelbox mineof">${stagePicker(c, p.id)}<label class="notes"><span>${s.note}</span><textarea id="note" rows="3" maxlength="500" data-id="${p.id}" data-key="note" placeholder="${s.notePlace}">${m.note ?? ''}</textarea><small>${s.noteKept}</small></label></section>`}
      <section class="panelbox"><h2>${c.w.fare}</h2><dl class="fare">${fares.map(([k, name]) => html`<div class="who-${p.fare[k].who}"><dt>${name} <span>${s.pays[p.fare[k].who]}</span></dt><dd>${text(c, p.fare[k].text)}</dd></div>`)}<div><dt>${c.w.length}</dt><dd>${text(c, p.length)}</dd></div></dl></section>
      ${p.how && html`<section class="panelbox"><h2>${s.how}</h2><p>${text(c, p.how)}</p></section>`}
      <section class="links">${r.verdict && r.papers.length > 0 && html`<button class="textbtn" data-do="story" data-key="story">${icon('share', 20)}${c.t.story.make}</button>`}<button class="textbtn" data-do="whatsapp" data-key="whatsapp">${icon('share', 20)}${s.share}</button><button class="textbtn" data-do="copy-link" data-key="copy-link">${s.copyLink}</button>${p.deadline && !r.gone && html`<button class="textbtn" data-do="calendar" data-id="${p.id}" data-key="cal">${icon('date', 20)}${c.w.oneCalendar}</button>`}<button class="textbtn" data-do="print" data-key="print">${icon('print', 20)}${s.print}</button></section>
      ${p.blocked && html`<p class="warn">${s.blocked(shortDate(p.checked, c.lang))}</p>`}
      <p class="quiet">${!p.blocked && `${c.w.checked(shortDate(p.checked, c.lang))}. `}${openPage(c, p, p.of ? 'own' : 'main')}. ${c.server || !SETTINGS.mail ? html`<button class="textbtn" data-do="wrong" data-key="wrong">${c.w.wrong}</button>` : html`<a href="${mailTo(SETTINGS.mail, c.lang, p, SETTINGS.url)}" data-key="wrong">${c.w.wrong}</a>`}</p>
      ${after && html`<a class="nextride" href="#/check/${after.programme.id}" data-key="next-ride">${scene(after.programme.scene)}<span><small>${c.t.nextRide}</small><b>${cityOf(c, after)}</b>${text(c, after.programme.what)}</span></a>`}
    </aside></div>`;
}
