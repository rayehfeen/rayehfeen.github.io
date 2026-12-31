// Reads the full words of one ad and keeps what decides for a student: who may apply, until when, and the ad's own sentence for it.
// No network here: see collect.mjs. What an ad does not say stays unsaid.
import { countryOf } from './sort.mjs';

const CODES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', bull: '•', hellip: '…', middot: '·', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', euro: '€', pound: '£' };
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&([a-z]+);/gi, (all, n) => CODES[n] ?? all);

/** A page as plain lines. Boards send their HTML written as text, so it is decoded before the tags go. */
export function plainPage(html) {
  let s = String(html ?? '');
  if (!/<[a-z]/i.test(s) && /&lt;[a-z]/i.test(s)) s = decode(s);
  return decode(s.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ').replace(/<(?:br|\/p|\/li|\/h\d|\/div|\/tr|\/ul|\/ol|\/section)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '))
    .replace(/[^\S\n]+/g, ' ').replace(/ ?\n[\n ]*/g, '\n').trim();
}

// "U.S. citizen" and "e.g. Berlin" do not end a sentence.
const sentences = (text) => text.split(/\n+|(?<=[.!?])(?<!\b(?:[A-Z]\.[A-Z]|[A-Z]\.[A-Z]\.[A-Z]|e\.g|i\.e|Ph\.D|etc|Inc|Dr|No|vs|approx)\.)\s+(?=[A-ZÀ-Ý“"•(])/).map((s) => s.replace(/^[\s•►–—*·\-]+/, '').trim()).filter((s) => s.length > 3);
const cut = (s, n = 180) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}…`);

/* ---------- a door that is closed to anyone without local papers ---------- */
const SOFT = /\b(regardless|without regard|equal (employment )?opportunit\w+|discriminat\w+|not required|a plus|beneficial|preferred|nice to have|non-?\s?(U\.?S\.?|citizens?|nationals?)|not (U\.?S\.?|a|an)? ?(\w+ )?citizens?|around the world|international (students|applicants|candidates)|all nationalities|if (available|applicable)|any (required|necessary))\b/i;
const NO = "not|unable|unavailable|cannot|can['’]?t|won['’]?t";
const VISA = '(?:visa (?:sponsorship|support|assistance|applications?)|sponsorship|immigration (?:case|support)|(?:work|migrant|employment) visas?)';
const WHOSE = { US: /\bU\.?S\.?(?= )|\bAmerican\b/, GB: /\bBritish\b|\bUK\b/, DE: /\bGerman\b/, FR: /\bFrench\b/, CA: /\bCanadian\b/ };
const DOORS = [
  ['citizen', /\b(U\.?S\.?|American|British|UK|German|French|Canadian)\b.{0,6}\bcitizen|\bcitizenship is required\b|\bcitizens? only\b|\bsecurity clearance\b.{0,80}\brequired\b|\b(active|eligible)\b.{0,30}\bsecurity clearance\b/i],
  ['local', /\bABA-accredited\b/i],
  ['permit', new RegExp(`\\b${VISA}\\b[^.]{0,70}\\b(${NO})\\b|\\b(${NO}|without|no)\\b[^.]{0,110}\\b${VISA}\\b|\\b(${NO})\\b[^.]{0,20}\\bsponsor\\b`, 'i')],
  ['permit', /\b(must|required?|requires|needed|applicants?|candidates?)\b[^.]{0,90}\b(authori[sz]ed to work|right to work|eligible to work|work(ing)? authori[sz]ation|work permit|authori[sz]ation to work)\b|\b(authori[sz]ed to work|right to work|work authori[sz]ation|work permit)\b[^.]{0,60}\b(is|are) (required|needed)\b|^right to work in\b/i],
];
const STUDIES_IN = /\b(?:enrolled|students?)\b[^.]{0,110}\b(?:university|universities|institutions?|colleges?|organi[sz]ations?|schools?)\b[^.]{0,20}?\bin\b (.{2,40})/i;
const DEGREE_FROM = /\b(?:degree|diploma)\b[^.]{0,110}\bfrom an? (?:\w+ )?(?:university|college|school|institution)\b in (.{2,40})/i;

function doorOf(all, blog) {
  const found = all.flatMap((s) => {
    if (SOFT.test(s)) return [];
    // A blog writes about studying in a country; a hiring page writes about already being there.
    const there = !blog && (STUDIES_IN.exec(s) ?? DEGREE_FROM.exec(s))?.[1];
    const at = there && countryOf(there.replace(/^the /i, ''));
    if (at) return [['local', s, at]];
    const door = DOORS.find(([, re]) => re.test(s));
    if (!door || (door[0] === 'permit' && /\bexport\b/i.test(s))) return [];
    return [[door[0], s, door[0] === 'citizen' ? Object.keys(WHOSE).find((c) => WHOSE[c].test(s)) : undefined]];
  });
  return ['citizen', 'local', 'permit'].map((need) => found.find(([n]) => n === need)).find(Boolean);
}
const SPONSORS = /\bwe\b[^.]{0,40}\b(sponsor|support|provide|offer|cover|arrange)\b[^.]{0,30}\bvisas?\b|\bvisa (sponsorship|support|assistance)\b[^.]{0,20}\b(available|provided|offered|included)\b/i;
const HOUSING = /\b(housing|accommodation|relocation)\b[^.]{0,30}\b(stipend|allowance|bonus|assistance|coverage|included|provided|covered)\b|\b(stipend|bonus|assistance|allowance)\b[^.]{0,30}\b(housing|relocation)\b/i;

/* ---------- who they want ---------- */
const WANT = /\b(currently|must be|you are|you['’]re|should be)\b[^.]{0,30}\b(pursuing|enrolled|studying|graduating)\b|^(pursuing|enrolled|studying)\b|\b(penultimate|final)[- ]year\b|\bgraduation date\b|\bbe enrolled in\b|\bbe a student\b|\bhigh[- ]school (students?|pupils?)\b|\b(planning on|will be) graduating\b|\bstudents? (enrolled|currently|in their)\b/i;
const NOT_WANT = /\bgraduates? into\b|conflicting|conflict with/i;
const BACHELOR = /\b(bachelor|undergrad\w*|B\.?\s?S\.?c?\.?|B\.?A\.?|college student|first degree|\d(rd|th) (or \d(rd|th) )?(or final[- ])?year)(?![a-z])/i;
const MASTER = /\b(master|M\.?S\.?c?\.?|MBA|graduate (program|degree|student)|postgraduate)(?![a-z])/i;
const PHD = /\b(ph\.?\s?d|doctora(l|te))/i;
function levelsOf(s) {
  if (/\bhigh[- ]school (students?|pupils?|juniors?|seniors?)\b/i.test(s)) return ['school'];
  const has = [BACHELOR.test(s), MASTER.test(s), PHD.test(s)];
  if (/\bor (higher|above)\b/i.test(s)) for (let i = has.indexOf(true); i >= 0 && i < 3; i++) has[i] = true;
  const names = ['bachelor', 'master', 'phd'].filter((_, i) => has[i]);
  return names.length ? names : undefined;
}
const GRADUATES = /\bgraduat(ing|ion)\b|\bgraduate (in|by|before|after|between|no later)\b/i;
/** The years someone may graduate in: [from, to], where null is open. */
function gradOf(all) {
  for (const s of all) {
    const at = s.search(GRADUATES);
    if (at < 0 || NOT_WANT.test(s)) continue;
    const rest = s.slice(at);
    // A year far behind the last one is about something else, such as the first day of work.
    let end = 0;
    const years = [...rest.matchAll(/\b20(2[4-9]|3\d)\b/g)].filter((m) => { const near = !end || m.index - end < 40; if (near) end = m.index + 4; return near && end === m.index + 4; }).map((m) => Number(m[0]));
    if (!years.length) continue;
    const [from, to] = [Math.min(...years), Math.max(...years)];
    const upTo = rest.slice(0, end);
    if (/\b20\d\d\b[^.]{0,6}\b(or (later|after|beyond)|onwards?)\b/i.test(rest.slice(0, end + 16))) return [from, null];
    if (/\b20\d\d\b[^.]{0,6}\bor (before|earlier)\b/i.test(rest.slice(0, end + 16))) return [null, to];
    if (/\bafter\b[^.]{0,20}\b20\d\d$/i.test(upTo) && years.length === 1) return [from, null];
    if (/\b(by|before|no later than)\b[^.]{0,20}\b20\d\d$/i.test(upTo) && years.length === 1) return [null, to];
    return [from, to];
  }
  return undefined;
}

/* ---------- the last day ---------- */
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const DATE = new RegExp(`\\b(?:${MONTH}\\.? (\\d{1,2})(?:st|nd|rd|th)?,? (20\\d\\d)|(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${MONTH}\\.?,? (20\\d\\d)|(20\\d\\d)-(\\d\\d)-(\\d\\d))\\b`, 'gi');
const LAST = /\b(deadlines?|closing date|last (day|date) (to|for) (apply|appl\w+)|apply (by|before|until|no later than)|applications?\b[^.]{0,40}\b(by|before|until|close[sd]?|due|end)|open until|closes on)\b/i;
function closesOf(all, today) {
  const days = all.flatMap((s) => {
    const at = s.search(LAST);
    if (at < 0) return [];
    return [...s.slice(at, at + 160).matchAll(DATE)].slice(0, 1).map(([, m1, d1, y1, d2, m2, y2, y3, mm, dd]) => {
      const iso = y3 ? `${y3}-${mm}-${dd}` : `${y1 ?? y2}-${String(MONTHS.indexOf((m1 ?? m2).slice(0, 3).toLowerCase()) + 1).padStart(2, '0')}-${String(d1 ?? d2).padStart(2, '0')}`;
      return { day: iso, says: s };
    }).filter(({ day }) => !Number.isNaN(Date.parse(day)));
  }).sort((a, b) => a.day.localeCompare(b.day));
  return days.find(({ day }) => day >= today) ?? days.at(-1);
}

/* ---------- the language ---------- */
const SMALL = {
  en: 'the and of to in for with you we our your is are', de: 'und der die das wir du mit für ist bei dich dein eine einen im den', fr: 'le la les des et nous vous pour une dans est votre notre du au', es: 'el los las y para una en con nuestro tu que del', it: 'il di che per con una sono nostro della gli nel', pt: 'os as para uma com nosso você em do da que', nl: 'de het een van en voor je wij met zijn', pl: 'i w z na do się oraz dla jest praca', tr: 've bir için ile olarak bu', cs: 'a v na se s pro je do jsme', hu: 'és a az egy hogy van nem', ro: 'și în de la cu pentru este o',
};
const COUNT = Object.fromEntries(Object.entries(SMALL).map(([k, v]) => [k, new Set(v.split(' '))]));
const SPOKEN = { German: 'de', French: 'fr', Spanish: 'es', Italian: 'it', Portuguese: 'pt', Turkish: 'tr', Dutch: 'nl', Polish: 'pl', Czech: 'cs', Hungarian: 'hu', Romanian: 'ro', Mandarin: 'zh', Chinese: 'zh', Japanese: 'ja', Korean: 'ko' };
const NEEDED = new RegExp(`\\b(fluen\\w+|native|proficien\\w+|excellent|very good|strong|business[- ]level|good)\\b[^.]{0,40}\\b(${Object.keys(SPOKEN).join('|')})\\b|\\b(${Object.keys(SPOKEN).join('|')})\\b[^.]{0,30}\\b(fluen\\w+|native|proficien\\w+|required|mandatory|(at )?(C1|B2|C2))\\b`, 'i');
function langOf(text, all) {
  const words = text.slice(0, 5000).toLowerCase().split(/[^\p{L}]+/u);
  const n = Object.fromEntries(Object.keys(COUNT).map((k) => [k, words.filter((w) => COUNT[k].has(w)).length]));
  const [best] = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
  if (best !== 'en' && n[best] > n.en * 1.5 && n[best] >= 4) return best;
  if (/[\u4e00-\u9fff]{4}/.test(text)) return 'zh';
  const s = all.find((x) => NEEDED.test(x) && !/\b(a plus|preferred|advantage|nice to have|beneficial|desirable|bonus|assets?|or (english|another|other|any)|english,? or \w+)\b|\bone of\b/i.test(x));
  const m = s && NEEDED.exec(s);
  return m ? SPOKEN[Object.keys(SPOKEN).find((k) => k.toLowerCase() === (m[2] ?? m[3]).toLowerCase())] : undefined;
}

/* ---------- money ---------- */
const UNPAID = /\bunpaid\b|\bnot\b[^.]{0,20}\b(remunerated|compensated|paid)\b|\bwithout (pay|salary|remuneration)\b|\bno (salary|remuneration|compensation)\b/i;
const PAID = /\bpaid (summer |full-time )?(internship|traineeship|placement)\b|\b(hourly|monthly|base|starting|annual)( base)? (rate|pay|salary|range|wage)\b|\b(pay|salary) range\b|\bsalary for this\b|[$€£] ?[\d.,]+( ?-[^.]{0,14})? ?(USD|EUR|GBP)?\/ ?(per |an? )?(h(ou)?r|month|year|week)\b/i;
const PERK = /\b(leave|lunch\w*|coffee|fertility|wellness|child|revenue|sales of)\b/i;

// Only in a blog's post. On a company's own page these words are a warning about cheats.
const SUM = '(?:(?:US|HK|CA|AU|NT|S|A|C)?\\$|€|£|¥|(?:USD|EUR|GBP|CNY|RMB|JPY|HKD|CHF|CAD|AUD|TWD) ?)\\d(?:[\\d,.]*\\d)?|\\d(?:[\\d,.]*\\d)? ?(?:USD|EUR|GBP|CNY|RMB|JPY|HKD|CHF|yen|euros?|dollars)';
const FEE = /(?<!\bvisa )\b(application|registration|entry|submission) fees?\b/i;
const FEE_SUM = new RegExp(`(${SUM})\\b[^.]{0,20}?\\b(?:application|registration|entry|submission) fee|\\b(?:application|registration|entry|submission) fees?\\b(?: of| is|:)? ?(${SUM})`, 'i');
const NO_FEE = /\b(no|not|never|without|waive\w*|cover\w*)\b[^.]{0,70}\bfees?\b|\bfees?\b[^.]{0,20}\b(waive\w*|not required|covered)\b|\?$/i;
const MUST_PAY = /\b(pay|paid|payment|charge[ds]?|requires?|required|non-?refundable|appl(y|ies)|proof of)\b/i;
const MUST_BUY = /\brequired\b[^.]{0,30}\bpurchase\b/i;
/** @returns the amount as the post writes it, true when it names none, or undefined when no money is asked for the application */
function feeOf(all) {
  const about = all.filter((s) => FEE.test(s) && !NO_FEE.test(s));
  const sum = about.map((s) => FEE_SUM.exec(s)).find(Boolean);
  if (sum) return (sum[1] ?? sum[2]).trim();
  return about.some((s) => MUST_PAY.test(s)) || all.some((s) => MUST_BUY.test(s)) || undefined;
}

/* ---------- which ages ---------- */
const AGES = /\b(\d\d)\s?(?:–|-|to|and)\s?(\d\d)\b/;
const ABOUT_AGE = /\b(aged?|ages|years? old|years of age)\b/i;
const NOT_THEIRS = /\b(children|people|pupils|adults|participants) aged\b|\b(priority|generally|typically|usually|preferably|experience|work(ing)? with)\b/i;
/** @returns [from, to] when the post gives both ends for the one who applies */
function agesOf(all) {
  for (const s of all) {
    const m = ABOUT_AGE.test(s) && !NOT_THEIRS.test(s) && AGES.exec(s);
    if (m && Number(m[1]) >= 10 && Number(m[1]) < Number(m[2]) && Number(m[2]) <= 70) return [Number(m[1]), Number(m[2])];
  }
  return undefined;
}

/* ---------- which years ---------- */
const FINAL = /\bfinal (academic )?year of (a|the|an|your) (first|bachelor|undergrad)|\b(final|last)[- ]year (bachelor|undergrad|student)/i;
const NEAR_FINAL = /\bpenultimate\b|\b3rd (or|and) (4th|final|last)[- ]?year\b|\bthird (or|and) (fourth|final)[- ]year\b|\blast two years\b/i;

/** @param world an organisation of all countries: a word about visas there is advice, not a closed door
 *  @param blog someone writing about the place, not the place itself
 *  @returns what the ad itself says, and only that: { need, at, says, visa, housing, pay, levels, student, last, grad, closes, lang, fee, ages } */
export function factsOf(text, { country, today, world = false, blog = false }) {
  const all = sentences(text);
  const door = world ? undefined : doorOf(all, blog);
  const who = all.find((s) => WANT.test(s) && !SOFT.test(s) && !NOT_WANT.test(s));
  const near = (re) => all.some((s) => re.test(s) && !SOFT.test(s));
  const day = closesOf(all, today);
  const out = {
    need: door?.[0], at: door?.[2] && door[2] !== country ? door[2] : undefined, says: door ? cut(door[1]) : who && cut(who),
    visa: (!door && all.some((s) => SPONSORS.test(s) && !new RegExp(`\\b(${NO})\\b`, 'i').test(s))) || undefined,
    housing: all.some((s) => HOUSING.test(s) && !/reasonable|disabilit|\bmay be eligible\b/i.test(s) && !new RegExp(`\\b(${NO}|no)\\b`, 'i').test(s)) || undefined,
    pay: all.some((s) => UNPAID.test(s) && !PERK.test(s)) ? false : all.some((s) => PAID.test(s) && !PERK.test(s)) || undefined,
    fee: blog ? feeOf(all) : undefined, ages: blog ? agesOf(all) : undefined, levels: who && levelsOf(who), last: near(NEAR_FINAL) ? 2 : near(FINAL) ? 1 : undefined, grad: gradOf(all), closes: day?.day, lang: langOf(text, all),
    student: (who && /\b(currently|must be)\b[^.]{0,30}\b(pursuing|enrolled|studying)\b/i.test(who) && !/recent|completed|graduated|or (a )?graduate\b/i.test(who)) || undefined,
  };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined));
}

/* ---------- from a blog post to the official page ---------- */
const NOT_OFFICIAL = /(^|\.)(facebook|twitter|x|t|telegram|whatsapp|wa|youtube|youtu|instagram|linkedin|pinterest|reddit|tiktok|google|bit|tinyurl|amazon|doubleclick|wp|wordpress|gravatar|opportunitiesforafricans|opportunitydesk|scholars4dev|opportunitiescircle|scholarshipscorner|profellow|mladiinfo|opportunitiesforyouth|scholarshipsads|afterschoolafrica|oyaop|oyaschool|opportunitiescorners|scholarshipunion)\.(com|org|net|me|be|ly|eu|website|co)$/i;
const ON_IT = [[/\bofficial\b/i, 5], [/\bapply (now|here|online|link)|\bapplication (form|portal|link|page)|\bclick here to apply\b|^\W*apply\W*$/i, 4], [/\bwebsite\b|\bvisit\b|\bmore (information|details)\b|\blearn more\b/i, 2]];
const BEFORE_IT = [[/\bofficial (\w+ ){0,2}(website|web ?page|page|site|link)\W*$/i, 5], [/\b(apply|visit|website|web ?page|more (information|details))\b( here| at| on| via| the| through| see)*\W*$/i, 3]];
const HREF = /<a\b[^>]*?href=["']([^"']+)["'][^>]*>([\s\S]{0,300}?)<\/a>/gi;
// A link that pays the blog, not the page of the place itself.
const PAID_LINK = /\/(aff|affiliates?|ref|refer)\/|[?&](ref|aff|affiliate)(_?id)?=/i;
/** @returns the official page a post points to, or null when it is not clear */
export function officialLink(html, from) {
  const page = String(html);
  const home = new URL(from).hostname.replace(/^www\./, '');
  let best = null;
  for (const m of page.matchAll(HREF)) {
    let u; try { u = new URL(decode(m[1]), from); } catch { continue; }
    if (u.protocol !== 'https:' || u.hostname.replace(/^www\./, '') === home || NOT_OFFICIAL.test(u.hostname) || PAID_LINK.test(u.href)) continue;
    const before = plainPage(page.slice(Math.max(0, m.index - 400), m.index).replace(/^[^<]*>/, ' ')).split('\n').at(-1).slice(-80);
    const score = Math.max(ON_IT.find(([re]) => re.test(plainPage(m[2])))?.[1] ?? 0, BEFORE_IT.find(([re]) => re.test(before))?.[1] ?? 0);
    if (score > (best?.score ?? 0)) best = { score, url: u.href };
  }
  return best?.url ?? null;
}

/* ---------- from day to day ---------- */
export const RULES = 2; // raise it when the reading gets better: every ad is then read again
const WEEK = 7;
const FACTS = ['need', 'at', 'says', 'visa', 'housing', 'pay', 'levels', 'student', 'last', 'grad', 'lang', 'fee', 'ages', 'official', 'closes', 'read'];

/** @returns the address with the full words of an ad, or null when its list already brought them */
export function pageOf({ src, url, news }) {
  if (news) return url;
  if (src.startsWith('greenhouse-')) {
    const job = (/[?&]gh_jid=(\d+)/.exec(url) ?? /jobs\/(\d+)/.exec(url))?.[1];
    return job ? `https://boards-api.greenhouse.io/v1/boards/${src.slice(11)}/jobs/${job}` : null;
  }
  const smart = /^https:\/\/jobs\.smartrecruiters\.com\/([^/]+)\/(\d+)/.exec(url);
  if (smart) return `https://api.smartrecruiters.com/v1/companies/${smart[1]}/postings/${smart[2]}`;
  const un = src === 'un' && /jobSearchDescription\/(\d+)/.exec(url)?.[1];
  return un ? `https://careers.un.org/api/public/opening/joV2/${un}/en` : null;
}

// A blog page also carries other posts with their own last days, so only the article itself is read.
const ARTICLE = /<(?:div|section|article)[^>]*class=["'][^"']*\b(?:entry-content|post-content|td-post-content|article-content|single-content)\b|<div[^>]*id=["']opportunity-text["']/i;
const AFTER = /class=["'][^"']*\b(?:at-below-post|related|sharedaddy|jp-relatedposts|comments?-area|author-box|post-tags|nav-links|navigation|elementor-widget-(?:posts|loop|nav))|<\/article>|<footer/i;
export function articleOf(html) {
  const at = html.search(ARTICLE);
  if (at < 0) return '';
  const rest = html.slice(at);
  const end = rest.slice(200).search(AFTER);
  return end < 0 ? rest : rest.slice(0, end + 200);
}
/** The ad's words out of what its address answered. */
export function wordsOf({ src, news }, body) {
  if (news) return articleOf(body) && `${articleOf(body)}<!--around-->${body}`;
  const d = JSON.parse(body);
  if (src === 'un') return d.data?.jobDescription ?? '';
  return d.content ?? Object.values(d.jobAd?.sections ?? {}).map((x) => `<p>${x.title ?? ''}</p>${x.text ?? ''}`).join('\n');
}

/** An ad with what its own words say. The day in the site's list wins over a day found in the text. */
export function withFacts({ words, ...item }, page, today) {
  const [html] = page.split('<!--around-->');
  const f = factsOf(plainPage(html), { country: item.country, today, world: item.src === 'un', blog: item.news });
  const official = item.news ? officialLink(html, item.url) ?? officialLink(page, item.url) ?? undefined : undefined;
  return Object.fromEntries(Object.entries({ ...item, ...f, closes: item.closes ?? f.closes, official, read: today }).filter(([, v]) => v !== undefined));
}

/** Gives today's ads what was read about them this week. The ones left without `read` have to be opened. */
export function remember(items, before, today) {
  const known = new Map(before.rules === RULES ? before.items.filter((x) => x.read && (Date.parse(today) - Date.parse(x.read)) / 86400e3 < WEEK).map((x) => [x.id, x]) : []);
  return items.map((x) => { const old = known.get(x.id); return old ? { ...Object.fromEntries(FACTS.filter((k) => old[k] !== undefined).map((k) => [k, old[k]])), ...x, read: old.read } : x; });
}
