// What opens for this student in each year until they graduate, and just after.
// Programmes come back every year, so instead of guessing future dates we ask the same judge about the same student, some years older.
import { judge, isShared, paperKey } from './check.js';
import { yearsOf } from './years.js';
import { onRoute } from './lines.js';

const MOST = 3;
/** The study year that is running: it ends in this summer. */
const endsIn = (today) => today.getUTCFullYear() + (today.getUTCMonth() >= 8 ? 1 : 0);

/** This student `k` years from now, seen from today. */
function older(card, k, today) {
  const age = card.age == null ? undefined : card.age + k;
  const left = card.finish == null ? Infinity : card.finish - endsIn(today) - k;
  // Whoever leaves school is a first-year student the next autumn, with a major nobody knows yet.
  if (card.level === 'school') { const { finish, ...rest } = card; return left >= 0 || k === 0 ? { ...rest, age, ...(finish && { finish: finish - k }) } : { ...rest, age, level: 'bachelor', year: 1 }; }
  if (!['bachelor', 'master'].includes(card.level)) return { ...card, age, ...(card.graduated && { graduated: `${Number(card.graduated.slice(0, 4)) - k}${card.graduated.slice(4)}` }) };
  if (left >= 0) return { ...card, age, ...(card.year && { year: Math.min(yearsOf(card).length, card.year + k) }), ...(card.finish && { finish: card.finish - k }) };
  const { year, finish, ...rest } = card;
  return { ...rest, age, level: card.level === 'master' ? 'mastered' : 'graduate', graduated: `${finish - k}-07` };
}

function stagesOf(card, today) {
  if (card.level === 'school') {
    if (card.finish == null) return [{ k: 0, stage: 'now' }];
    const left = card.finish - endsIn(today);
    if (left < 0) return [{ k: 0, stage: 'school0' }, { k: 1, stage: 'uni' }];
    return [...Array.from({ length: left + 1 }, (_, k) => ({ k, stage: `school${left - k + 1}` })), { k: left + 1, stage: 'uni' }];
  }
  if (card.level === 'bachelor' && card.year) {
    const left = card.finish == null ? 0 : Math.min(6, Math.max(0, card.finish - endsIn(today)));
    const years = Array.from({ length: left + 1 }, (_, k) => ({ k, stage: Math.min(yearsOf(card).length, card.year + k) }));
    return card.finish == null ? years : [...years, { k: left + 1, stage: 'after' }];
  }
  if (card.level === 'master' && card.finish) { const left = Math.min(3, Math.max(0, card.finish - endsIn(today))); return [{ k: 0, stage: 'now' }, { k: left + 1, stage: 'after' }]; }
  return [{ k: 0, stage: 'now' }];
}

/** The papers most of these rides ask for that the student does not have. */
function toPrepare(results) {
  const lines = new Map();
  for (const r of results) for (const p of r.missing.filter((x) => isShared(x) || x.id === 'letter')) {
    const line = lines.get(paperKey(p)) ?? { paper: p, for: 0 };
    lines.set(paperKey(p), { ...line, for: line.for + 1 });
  }
  return [...lines.values()].sort((a, b) => b.for - a.for).slice(0, MOST);
}

/** @returns [{ stage, from, opens: ids, prepare: [{paper, for}] }], with `unknown` set to the answer that would make it longer */
export function yearMap(card, programmes, today = new Date()) {
  const out = [];
  if (!card?.level) return out;
  const seen = new Set();
  for (const { k, stage } of stagesOf(card, today)) {
    const then = older(card, k, today);
    const fresh = programmes.filter((p) => !p.of && !seen.has(p.id) && onRoute(p, then)).map((p) => judge(p, then, {}, today)).filter((r) => r.verdict !== 'no' && (k > 0 || !r.gone));
    for (const r of fresh) seen.add(r.programme.id);
    if (fresh.length) out.push({ stage, from: endsIn(today) - 1 + k, opens: fresh.map((r) => r.programme.id), prepare: toPrepare(fresh) });
  }
  if (['school', 'bachelor'].includes(card.level) && card.finish == null) out.unknown = 'finish';
  return out;
}
