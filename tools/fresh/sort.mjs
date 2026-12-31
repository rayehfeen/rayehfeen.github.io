// Turns what each site's list says into one short, honest list. No network here: see collect.mjs.
import { createHash } from 'node:crypto';
import { countryList } from '../../public/js/core/countries.js';

const squeeze = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const day = (v) => { const d = new Date(v ?? NaN); return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10); };
const daysApart = (a, b) => (Date.parse(b) - Date.parse(a)) / 86400e3;

/* ---------- what kind of place ---------- */
// People who run such programmes are not students in them.
const STAFF = /\b(interns?(hips?)?|students?|graduates?|volunteers?|trainees?|scholarships?)\b\W+(program(me)?s?\W+)?(manager|coordinator|recruiter|lead|supervisor|advisor|adviser|officer|success|specialist|director)\b|\b(recruiter|manager|head|director|coordinator|supervisor|responsible)\b.*\b(interns|internships?|graduates|trainees|students|volunteers)\b/i;
const KIND = [
  ['research', /\b(?<!market )(?<!user )research (summer )?(interns?(hips?)?|trainee(ship)?s?|studentships?)\b|\b(summer|undergraduate) research\b(?! (analyst|associate|manager))/i],
  ['internship', /\b(interns?|internships?|working students?|werkstudent\w*|praktikum|praktikant\w*|trainees?|traineeships?|(?<!ph\.?d )studentships?|stagiaires?|apprentic\w+|co-?op|new grads?|alternance|becari[oa]s?)\b|^stage\b(?! manager)/i],
  ['phd', /\b(ph\.?\s?d\.?\s+(positions?|students?|candidates?|fellowships?|scholarships?|studentships?|programme?s?)|doctoral\s+(students?|candidates?|researchers?|programme?s?|positions?|fellowships?)|doktorand\w*|phd (in|at))\b|sciences? phd\b/i],
  ['volunteer', /\b(volunteers?|volunteering|volontaires?|voluntari[oa]s?)\b/i],
  ['masters', /\b(master['’]?s|MSc|M\.Sc|MBA|LL\.?M)\b/],
  ['masters', /\bmaster['’]?s\b/i],
  // A scholarship whose title names no level stays without one: calling it a master's would be a guess.
  ['scholarship', /\b(scholarships?|fellowships?)\b/i],
];
const BACHELOR = /\b(undergraduates?|bachelor['’]?s?)\b.*\bscholarships?\b|\bscholarships?\b.*\b(undergraduates?|bachelor['’]?s?)\b/i;
// Only the scholarship sites use these words for something to apply to. On a hiring board a "camp" needs a cook.
const NEWS_KIND = [
  ['bachelor', BACHELOR],
  ['contest', /\b(competitions?|contests?|olympiads?|hackathons?)\b/i],
  ['exchange', /\bexchange (program(me)?s?|scholarships?)\b|\b(summer|winter|spring|autumn) schools?\b|\b(youth|young|student|culture|leadership|summer|winter)\b.*\b(camps?|summits?|forums?|conferences?)\b/i],
  ['course', /\b(summer|short) courses?\b/i],
];
/** @returns the kind, or null when this is not a place for a student */
export function kindOf(title, news = false) {
  if (STAFF.test(title)) return null;
  const kind = KIND.find(([, test]) => test.test(title))?.[0] ?? null;
  if (kind && kind !== 'scholarship') return kind;
  return news ? NEWS_KIND.find(([, test]) => test.test(title))?.[0] ?? kind : BACHELOR.test(title) ? null : kind;
}

/* ---------- which field, by the groups of majors ---------- */
const FIELD = {
  computing: /\b(software|developer|data|machine learning|ml|ai|it|cyber\w*|security engineer\w*|computer|cloud|devops|programming|backend|front-?end|full-?stack|firmware|informatics|research engineer|qa|artificial intelligence)\b/i,
  engineering: /\b(mechanical|electrical|electronics?|civil|structural|chemical engineer\w*|hardware|manufacturing|mechatronics?|robotics?|aerospace|automotive|industrial|materials|building|water|transportation|energy|power|architect(ure|ural)?|bim|construction|process engineer\w*|geotechnical|propulsion|embedded)\b|\bengineering (intern|studentship|student|trainee)/i,
  health: /\b(health|medical|medicine|clinical|pharma\w*|nurs\w+|dental|biomedical|epidemiolog\w+|veterinary|physiotherap\w+|humanitarian health|nutrition)\b/i,
  science: /\b(biolog\w+|chemis\w+|physics|environment\w*|ecolog\w+|geolog\w+|laborator\w+|lab|microbiolog\w+|genom\w+|math\w*|statistic\w*|climate|scientific|research scientist|neuroscience|sustainab\w+)\b/i,
  agriculture: /\b(agricultur\w*|farm\w*|food|forestry|agronom\w+|livestock)\b/i,
  business: /\b(marketing|finance|financial|account(ing|ant|s)|audit\w*|business|sales|hr|human resources|legal|law|procurement|supply chain|logistics|economi\w+|political|policy|management|consult\w+|operations|tax|trading|trader|public administration|governance|e-?commerce|buyer|merchand\w+|risk|investment|programme)\b/i,
  humanities: /\b(communications?|media|journalis\w+|design\w*|graphic|content|translat\w+|language|education|teach\w*|psycholog\w+|sociolog\w+|social|history|archaeolog\w+|art|arts|tourism|hotel|hospitality|front office|kitchen|culinary|events?|editorial|gender|human rights|photograph\w*|video|ux|ui|culture|cultural)\b/i,
};
// A journalist writes about health or business without studying it.
const PRESS = /\b(journalis\w+|investigative report\w+|reporters?|newsroom)\b/i;
export const fieldsOf = (title) => (PRESS.test(title) ? ['humanities'] : Object.keys(FIELD).filter((k) => FIELD[k].test(title)));

/* ---------- who may apply, when the title itself says so ---------- */
const AFRICA = 'DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW'.split(' ');
const PEOPLE = { Nigerian: ['NG'], 'South African': ['ZA'], Ugandan: ['UG'], Kenyan: ['KE'], Ghanaian: ['GH'], Tanzanian: ['TZ'], Rwandan: ['RW'], Ethiopian: ['ET'], Zambian: ['ZM'], Zimbabwean: ['ZW'], Cameroonian: ['CM'], Senegalese: ['SN'], Namibian: ['NA'], Egyptian: ['EG'], Sudanese: ['SD'], Moroccan: ['MA'], Tunisian: ['TN'], Algerian: ['DZ'], Jordanian: ['JO'], Lebanese: ['LB'], Palestinian: ['PS'], Syrian: ['SY'], Indian: ['IN'], Pakistani: ['PK'], Bangladeshi: ['BD'], Nepali: ['NP'], Filipino: ['PH'], Indonesian: ['ID'], Vietnamese: ['VN'], 'Southern African': 'AO BW LS MG MW MZ NA SZ ZA ZM ZW'.split(' '), 'West African': 'BJ BF CV CI GM GH GN GW LR ML MR NE NG SN SL TG'.split(' '), 'East African': 'BI DJ ER ET KE RW SO SS TZ UG'.split(' '), African: AFRICA };
const ASEAN = 'BN ID KH LA MM MY PH SG TH TL VN'.split(' ');
/** @returns the nationalities a title like "for young Nigerian graduates" is meant for, or undefined */
export function onlyFor(title) {
  if (/^ASEAN\b/.test(title)) return ASEAN;
  const after = /\bfor\b(.*)$/i.exec(title)?.[1] ?? '';
  return PEOPLE[Object.keys(PEOPLE).sort((a, b) => b.length - a.length).find((p) => new RegExp(`\\b${p}s?\\b`).test(after))];
}

/* ---------- where ---------- */
const NAMES = (() => {
  const { arab, rest } = countryList('en');
  const extra = { USA: 'US', 'U.S.': 'US', 'United States of America': 'US', UK: 'GB', England: 'GB', Scotland: 'GB', Wales: 'GB', 'United Arab Emirates': 'AE', Turkey: 'TR', Türkiye: 'TR', Czechia: 'CZ', 'Czech Republic': 'CZ', Deutschland: 'DE', Holland: 'NL', 'South Korea': 'KR', Korea: 'KR', Vietnam: 'VN', Palestine: 'PS', España: 'ES', Italia: 'IT', Österreich: 'AT', Schweiz: 'CH', Polska: 'PL', Brasil: 'BR', México: 'MX' };
  return [...[...arab, ...rest].map(([c, n]) => [n, c]), ...Object.entries(extra)].sort((a, b) => b[0].length - a[0].length);
})();
const STATES = 'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming';
const STATE = new RegExp(`,\\s*(?:(?:${STATES})\\b|(?:A[KLRZ]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY])(?![a-z]))`);
const TOWN = { 'new york': 'US', nyc: 'US', 'san francisco': 'US', seattle: 'US', chicago: 'US', boston: 'US', 'los angeles': 'US', london: 'GB', manchester: 'GB', edinburgh: 'GB', cambridge: null, paris: 'FR', lyon: 'FR', berlin: 'DE', munich: 'DE', münchen: 'DE', hamburg: 'DE', frankfurt: 'DE', stuttgart: 'DE', bonn: 'DE', amsterdam: 'NL', rotterdam: 'NL', 'the hague': 'NL', geneva: 'CH', zurich: 'CH', zürich: 'CH', vienna: 'AT', madrid: 'ES', barcelona: 'ES', lisbon: 'PT', milan: 'IT', rome: 'IT', brussels: 'BE', dublin: 'IE', stockholm: 'SE', copenhagen: 'DK', oslo: 'NO', helsinki: 'FI', warsaw: 'PL', prague: 'CZ', budapest: 'HU', bucharest: 'RO', istanbul: 'TR', cairo: 'EG', alexandria: null, dubai: 'AE', 'abu dhabi': 'AE', riyadh: 'SA', jeddah: 'SA', amman: 'JO', beirut: 'LB', nairobi: 'KE', 'addis ababa': 'ET', bangkok: 'TH', tokyo: 'JP', bengaluru: 'IN', bangalore: 'IN', hyderabad: 'IN', mumbai: 'IN', toronto: 'CA', vancouver: 'CA', montreal: 'CA', sydney: 'AU', melbourne: 'AU', 'mexico city': 'MX', 'são paulo': 'BR', santiago: 'CL', beijing: 'CN', shanghai: 'CN', 'hong kong': 'HK', seoul: 'KR', taipei: 'TW' };
const letter = 'A-Za-zÀ-ÿ';
const has = (text, word) => new RegExp(`(?<![${letter}])${word.replace(/\./g, '\\.')}(?![${letter}])`).test(text);
/** @returns a country code only when the text names the country, a state, or a town there is one of */
export function countryOf(text, states = true) {
  const t = squeeze(text);
  const found = NAMES.filter(([n]) => has(t, n));
  // "Atlanta, Georgia" is America; "Tbilisi, Georgia" is Georgia.
  if (found.length && !(found[0][1] === 'GE' && /\b(Atlanta|Savannah|Augusta|Alpharetta)\b/.test(t))) return found.reduce((a, b) => (t.indexOf(b[0]) < t.indexOf(a[0]) ? b : a))[1];
  if (states && STATE.test(t)) return 'US';
  const low = t.toLowerCase();
  return Object.entries(TOWN).find(([n]) => new RegExp(`(?<![${letter}])${n}(?![${letter}])`).test(low))?.[1] ?? null;
}

/* ---------- each site's own way of writing a list ---------- */
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const plainText = (s) => String(s ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => NAMED[n]);
const items = (xml) => xml.split(/<item[\s>]/).slice(1).map((x) => x.split('</item>')[0]);
const inside = (x, tag) => { const a = x.indexOf(`<${tag}>`); const b = x.indexOf(`</${tag}>`, a); return a < 0 || b < 0 ? '' : squeeze(plainText(x.slice(a + tag.length + 2, b))); };
const whole = (x) => { const words = /<content:encoded>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content:encoded>/.exec(x)?.[1] ?? ''; const home = /<link>\s*https?:\/\/([^/<]+)/.exec(x)?.[1] ?? ''; return words.length > 1500 && [...words.matchAll(/href=["']https?:\/\/([^/"']+)/g)].some(([, h]) => h !== home) ? { words } : {}; };
const nice = (s) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase()) : s);
const usDay = (s) => { const m = /(\d\d)\/(\d\d)\/(\d{4})/.exec(s ?? ''); return m ? `${m[3]}-${m[1]}-${m[2]}` : null; };
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([k, v]) => v !== undefined && v !== '' && (v !== null || k === 'country')));
// Lists of lists, adverts and advice are not a place to apply to.
const NOT_A_CALL = /^\W*(top\s|best\s|\d+\+?\s|how to|why |what |meet the|new scholarships|upcoming|deadline|list of|tips)|\b(sale|% off|(?<!summer |short )courses?|webinar|winners?|announced|recipients|on finding|startups?|entrepreneurs?|mid-?career|professionals|job opportunities|mistakes|guide|template|k-12|scholarships and fellowships)\b/i;

export const readers = {
  greenhouse: (d, src) => d.jobs.map((j) => ({ title: squeeze(j.title), org: squeeze(j.company_name ?? src.org), place: squeeze(j.location?.name), country: null, url: j.absolute_url, posted: day(j.first_published ?? j.updated_at) })),
  smartrecruiters: (d, src) => d.content.map((j) => clean({ title: squeeze(j.name), org: squeeze(j.company?.name ?? src.org), place: squeeze(j.location?.fullLocation ?? j.location?.city), country: j.location?.country?.toUpperCase() ?? null, remote: j.location?.remote || undefined, url: `https://jobs.smartrecruiters.com/${j.company.identifier}/${j.id}`, posted: day(j.releasedDate) })),
  lever: (d, src) => d.map((j) => clean({ title: squeeze(j.text), org: src.org, place: squeeze(j.categories?.location), country: j.country ?? null, remote: j.workplaceType === 'remote' || undefined, url: j.hostedUrl, posted: day(j.createdAt), words: [j.descriptionPlain, ...(j.lists ?? []).map((l) => `${l.text}\n${l.content}`), j.additionalPlain].filter(Boolean).join('\n') })),
  ashby: (d, src) => d.jobs.filter((j) => j.isListed !== false).map((j) => clean({ title: squeeze(j.title), org: src.org, place: squeeze([j.location, j.address?.postalAddress?.addressCountry].filter(Boolean).join(', ')), country: null, remote: j.isRemote || undefined, url: j.jobUrl, posted: day(j.publishedAt), words: j.descriptionHtml ?? j.descriptionPlain })),
  un(xml) {
    return items(xml).flatMap((x) => {
      const about = inside(x, 'description');
      const of = (name) => squeeze(new RegExp(`${name}\\s*:\\s*([^<]*)`).exec(about)?.[1]);
      if (of('Level') !== 'I-1') return [];
      return [clean({ title: inside(x, 'title'), org: of('Department/Office') || 'United Nations', place: nice(of('Duty Station')), country: null, url: inside(x, 'link'), about: of('Job Family') || undefined, posted: usDay(of('Posted Date')) ?? undefined, closes: usDay(of('Deadline')) ?? undefined, kind: 'internship' })];
    });
  },
  // Some blogs send the whole post with its links in the feed, so its page need not be opened.
  news: (xml, src) => items(xml).map((x) => ({ title: inside(x, 'title'), org: src.name, place: '', country: null, url: inside(x, 'link'), posted: day(inside(x, 'pubDate')), news: true, ...whole(x) })).filter((x) => x.title && !NOT_A_CALL.test(x.title)),
};

/* ---------- the list people see ---------- */
const EACH = 40; // the most one organisation may show
const OLD = { news: 60, jobs: 300 };
const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch { return null; } };

// What is left of a title once the words every scholarship blog adds are gone.
const NOISE = new Set("the a an and of in at for to on by with study fully funded funding paid partially apply now open international students student scholarship scholarships fellowship fellowships internship internships program programme program's stipend tuition fee waiver university deadline announced young up merit based".split(' '));
// What stands in brackets is left out, unless it is the short name: "(GLF)".
const heart = (title) => new Set(title.split('|')[0].replace(/\((?![A-Z]{2,8}\)).*?\)/g, ' ').toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 1 && !NOISE.has(w)).map((w) => w.replace(/s$/, '')));
// Words that many programmes share: the country, the season, the level.
const COMMON = new Set([...NAMES.flatMap(([n]) => n.toLowerCase().split(/[^\p{L}]+/u)), ...'usa uk africa europe asia summer winter spring autumn research graduate undergraduate postgraduate bachelor master phd doctoral student course'.split(' ')].map((w) => w.replace(/s$/, '')));
const own = (a, b) => [...a].some((w) => !b.has(w) && !COMMON.has(w));
/** Mostly the same words, and not a name of its own on each side: one university's summer programme is not another's. */
const alike = (a, b) => { const both = [...a].filter((w) => b.has(w)).length; return both > 0 && (both / (a.size + b.size - both) >= 0.6 || (both >= 3 && both / Math.min(a.size, b.size) >= 0.75)) && !(own(a, b) && own(b, a)); };
const NO_PLACE = /^(in-?office|hybrid|remote|distributed|n\/?a|multiple locations|various)$/i;

export function tidy(raw, today) {
  const seen = new Set();
  const perOrg = new Map();
  const out = [];
  for (const r of [...raw].sort((a, b) => (b.posted ?? '').localeCompare(a.posted ?? ''))) {
    const url = safeUrl(r.url);
    const title = squeeze(r.title).slice(0, 160);
    const kind = r.kind ?? kindOf(title, r.news);
    // On a hiring page a "fellowship" is a job for someone who finished; only the scholarship sites mean students.
    if (!url || !kind || !title || (kind === 'scholarship' && !r.news)) continue;
    if (r.closes && r.closes < today) continue;
    if (r.posted && daysApart(r.posted, today) > (r.news ? OLD.news : OLD.jobs)) continue;
    const same = `${title}|${r.org}|${r.place}`.toLowerCase();
    if (seen.has(same) || seen.has(url)) continue;
    const n = perOrg.get(r.org) ?? 0;
    if (n >= EACH) continue;
    perOrg.set(r.org, n + 1); seen.add(same).add(url);
    const where = squeeze(r.place).replace(/(,\s*)+,/g, ',').slice(0, 90);
    out.push(clean({ id: createHash('sha256').update(url).digest('hex').slice(0, 12), kind, title, org: squeeze(r.org).slice(0, 90), place: NO_PLACE.test(where) ? undefined : where, country: r.country ?? countryOf(where) ?? countryOf(title, false), remote: r.remote || /\bremote\b/i.test(where) || undefined, news: r.news, only: onlyFor(title), fields: fieldsOf(`${title} ${r.about ?? ''}`), url, posted: r.posted ?? undefined, closes: r.closes, src: r.src, words: r.words }));
  }
  return noTwins(out);
}

/** Blogs write about the same scholarship. The list comes newest first, so the first one stays. */
function noTwins(list) {
  const told = [];
  return list.filter((x) => {
    if (!x.news) return true;
    const h = heart(x.title);
    const again = told.some((t) => alike(t, h));
    told.push(h); // a repeat is remembered too: the third post may sound like the second, not the first
    return !again;
  });
}

const pageKey = (u) => { try { const x = new URL(u); const path = x.pathname.replace(/\/+$/, ''); return path && x.host.replace(/^www\./, '') + path; } catch { return ''; } };
/** Once the posts are read: two that lead to the same official page tell of one thing. The one that knows its last day stays. */
export function oneEach(list) {
  const kept = new Map();
  for (const x of list) {
    const key = x.news && pageKey(x.official) ? `${x.kind}|${pageKey(x.official)}` : x.id;
    const old = kept.get(key);
    if (!old || (x.closes && !old.closes)) kept.set(key, x);
  }
  const stay = new Set(kept.values());
  return list.filter((x) => stay.has(x));
}

const REST = 7; // days a silent site keeps its last list
/** Puts today's answers over yesterday's list. @param results [{ id, items } | { id, error }] */
export function merge(before, results, today) {
  const first = new Map(before.items.map((x) => [x.id, x.seen]));
  const was = new Map((before.sources ?? []).map((s) => [s.id, s]));
  const items = [];
  const sources = results.map((r) => {
    const last = r.items ? today : was.get(r.id)?.last ?? null;
    const kept = r.items ?? (last && daysApart(last, today) <= REST ? before.items.filter((x) => x.src === r.id && !(x.closes && x.closes < today)) : []);
    items.push(...kept.map((x) => ({ ...x, seen: first.get(x.id) ?? today })));
    return { id: r.id, ok: Boolean(r.items), last, count: kept.length };
  });
  const newest = items.sort((a, b) => (b.posted ?? b.seen).localeCompare(a.posted ?? a.seen) || a.id.localeCompare(b.id));
  return { updated: today, sources, items: noTwins(newest) };
}
