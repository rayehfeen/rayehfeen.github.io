// Who pays, in one word. A page that does not say is a question, never a yes.
// 'pay' marks a cost the student meets out of a salary or grant that the page says is there to live on.
// A degree has fees, so silence about them is a question too.
export function money({ kind, fare }) {
  const { housing, travel, living } = fare;
  const fees = fare.fees ?? (['bachelor', 'masters', 'phd'].includes(kind) ? { who: 'unknown' } : undefined);
  const covered = (f) => !f || f.who === 'them' || f.who === 'pay';
  if (living.who === 'them' && covered(housing) && covered(fees)) return 'full';
  const all = [housing, travel, living, fees].filter(Boolean).map((f) => f.who);
  // Done from home: nothing to pay for, and nobody pays you.
  if (all.every((w) => w === 'none')) return 'home';
  if (all.some((w) => w === 'them' || w === 'part')) return 'part';
  return all.every((w) => w === 'you') ? 'none' : 'ask';
}

/** @param wish 'full' | 'some' | 'any' */
export const moneyFits = (level, wish) => (level === 'home' ? true : wish === 'full' ? level === 'full' : wish === 'some' ? level === 'full' || level === 'part' : true);
