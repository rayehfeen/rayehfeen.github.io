// Who pays, in one word. A page that does not say is a question, never a yes.
// 'pay' marks a cost the student meets out of a salary or grant that the page says is there to live on.
// 'need' is aid measured by what the family earns: everything for some, less for others.
// A degree has fees, so silence about them is a question too.
export function money({ kind, fare, need }) {
  const { housing, travel, living } = fare;
  const fees = fare.fees ?? (['bachelor', 'masters', 'phd'].includes(kind) ? { who: 'unknown' } : undefined);
  const covered = (f) => !f || f.who === 'them' || f.who === 'pay';
  // A page that leaves the trip to the student does not pay for everything; one that is silent about it says so on the sheet.
  if (living.who === 'them' && covered(housing) && covered(fees) && travel.who !== 'you') return need ? 'need' : 'full';
  const all = [housing, travel, living, fees].filter(Boolean).map((f) => f.who);
  // Done from home: nothing to pay for, and nobody pays you.
  if (all.every((w) => w === 'none')) return 'home';
  if (all.some((w) => w === 'them' || w === 'part')) return 'part';
  return all.every((w) => w === 'you') ? 'none' : 'ask';
}

/** @param wish 'full' | 'some' | 'any' */
export const moneyFits = (level, wish) => (level === 'home' ? true : wish === 'full' ? ['full', 'need'].includes(level) : wish === 'some' ? ['full', 'need', 'part'].includes(level) : true);
