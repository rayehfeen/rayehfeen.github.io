// Searching, filtering and ordering the station. It never decides who may apply: that is check.js.
import { plain } from './plain.js';
import { judge, sortStation } from './check.js';
import { money, moneyFits } from './money.js';
import { countryName } from './countries.js';
import { KINDS } from './lines.js';

export { KINDS };
/** Kept in the data and not shown: students come first. Take a kind out of here, and give it back to KINDS, to bring its line back. */
export const HIDDEN = ['phd'];
export const shown = (programmes) => programmes.filter((p) => !HIDDEN.includes(p.kind));
export const VERDICTS = ['on', 'papers', 'ask'];
export const REGIONS = ['europe', 'arab', 'asia', 'america', 'africa'];
/** `wish` is who the student hopes will pay, from the questions: it puts rides in order and hides none. `money` is the strict choice above the rides. */
export const EMPTY_FILTERS = Object.freeze({ kinds: [], regions: [], countries: [], money: 'any', wish: 'any', verdicts: [], text: '' });

const REGION = {
  arab: 'EG SD SA JO PS SY LB IQ YE LY TN DZ MA AE KW QA BH OM MR SO DJ KM',
  asia: 'JP SG CN KR HK TW MY TH IN ID VN PH AU NZ BN PK BD LK NP KH LA MM MN KZ UZ KG TJ TM AZ MO',
  america: 'US CA MX BR AR CL CO PE EC UY PY BO VE CR PA GT CU DO JM TT',
  africa: 'ZA KE ET GH NG RW SN CI CM UG TZ ZW ZM BW NA MU MZ AO MW ML NE BF BJ TG GM GN SL LR CD CG GA TD SS ER BI MG',
};
const HOME_OF = new Map(Object.entries(REGION).flatMap(([r, codes]) => codes.split(' ').map((c) => [c, r])));
export const regionOf = (code) => (/^[A-Z]{2}$/.test(code) ? HOME_OF.get(code) ?? 'europe' : null);

/** Where a programme happens: a country code, a region when it crosses several countries, 'home' when nobody travels, or 'world'. */
export const placeOf = (p) => p.country ?? p.region ?? 'world';

export { plain };
/** The countries a programme passes through, when it is one of a line that crosses several. */
const through = (p) => p.countries ?? [];
const known = new WeakMap();
function wordsOf(p) {
  if (!known.has(p)) known.set(p, plain([p.city.ar, p.city.en, p.what.ar, p.what.en, p.name.ar, p.name.en, p.host, ...[p.country, ...through(p)].filter(Boolean).flatMap((c) => [countryName(c, 'ar'), countryName(c, 'en')])].join(' ')));
  return known.get(p);
}

// The words in the search box, split once and not once for each ride.
let last = { text: '', words: [] };
const typed = (text) => (last.text === text ? last : (last = { text, words: plain(text).split(/\s+/) })).words;

const TESTS = {
  kinds: (r, f) => !f.kinds.length || f.kinds.includes(r.programme.kind),
  places(r, f) {
    if (!f.regions.length && !f.countries.length) return true;
    const place = placeOf(r.programme);
    if (f.countries.includes(place) || through(r.programme).some((x) => f.countries.includes(x))) return true;
    return f.regions.length > 0 && (place === 'world' || place === 'home' || f.regions.includes(regionOf(place) ?? place));
  },
  money: (r, f) => moneyFits(money(r.programme), f.money),
  verdicts: (r, f) => !f.verdicts.length || f.verdicts.includes(r.verdict),
  text: (r, f) => !f.text || typed(f.text).every((w) => wordsOf(r.programme).includes(w)),
};
const FIELDS = Object.keys(TESTS);
const without = (f, field) => ({ ...f, ...(field === 'places' ? { regions: [], countries: [] } : { [field]: EMPTY_FILTERS[field] }) });
const isOn = (f, field) => (field === 'places' ? f.regions.length + f.countries.length > 0 : field === 'money' ? f.money !== 'any' : f[field].length > 0);

export const applyFilters = (results, filters) => results.filter((r) => FIELDS.every((k) => TESTS[k](r, filters)));
export const isFiltered = (f) => FIELDS.some((k) => isOn(f, k));

/** How many each choice of one filter would show, with the other filters left as they are. */
export function countsFor(results, filters, field) {
  const base = applyFilters(results, without(filters, ['regions', 'countries'].includes(field) ? 'places' : field));
  if (field === 'money') return new Map(['full', 'some', 'any'].map((m) => [m, base.filter((r) => moneyFits(money(r.programme), m)).length]));
  if (field === 'regions') return new Map(REGIONS.map((x) => [x, base.filter((r) => TESTS.places(r, { regions: [x], countries: [] })).length]));
  const values = { kinds: (r) => [r.programme.kind], countries: (r) => [placeOf(r.programme), ...through(r.programme)], verdicts: (r) => [r.verdict] }[field];
  const out = new Map();
  for (const r of base) for (const v of values(r)) out.set(v, (out.get(v) ?? 0) + 1);
  return out;
}

/** When nothing is left: the one filter whose removal brings back the most. */
export function whichToDrop(results, filters) {
  const gains = FIELDS.filter((k) => isOn(filters, k)).map((field) => ({ field, count: applyFilters(results, without(filters, field)).length }));
  return gains.sort((a, b) => b.count - a.count)[0] ?? null;
}
export const dropFilter = without;

/** Saved filters may be older than the data. Keep only choices that still exist. */
export function cleanFilters(saved, programmes) {
  const places = new Set(programmes.flatMap((p) => [placeOf(p), ...through(p)]));
  const list = (v, ok) => (Array.isArray(v) ? [...new Set(v.filter(ok))] : []);
  const f = saved && typeof saved === 'object' ? saved : {};
  const known = (m) => (['full', 'some'].includes(m) ? m : 'any');
  // Saved before the wish existed: the answer to the question used to be a strict filter.
  const old = !('wish' in f);
  return {
    kinds: list(f.kinds, (k) => KINDS.includes(k)),
    regions: list(f.regions, (r) => REGIONS.includes(r)),
    countries: list(f.countries, (c) => places.has(c)),
    money: old ? 'any' : known(f.money),
    wish: known(old ? f.money : f.wish),
    verdicts: list(f.verdicts, (v) => VERDICTS.includes(v)),
    text: typeof f.text === 'string' ? f.text.slice(0, 60) : '',
  };
}

const time = (r) => (r.programme.deadline ? new Date(r.programme.deadline).getTime() : r.programme.opens ? 8e15 : 8.5e15);
const PAYS = { full: 0, need: 1, home: 2, part: 3, ask: 4, none: 5 };
/** The programme names the student's own field, and they are in it. */
export const yours = (r) => (r.rules ?? []).some((x) => x.rule.kind === 'major' && x.state === 'met');
const NEAR = 21 * 86400e3;
/** Best fit inside one status: closing within three weeks, then the student's own field, then open now, then the day it closes. */
function byFit(today) {
  const at = (r) => (r.programme.deadline ? new Date(r.programme.deadline).getTime() : Infinity);
  const place = (r) => (r.notOpenYet ? 3 : at(r) - today < NEAR ? 0 : yours(r) ? 1 : 2);
  return (a, b) => place(a) - place(b) || (at(a) === at(b) ? 0 : at(a) - at(b));
}
export function sortBy(results, how, today = new Date()) {
  if (how === 'deadline') return [...results].sort((a, b) => time(a) - time(b));
  if (how === 'money') return sortStation(results).sort((a, b) => PAYS[money(a.programme)] - PAYS[money(b.programme)]);
  const order = byFit(today);
  return sortStation(results).sort((a, b) => (a.verdict === b.verdict ? order(a, b) : 0));
}

/** The station's parts, in the order a student cares about. What has not opened yet waits on its own, ready or not. */
export function sections(results) {
  const part = (r) => (r.gone ? 'gone' : r.notOpenYet && r.verdict !== 'no' ? 'later' : r.verdict ?? 'ask');
  return ['on', 'papers', 'ask', 'later', 'no', 'gone'].map((key) => ({ key, results: results.filter((r) => part(r) === key) })).filter((s) => s.results.length);
}

/** Everything a half-filled card has not ruled out. */
export const possible = (programmes, card, today = new Date()) => programmes.map((p) => judge(p, card ?? {}, {}, today)).filter((r) => !r.gone && r.verdict !== 'no');
