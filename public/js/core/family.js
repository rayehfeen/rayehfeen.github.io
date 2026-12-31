// One programme can be a whole line of them: Erasmus Mundus is 200 master's, each with its own page, day and papers.
// Here each becomes a programme like any other, judged by the same checkpoint, and the line is put in order for one student.
import { applyFilters } from './browse.js';
import { day } from './check.js';

const t = (ar, en) => ({ ar, en });
const later = (iso, years) => `${Number(iso.slice(0, 4)) + years}${iso.slice(4)}`;
const DAY = 86400e3;
const isLink = (u) => typeof u === 'string' && u.startsWith('https://');

const PAPERS = [
  { id: 'passport' }, { id: 'transcript' }, { id: 'diploma', note: t('أو إثبات إنك في آخر سنة', "Or proof that you're in your final year") }, { id: 'cv' },
  { id: 'english', note: t('معظمهم بيطلب شهادة إنجليزي', 'Most ask for a certificate') }, { id: 'motivation' }, { id: 'letter', n: 1 }, { id: 'letter', n: 2 },
];
const COURSE = { kind: 'confirm', id: 'course', text: t('صفحة الماجستير بتقبل تخصصك', 'Their page accepts your major'), why: t('افتح شروط القبول على صفحتهم الأول', 'Check the entry requirements on their page first'), who: t('صفحة الماجستير', "The master's own page"), quote: null, src: 'own', ours: true };
const SEATS = { kind: 'confirm', id: 'seats', text: t('لسه فيه منح للدفعة دي', 'There are still scholarships for this intake'), why: t('الاتحاد الأوروبي اختاره من سنين، فممكن منحه تكون خلصت', 'The EU funded this one years ago, so its scholarships may have run out'), who: t('صفحة الماجستير', "The master's own page"), quote: null, src: 'own', ours: true };
const LIST = { kind: 'note', id: 'papers-list', text: t('دي الأوراق المعتادة. راجع لستتهم قبل ما تقدّم', 'These are the usual documents. Check their own list before you apply'), quote: null, src: 'own', ours: true };

const YEARS = { 12: t('سنة', 'One year'), 18: t('سنة ونص', 'A year and a half'), 24: t('سنتين', 'Two years') };
const who = (person, ar, en, quote = null, src = 'own') => ({ who: person, text: t(ar, en), quote, src });
/** Who pays, as far as the page said it. Silence about scholarships is a question. */
function fareOf(ride, parent) {
  if (ride.pay === 'grant') return parent.fare;
  const q = ride.payQuote ?? null;
  if (ride.pay === 'self') { const you = (ar, en) => who('you', ar, en, q, 'pay'); return { housing: you('عليك', 'You pay'), travel: you('عليك', 'You pay'), living: you('عليك', 'You pay'), fees: you('مفيش منح الدورة دي', 'No scholarships this round') }; }
  if (ride.pay === 'waiver') return { housing: who('you', 'عليك', 'You pay'), travel: who('you', 'عليك', 'You pay'), living: who('you', 'عليك', 'You pay'), fees: who('part', 'فيه إعفاء من المصاريف بس', 'Fee waivers only', q, 'pay') };
  const ask = () => who('unknown', 'لو لسه فيه منح، زي باقي الخط', 'Covered if there are scholarships left');
  return { housing: ask(), travel: ask(), living: ask(), fees: ask() };
}

/** No closing day on its page yet. It must never look like a door that is open all year. */
function undated(opens, usual, parent, today) {
  const from = opens ?? usual;
  const early = Date.parse(from) > today;
  return { deadline: null, calls: [[from, null]], ...(early && opens ? {} : { window: early ? parent.window : t('الميعاد على صفحتهم', "The date's on their page") }) };
}

function programmeOf(ride, parent, family, today) {
  const degree = parent.rules.find((r) => r.kind === 'degree');
  // Studies start in the autumn after the call. Once this winter's calls are well over, the next ones are what counts.
  let years = 0;
  if (ride.closes) while (later(degree.by, years) <= ride.closes) years++;
  else while (today - Date.parse(later(parent.calls[0][1], years)) > 60 * DAY) years++;
  const when = ride.left ? { deadline: null, calls: [['2000-01-01', ride.left]], window: t('خرج من قايمة الاتحاد الأوروبي', "Left the EU's list") }
    : ride.closes ? { deadline: `${ride.closes}T23:59:00+01:00`, noHour: true, deadlineFrom: { quote: ride.quote, src: 'dates' }, ...(ride.opens && { opens: ride.opens }) }
      : undated(ride.opens, later(parent.calls[0][0], years), parent, today);
  const long = YEARS[ride.months];
  return {
    id: ride.id, of: parent.id, kind: parent.kind, city: t(ride.short, ride.short), what: t(ride.ar ?? ride.title, ride.title), name: t(ride.name, ride.name), host: 'Erasmus Mundus',
    country: null, region: parent.region, scene: parent.scene, email: null, checked: family.updated ?? parent.checked, apply: ride.url, ...when,
    sources: { ...parent.sources, own: ride.url, ...(isLink(ride.src) && { dates: ride.src }), ...(isLink(ride.paySrc) && { pay: ride.paySrc }), list: family.source },
    majors: ride.majors, countries: ride.countries ?? [], pay: ride.pay,
    length: long ? t(`${long.ar}، في بلدين أو أكتر`, `${long.en}, across two or more countries`) : parent.length,
    how: t('التقديم على موقع الماجستير نفسه. الاتحاد الأوروبي بيختار الماجستير، والماجستير هو اللي بيختار الطلبة.', "Apply on the programme's own site. The EU chooses the programmes, and each programme chooses its students."),
    rules: [{ ...degree, by: later(degree.by, years) }, COURSE, ...(ride.pay === 'ask' ? [SEATS] : []), LIST], papers: PAPERS, fare: fareOf(ride, parent),
  };
}

const whole = (r) => Boolean(r && typeof r === 'object' && r.id && r.short && r.title && r.name && isLink(r.url) && Array.isArray(r.majors));
/** Every ride of every family, as programmes. A broken file gives none, never an error. */
export function expand(programmes, families, today = new Date()) {
  if (!Array.isArray(families)) return [];
  return families.flatMap((family) => {
    const parent = programmes.find((p) => p.id === family?.id);
    return parent && Array.isArray(family.rides) ? family.rides.filter(whole).map((r) => programmeOf(r, parent, family, today)) : [];
  });
}

/** 2 their own field, 1 we cannot tell, 0 another field. */
export const suits = (p, card) => (!card?.major || card.major === 'other' ? 1 : p.majors.includes(card.major) ? 2 : 0);

const unpaid = (r) => (['self', 'waiver'].includes(r.programme.pay) ? 1 : 0);
const when = (r) => { const at = r.programme.deadline ?? r.programme.calls.at(-1)[1] ?? r.opens; return at ? day(at).getTime() : Infinity; };
const inOrder = (a, b) => unpaid(a) - unpaid(b) || Number(!a.programme.deadline) - Number(!b.programme.deadline) || (when(a) === when(b) ? 0 : when(a) - when(b)) || a.programme.what.en.localeCompare(b.programme.what.en);
/** The line for one student: what suits them, nearest day first; the rest of it; and what has closed. */
export function lineOf(results, filters, card) {
  const list = applyFilters(results, filters).sort(inOrder);
  const open = list.filter((r) => !r.gone);
  const fits = (r) => r.verdict !== 'no' && suits(r.programme, card) > 0;
  const others = open.filter((r) => !fits(r));
  const near = (r) => suits(r.programme, card) > 0;
  return { known: Boolean(card?.major && card.major !== 'other'), fit: open.filter(fits), rest: [...others.filter(near), ...others.filter((r) => !near(r))], shut: list.filter((r) => r.gone) };
}
