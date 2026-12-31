// What the conductor thinks of one ride for one student. Rules decide if it is worth it; the CV only decides what to say first and what to fix.
// Every line carries its cause: a line of the CV, an answer on the card, or a sentence from the programme's own page.
import { SKILLS, DONE } from './cv.js';
import { money } from './money.js';
import { yours } from './browse.js';
import { toFour } from './check.js';
import { daysLeft, slowness } from './plan.js';

/** What this kind of ride turns on when its page does not say. Said as our opinion, never as theirs. */
const BY_KIND = { internship: ['projects'], research: ['research'], fellowship: ['leadership'], volunteer: ['volunteering'], masters: [], bachelor: ['leadership'], exchange: ['volunteering'], contest: ['projects'], course: [] };
const LEADS = /\b(?:lead(?:er|ing)?|led|president|vice|head|chair\w*|founder|co-?founder|captain|coordinator|organi[sz]er|manager)\b|قائد|رئيس|مؤسس|منسق|مسؤول|مسئول|نائب/i;
const LABS = /\blab\b|laborator|معمل|مختبر/i;
const STUDIES = /research|بحث|أبحاث|thesis|رسالة/i;
const LETTER_DAYS = 14;
const FAR = 45;

const all = (a) => DONE.flatMap((k) => a[k]);
const of = (a, group) => a.skills.filter((k) => k in SKILLS[group]);
const names = (list) => (list.length ? list.slice(0, 3).join(', ') : undefined);
/** The student's own proof of one thing, in the CV's words, or undefined. */
const PROOF = {
  coding: (a) => names(of(a, 'coding')), lab: (a) => names(of(a, 'lab')) ?? all(a).find((l) => LABS.test(l)),
  research: (a) => a.research[0] ?? all(a).find((l) => STUDIES.test(l)), projects: (a) => a.projects[0],
  leadership: (a) => all(a).find((l) => LEADS.test(l)), volunteering: (a) => a.volunteering[0], awards: (a) => a.awards[0],
  languages: (a) => a.scores.length ? a.scores.map((s) => `${s.test} ${s.value}`).join(', ') : undefined, skills: (a) => names(a.skills),
};
const isEmpty = (a) => !all(a).length && !a.skills.length && !a.scores.length;

function whyOf(result, left, today) {
  const { programme: p } = result;
  const out = [];
  if (result.notOpenYet) out.push({ id: 'waits', at: result.opens, rough: Boolean(p.window) });
  else if (left != null && left <= 30) out.push({ id: 'soon', days: left });
  if (left != null && !result.notOpenYet && left < LETTER_DAYS && result.missing.some((x) => slowness(x) === 0)) out.push({ id: 'tight' });
  if (money(p) === 'full') out.push({ id: 'paid' }); else if (money(p) === 'none') out.push({ id: 'cost' });
  if (yours(result)) out.push({ id: 'field' });
  return out.slice(0, 3);
}

function firstOf(result, weak, left, today) {
  const wait = result.notOpenYet ? daysLeft(result.opens, today) : left;
  const open = (state) => result.rules.find((r) => r.state === state);
  if (open('card')) return { do: 'card', rule: open('card').rule };
  if (open('ask')) return { do: 'ask', rule: open('ask').rule };
  const fix = weak.find((x) => x.want);
  const build = fix && (wait == null || wait > FAR) ? { do: 'build', want: fix.want, days: wait } : null;
  if (build && result.notOpenYet) return build;
  const paper = [...result.missing].sort((a, b) => slowness(a) - slowness(b))[0];
  if (paper) return { do: 'paper', paper, slow: slowness(paper) === 0 };
  if (result.notOpenYet) return { do: 'wait', at: result.opens, rough: Boolean(result.programme.window) };
  return build && left != null ? build : { do: 'apply' };
}

/** @returns {{worth, why, lead, weak, first, cv, says}} or null before the student has a card */
export function opinionOf({ card, about, programme, result, today }) {
  if (!card || !result.verdict) return null;
  const cv = !about ? 'none' : isEmpty(about) ? 'thin' : 'read';
  const left = programme.deadline ? daysLeft(programme.deadline, today) : null;
  if (result.gone || result.verdict === 'no') {
    const stop = result.rules.find((r) => r.state === 'unmet');
    const worth = result.gone && result.verdict !== 'no' ? 'later' : stop?.back ? 'later' : 'no';
    return { worth, why: stop ? [{ id: 'stop', rule: stop }] : [{ id: 'gone' }], lead: [], weak: [], first: worth === 'later' && stop?.back ? { do: 'back', back: stop.back } : { do: worth === 'no' ? 'other' : 'next' }, cv, says: true };
  }
  const asked = programme.wants ?? [];
  const wants = [...asked.map((x) => ({ want: x.id, because: 'page', quote: x.quote, src: x.src })), ...(BY_KIND[programme.kind] ?? []).filter((k) => !asked.some((x) => x.id === k)).map((want) => ({ want, because: 'kind' }))];
  const lead = [];
  const weak = [];
  if (cv === 'read') for (const x of wants) {
    const text = PROOF[x.want](about);
    if (text) { if (!lead.some((l) => l.text === text)) lead.push({ want: x.want, because: x.because, from: 'cv', text }); } else weak.push(x);
  }
  const grade = result.rules.find((r) => r.rule.kind === 'gpa' && r.state === 'met' && !r.approx);
  if (grade) {
    const room = toFour(card.gpa) - toFour({ value: grade.rule.min, scale: grade.rule.scale });
    (room >= 0.15 ? lead : weak).push({ gpa: card.gpa, need: { min: grade.rule.min, scale: grade.rule.scale }, from: 'card', because: 'card' });
  }
  // Nothing they look for is there, but something is: the best line of the CV still goes first.
  const best = cv === 'read' && !lead.some((x) => x.from === 'cv') && ['awards', 'research', 'experience', 'projects', 'volunteering', 'skills'].find((k) => about[k].length);
  if (best) lead.unshift({ want: best, because: 'kind', from: 'cv', text: best === 'skills' ? names(about.skills) : about[best][0] });
  const slow = result.missing.some((x) => slowness(x) === 0);
  const worth = result.notOpenYet || result.verdict === 'ask' || (result.verdict === 'papers' && (slow || result.missing.length > 2)) ? 'prepare' : 'go';
  const few = weak.slice(0, 2);
  return { worth, why: whyOf(result, left, today), lead: lead.slice(0, 3), weak: few, first: firstOf(result, few, left, today), cv, says: asked.length > 0 };
}
