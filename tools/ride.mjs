// One page for every opportunity, for people who arrive from a search or from a friend's message: ride/<id>/ and en/ride/<id>/.
// They are made when the site is published and are not kept in the project, because they carry the state of that day.
import { mailTo } from '../public/js/core/mail.js';
import { html } from '../public/js/ui/dom.js';
import { icon, text, placeText } from '../public/js/ui/bits.js';
import { scene } from '../public/js/ui/scenes.js';
import { words, num, paperName, ruleLine, countryName } from '../public/js/ui/words.js';
import { talk } from '../public/js/ui/talk.js';
import { judge } from '../public/js/core/check.js';
import { safeDay } from '../public/js/core/plan.js';
import { writeDate } from '../public/js/core/format.js';
import { HIDDEN } from '../public/js/core/browse.js';
import { shell, topBar } from './site.mjs';

const T = {
  ar: {
    seeAll: 'كل الفرص', guide: 'كل الفرص بالاسم', guideP: 'كل فرصة راجعناها، باسمها. مش عارف تبدأ منين؟ جاوب على كام سؤال وهنوريك اللي ينفعك بس.', guideAbout: (n) => `${num(n, 'ar')} فرصة راجعناها من صفحاتها الرسمية: منح وتدريب وبحث علمي وتبادل ومسابقات وتطوّع. كل واحدة بشروطها وورقها وآخر ميعاد ليها.`,
    ask: 'جاوب على الأسئلة', find: 'اسم أو بلد أو جامعة', none: 'مفيش عندنا فرصة بالاسم ده.',
    more: 'مالقيتش اللي في بالك؟', moreP: 'دي قوايم رسمية لدول كاملة. إحنا ما راجعناش كل اللي فيها، فاقرا الشروط هناك كويس.', freshP: 'إعلانات بنجمعها كل يوم من مواقع كتير',
    title: (name) => `${name}: الشروط والورق وآخر ميعاد`, about: (what, when) => `${what}. ${when}. الشروط والورق المطلوب ومين بيدفع إيه، من صفحتهم الرسمية.`,
    check: 'شوف تنفعك ولا لأ', official: 'افتح صفحتهم الرسمية', whole: 'افتح أي شرط وهتلاقي الجملة زي ما هي مكتوبة عندهم.', papers: 'الورق المطلوب', when: 'المواعيد', left: 'فاضل', closes: (d, h, on) => (on ? `آخر ميعاد ${d}. بيقفل يوم ${on} الساعة ${h} بتوقيت القاهرة` : `آخر ميعاد ${d}، ${h} بتوقيت القاهرة`),
    gone: 'العربية دي طلعت. سايبين الصفحة عشان لو فتحت تاني تلاقي الشروط والورق قدامك.', send: 'ابعتها على واتساب', copied: 'اتنسخ',
    of: { one: (n) => `جنسيتك: ${n}`, many: (n, here) => `جنسيتك: واحدة من ${num(n, 'ar')} بلد${here ? '، ومنهم مصر' : ''}`, but: (n) => `أي جنسية ما عدا ${n}` }, or: ' أو ',
  },
  en: {
    seeAll: 'See all', guide: 'Every opportunity, by name', guideP: "Everything we've checked, by name. Not sure where to start? Answer a few questions and we'll only show you what fits.", guideAbout: (n) => `${n} opportunities checked against their official pages: scholarships, internships, research, exchanges, contests and volunteering. Each one with its requirements, documents and deadline.`,
    ask: 'Answer the questions', find: 'Name, country or university', none: "We don't have an opportunity by that name.",
    more: "Didn't find what you had in mind?", moreP: "These are official lists covering whole countries. We haven't checked everything on them, so read the requirements there carefully.", freshP: 'Listings we collect every day from many sites',
    title: (name) => `${name}: who can apply, documents and deadline`, about: (what, when) => `${what}. ${when}. Requirements, documents and who pays, from their official page.`,
    check: 'See if you can apply', official: 'Open their official page', whole: 'Open any requirement to read the sentence from their page.', papers: 'Documents you need', when: 'Dates', left: 'Time left:', closes: (d, h, on) => (on ? `Closes ${d}. That's ${h} on ${on} in Cairo` : `Closes ${d} at ${h}, Cairo time`),
    gone: "This one has left. We're keeping the page so the requirements and documents are here if it opens again.", send: 'Send on WhatsApp', copied: 'Copied',
    of: { one: (n) => `Nationality: ${n}`, many: (n, here) => `Nationality: one of ${n} countries${here ? ', including Egypt' : ''}`, but: (n) => `Any nationality except ${n}` }, or: ' or ',
  },
};

/** Official lists of a whole country, for what we do not have. The weekly check opens them too. */
export const ELSEWHERE = [
  ['FR', 'https://campusbourses.campusfrance.org/', { ar: 'منح الدراسة والبحث، وقدام كل واحدة آخر ميعاد', en: 'Study and research grants, each with its deadline' }],
  ['CA', 'https://www.educanada.ca/scholarships-bourses/non_can/index.aspx?lang=eng', { ar: 'منح للطلبة اللي من برّه كندا', en: 'Scholarships for students from outside Canada' }],
  ['JP', 'https://www.studyinjapan.go.jp/en/planning/scholarships/', { ar: 'منح الحكومة وJASSO وغيرهم', en: 'Government, JASSO and other scholarships' }],
  ['KR', 'https://www.studyinkorea.go.kr/ko/plan/scholarship.do', { ar: 'منح الحكومة والشركات والجامعات', en: 'Scholarships from the government, companies and universities' }],
  ['SE', 'https://studyinsweden.se/scholarships/', { ar: 'منح الدراسة في السويد', en: 'Scholarships to study in Sweden' }],
  ['AT', 'https://grants.at/en/', { ar: 'أكتر من ١٢٠٠ منحة للطلبة والخريجين والباحثين', en: 'More than 1,200 grants for students, graduates and researchers' }],
];
const KINDS = ['bachelor', 'masters', 'fellowship', 'research', 'internship', 'exchange', 'course', 'contest', 'volunteer'];
const folder = (lang, id = '') => `${lang === 'en' ? 'en/' : ''}ride/${id && `${id}/`}`;
const upFrom = (path) => '../'.repeat(path.split('/').length - 1);
const inBoth = (id) => ({ ar: folder('ar', id), en: folder('en', id) });
const shownOf = (programmes, rides) => [...programmes, ...rides].filter((p) => !HIDDEN.includes(p.kind));

/** These pages are made far from their readers, on a computer with a clock of its own. So a day has its year, and an hour is Cairo's and says so. */
const ZONE = 'Africa/Cairo';
const FULL = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' };
const day = (iso, lang) => writeDate(new Date(safeDay(iso, ZONE)), lang, FULL);
function whenOf(c, r) {
  const p = r.programme;
  if (r.gone) return { line: `${c.w.gone}: ${p.deadline ? day(p.deadline, c.lang) : p.window[c.lang]}` };
  const note = r.unsure && (p.round ? c.t.check.undated : c.t.check.unsure);
  if (p.window && (r.notOpenYet || !p.deadline)) return { line: p.window[c.lang], note };
  if (r.notOpenYet) return { line: c.w.opensOn(day(r.opens, c.lang)) };
  if (!p.deadline) return { line: c.w.allYear, note };
  if (p.noHour) return { line: c.t.check.last(day(p.deadline, c.lang)), note: p.of ? c.t.line.hour : c.t.check.lastNote };
  const at = new Date(p.deadline);
  const there = writeDate(at, 'en', { ...FULL, timeZone: ZONE }) !== day(p.deadline, 'en');
  return { line: T[c.lang].closes(day(p.deadline, c.lang), writeDate(at, c.lang, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: ZONE }), there && writeDate(at, c.lang, { day: 'numeric', month: 'long', timeZone: ZONE })) };
}

/** A condition in words. The app says "your nationality" and answers it from the card; here nobody has a card yet, so the countries are named. */
function condition(rule, lang) {
  const { of, or } = T[lang];
  if (rule.kind !== 'country' || rule.text) return ruleLine({ rule, state: 'note' }, {}, lang, false).what;
  const names = (codes) => codes.map((x) => countryName(x, lang)).join(or);
  if (rule.out) return of.but(names(rule.out));
  return rule.in.length <= 5 ? of.one(names(rule.in)) : of.many(rule.in.length, rule.in.includes('EG'));
}

const quoted = (c, p, quote, src, ours) => html`<div class="t-from">${ours ? `${c.w.ours}. ` : quote ? html`${c.w.from}:<q lang="en" dir="ltr">${quote}</q>` : `${c.w.ownWords}. `}<a href="${p.sources[src] ?? p.apply}" target="_blank" rel="noopener">${c.w.openPage}</a></div>`;
const row = (c, p, what, rule) => html`<details><summary>${what}</summary>${quoted(c, p, rule.quote, rule.src, rule.ours)}</details>`;

function terms(c, p) {
  const papers = (list) => (list.length ? html`<ul>${list.map((x) => html`<li><b>${paperName(x, c.lang)}</b>${(x.optional || x.when === 'accepted') && html`<span>${x.optional ? c.w.optional : c.w.later}</span>`}${x.note && html`<small>${text(c, x.note)}</small>`}</li>`)}</ul>` : html`<p>${p.paperless ? c.w.noPapers : c.w.unlisted}</p>`);
  const tracks = p.tracks ?? [];
  return html`<h2>${c.w.rules}</h2><p class="t-hint">${T[c.lang].whole}</p>${(p.rules ?? []).map((r) => row(c, p, condition(r, c.lang), r))}
    ${tracks.map((t) => (t.rules ?? []).length > 0 && html`<h3>${text(c, t.name)}</h3>${t.rules.map((r) => row(c, p, condition(r, c.lang), r))}`)}
    <h2>${T[c.lang].papers}</h2>${p.papers ? papers(p.papers) : tracks.map((t) => html`<h3>${text(c, t.name)}</h3>${papers(t.papers)}`)}`;
}

function ridePage(c, r, settings) {
  const p = r.programme;
  const { lang } = c;
  const t = T[lang];
  const path = inBoth(p.id);
  const up = upFrom(path[lang]);
  const home = `${up}${lang === 'en' ? 'en/' : ''}`;
  const name = p.name[lang];
  const { line, note } = whenOf(c, r);
  // How long is left is worked out when the page is opened: written here, it would be wrong by tomorrow.
  const left = p.deadline && !r.gone && !r.notOpenYet && (p.noHour ? html`<span class="t-left" hidden data-day="${p.deadline}"></span>` : html`<span class="t-left" hidden>${t.left} <b data-until="${p.deadline}"></b></span>`);
  const fares = [['housing', c.w.housing], ['travel', c.w.travel], ['living', c.w.living], ['fees', c.t.check.fees]].filter(([k]) => p.fare[k]);
  const address = settings.url ? `${settings.url.replace(/\/$/, '')}/${path[lang]}` : '';
  const message = `${c.t.check.shareText(name, p.deadline && !r.gone && day(p.deadline, lang))}\n${address || p.apply}`;
  const body = html`<header class="hero small ticket">${topBar(lang, settings, home, `${up}${path[lang === 'ar' ? 'en' : 'ar']}`, html`<a href="${up}${folder(lang)}">${t.seeAll}</a>`)}
  <div class="wrap t-top"><div class="t-say"><p class="t-kind"><b class="k-${p.kind}">${c.t.kinds[p.kind]}</b><span>${placeText(c, p)}</span></p><h1>${name}</h1>${lang === 'ar' && p.name.en !== name && html`<p class="t-name" lang="en" dir="ltr">${p.name.en}</p>`}<p class="t-what">${text(c, p.what)}</p>
    <p class="t-when"><strong data-gone="${c.w.gone}">${line}</strong>${left}</p>${note && html`<p>${note}</p>`}${r.gone && html`<p>${t.gone}</p>`}
    <div class="ctas"><a class="btn sign" href="${up}app/?lang=${lang}#/check/${p.id}">${t.check}</a><a class="btn black" href="${p.apply}" target="_blank" rel="noopener" data-official="${p.id}">${t.official}</a></div></div><div class="t-scene">${scene(p.scene)}</div></div></header>
  <main class="wrap t-split"><div class="t-sheet"><div class="t-pink">${terms(c, p)}${p.deadlineFrom && html`<h2>${t.when}</h2>${row(c, p, line, p.deadlineFrom)}`}</div></div>
  <aside class="t-side"><section><h2>${c.w.fare}</h2><dl>${fares.map(([k, title]) => html`<div class="who-${p.fare[k].who}"><dt>${title} <span>${c.t.check.pays[p.fare[k].who]}</span></dt><dd>${text(c, p.fare[k].text)}</dd></div>`)}<div><dt>${c.w.length}</dt><dd>${text(c, p.length)}</dd></div></dl></section>
    ${p.how && html`<section><h2>${c.t.check.how}</h2><p>${text(c, p.how)}</p></section>`}
    <section class="t-send"><a class="btn go" href="https://wa.me/?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">${icon('share', 20)}${t.send}</a><button class="btn line" id="copy" hidden data-done="${t.copied}">${c.t.check.copyLink}</button></section>
    <p class="t-checked">${p.blocked ? c.t.check.blocked(day(p.checked, lang)) : `${c.w.checked(day(p.checked, lang))}.`}${settings.mail && html` <a href="${mailTo(settings.mail, lang, p, settings.url ?? '')}">${c.w.wrong}</a>`}</p></aside></main>`;
  return shell({ lang, settings, title: `${t.title(name)} | ${settings.name[lang]}`, about: t.about(text(c, p.what), line), up, path, picture: `share-${p.kind}`, body, look: ['ride'], run: ['ride'] });
}

const sooner = (a, b) => Number(a.gone) - Number(b.gone) || Number(!a.programme.deadline || a.notOpenYet) - Number(!b.programme.deadline || b.notOpenYet) || Date.parse(a.programme.deadline ?? 0) - Date.parse(b.programme.deadline ?? 0);

function guidePage(c, results, settings) {
  const { lang } = c;
  const t = T[lang];
  const path = inBoth('');
  const up = upFrom(path[lang]);
  const home = `${up}${lang === 'en' ? 'en/' : ''}`;
  const place = (p, l) => placeText({ ...c, lang: l, t: talk(l, false) }, p);
  const line = (r) => {
    const p = r.programme;
    return html`<li data-find="${[p.name.ar, p.name.en, p.city.ar, p.city.en, p.host, place(p, 'ar'), place(p, 'en')].filter((x, i, all) => all.indexOf(x) === i).join(' ')}"><a href="${p.id}/"><b>${p.name[lang]}</b><span>${placeText(c, p)}</span><small>${r.gone ? c.w.gone : p.deadline && !r.notOpenYet ? day(p.deadline, lang) : whenOf(c, r).line}</small></a></li>`;
  };
  const group = (title, kind, list) => list.length > 0 && html`<details class="g-part k-${kind}"><summary><h2>${title}</h2><b>${num(list.length, lang)}</b></summary><ul>${list.sort(sooner).map(line)}</ul></details>`;
  const body = html`<header class="hero small">${topBar(lang, settings, home, `${up}${path[lang === 'ar' ? 'en' : 'ar']}`, html`<a href="${up}app/?lang=${lang}">${c.w.station}</a>`)}<div class="wrap g-top"><h1>${t.guide}</h1><p class="lede">${t.guideP}</p><div class="ctas"><a class="btn sign" href="${home}">${t.ask}</a></div></div></header>
  <main class="wrap g-list"><input type="search" id="find" hidden aria-label="${t.find}" placeholder="${t.find}" autocomplete="off"><p id="none" role="status" hidden>${t.none}</p>
  ${KINDS.map((k) => html`${group(c.t.kinds[k], k, results.filter((r) => r.programme.kind === k && !r.programme.of))}${group(`${c.t.kinds[k]}: ${c.t.line.title}`, k, results.filter((r) => r.programme.kind === k && r.programme.of))}`)}
  <section class="g-more"><h2>${t.more}</h2><ul><li><a href="${up}app/?lang=${lang}#/arrivals"><b>${c.t.arr.title}</b><span>${t.freshP}</span></a></li></ul><p>${t.moreP}</p><ul>${ELSEWHERE.map(([at, url, what]) => html`<li><a href="${url}" target="_blank" rel="noopener"><b>${countryName(at, lang)}</b><span>${what[lang]}</span></a></li>`)}</ul></section></main>`;
  return shell({ lang, settings, title: `${t.guide} | ${settings.name[lang]}`, about: t.guideAbout(results.length), up, path, body, look: ['ride'], run: ['ride'] });
}

/** Every page by its address inside public/. */
export function ridePages({ settings, programmes, rides, today }) {
  const out = new Map();
  const results = shownOf(programmes, rides).map((p) => judge(p, null, {}, today));
  for (const lang of ['ar', 'en']) {
    const c = { lang, her: false, w: words(lang, false), t: talk(lang, false), today };
    for (const r of results) out.set(`${folder(lang, r.programme.id)}index.html`, ridePage(c, r, settings));
    out.set(`${folder(lang)}index.html`, guidePage(c, results, settings));
  }
  return out;
}

/** The list of addresses a search engine reads. */
export function siteMap({ settings, programmes, rides }) {
  const base = `${settings.url.replace(/\/$/, '')}/`;
  const url = (path, day) => `<url><loc>${base}${path}</loc>${day ? `<lastmod>${day}</lastmod>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    ...['', 'en/', 'ride/', 'en/ride/', 'about/', 'en/about/', 'privacy/', 'en/privacy/'].map((p) => url(p)),
    ...shownOf(programmes, rides).flatMap((p) => ['ar', 'en'].map((lang) => url(folder(lang, p.id), p.checked))),
  ].join('\n')}\n</urlset>\n`;
}
