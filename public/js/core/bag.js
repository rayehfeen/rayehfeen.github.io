// One bag for all saved programmes: which papers are ready, and which missing one opens the most doors.
const SAME_FOR_ALL = ['cv', 'transcript', 'enrolment', 'passport', 'id-card', 'english', 'diploma', 'photo', 'letter'];

/** @returns [{ key, paper, needs, done, opens }] needs/done/opens are programme ids; opens: this paper is the only thing left */
export function bag(results) {
  const lines = new Map();
  for (const r of results) {
    for (const p of r.papers) {
      if (!['have', 'missing'].includes(p.state)) continue;
      const line = lines.get(p.key) ?? { key: p.key, paper: p, shared: SAME_FOR_ALL.includes(p.id), needs: [], done: [], opens: [] };
      line[p.state === 'have' ? 'done' : 'needs'].push(r.programme.id);
      if (p.state === 'missing' && r.verdict === 'papers' && r.papers.filter((x) => x.state === 'missing').length === 1) line.opens.push(r.programme.id);
      lines.set(p.key, line);
    }
  }
  return [...lines.values()].sort((a, b) => b.opens.length - a.opens.length || b.needs.length - a.needs.length || b.done.length - a.done.length);
}
