// The conductor's opinion in words, and the panel it is written on.
import { html } from './dom.js';
import { opinionOf } from '../core/opinion.js';
import { toHer } from '../core/her.js';
import { count } from './talk.js';
import { num } from './words.js';
import { midSentence, comeBack, fieldName, paperName, reason, shortDate, monthYear } from './words.js';

const NOUN = {
  ar: { coding: 'البرمجة', projects: 'المشاريع', research: 'البحث', lab: 'شغل المعمل', leadership: 'القيادة', volunteering: 'التطوّع', awards: 'الإنجازات', languages: 'اللغات', skills: 'الأدوات', experience: 'الخبرة' },
  en: { coding: 'coding', projects: 'real projects', research: 'research', lab: 'lab work', leadership: 'leadership', volunteering: 'volunteering', awards: 'awards', languages: 'languages', skills: 'practical tools', experience: 'work experience' },
};
const LINE = {
  ar: { bachelor: 'منح البكالوريوس', internship: 'التدريب', research: 'البحث العلمي', exchange: 'برامج التبادل', course: 'الكورسات', contest: 'المسابقات', masters: 'الماجستير', fellowship: 'الزمالات', volunteer: 'التطوّع', phd: 'الدكتوراه' },
  en: { bachelor: "bachelor's scholarships", internship: 'internships', research: 'research programmes', exchange: 'exchange programmes', course: 'courses', contest: 'contests', masters: "a master's", fellowship: 'fellowships', volunteer: 'volunteering', phd: 'a PhD' },
};
/** What to do about something the CV does not show. One small step each. */
const FIX = {
  ar: {
    coding: 'ارفع مشروع صغير كامل على GitHub، وحط اللينك في الـCV.', projects: 'اكتب مشروع الكلية كأنه شغل: المشكلة، والحل، والنتيجة.',
    research: 'اطلب من معيد أو دكتور ساعتين في الأسبوع في بحث شغّال.', lab: 'اكتب كل جهاز وتجربة من السكاشن بالاسم.',
    leadership: 'اكتب أي مرة كانت المسؤولية فيها عليك، ولو فريق مشروع من ٣.', volunteering: 'يوم واحد في الشهر يكفي للبداية، وخط التطوّع عندنا فيه كتير ببلاش.',
    awards: 'أي تكريم يتكتب، ولو من الكلية.', languages: 'اكتب درجة امتحان أو مستوى زي B2، مش كلمة Good.', skills: 'اكتب الأدوات بأسمائها، مش "مهارات كمبيوتر".',
  },
  en: {
    coding: 'Put one small, finished project on GitHub and link to it from your CV.', projects: 'Write up a course project like a job: the problem, what you built, the result.',
    research: 'Ask a TA or professor if you can help with their research for two hours a week.', lab: "List every device and method you've used in your labs.",
    leadership: 'Include any time you were in charge, even if it was a three-person project.', volunteering: 'One day a month is enough to start, and a lot of our volunteering rides are free.',
    awards: 'Any recognition counts, even from your own faculty.', languages: 'Give a test score or a level like B2 instead of just "good".', skills: 'Name the actual tools instead of writing "computer skills".',
  },
};
const turn = (id) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const dot = (s) => (/[.؟?!»"]$/.test(s) ? s : `${s}.`);
// An English line inside an Arabic sentence, or the other way round, must not turn the sentence over.
const keep = (text) => `\u2068${text}\u2069`;
const plainNum = (v, lang) => num(v, lang);

/** @returns {{worth, why, lead, weak: [{line, quote, src, fix}], first, note}} whole sentences */
export function opinionLines(o, { lang, her, programme, card, result }) {
  const ar = lang === 'ar';
  // Only our own words change when speaking to a woman. What came from a CV or a page stays as written.
  const s = (parts, ...values) => parts.map((p, i) => (ar && her ? toHer(p) : p) + (i < values.length ? values[i] : '')).join('');
  const own = (text) => (ar && her ? toHer(text) : text);
  const day = (at) => shortDate(at, lang);
  const mark = (g) => (ar ? `${plainNum(g.value ?? g.min, lang)} من ${plainNum(g.scale, lang)}` : `${g.value ?? g.min} of ${g.scale}`);
  const kind = LINE[lang][programme.kind];
  const worth = own({
    ar: { go: 'تستاهل. اركب.', prepare: 'تستاهل، بس جهّز الأول.', later: 'مش دلوقتي.', no: 'دي مش سكّتك.' },
    en: { go: 'Worth it. Hop on.', prepare: 'Worth it, once you prepare.', later: 'Not yet.', no: 'Not your route.' },
  }[lang][o.worth]);
  const why = o.why.map((x) => dot({
    waits: () => (x.rough ? (ar ? `بتفتح حوالي ${monthYear(x.at.slice(0, 7), lang)}` : `Opens around ${monthYear(x.at.slice(0, 7), lang)}`) : ar ? `بتفتح ${day(x.at)}` : `Opens on ${day(x.at)}`),
    soon: () => (ar ? (x.days <= 0 ? 'بتقفل النهارده' : `فاضل ${count(x.days, 'يوم واحد', 'يومين', 'أيام', 'يوم')}`) : x.days <= 0 ? 'Closes today' : `${x.days} ${x.days === 1 ? 'day' : 'days'} left`),
    tight: () => (ar ? 'جواب التوصية مش بيطلع في يوم وليلة' : "You won't get a recommendation letter overnight"),
    paid: () => (ar ? 'السكن والمصروف عليهم' : 'Housing and living costs are covered'), cost: () => own(ar ? 'المصاريف عليك' : "You'll have to cover the costs"),
    field: () => (ar ? 'تخصصك مكتوب في شروطهم' : 'They ask for your major by name'),
    stop: () => own(reason(result, card, lang, her)), gone: () => (ar ? 'الدور ده قفل' : 'This round has closed'),
  }[x.id]()));
  const lead = o.lead.map((x, i) => {
    if (x.gpa) return ar ? s`معدلك ${mark(x.gpa)} وهم طالبين ${mark(x.need)}. خلّيه في أول الصفحة.` : `You have ${mark(x.gpa)} and they ask for ${mark(x.need)}, so put your grade right at the top.`;
    const noun = NOUN[lang][x.want];
    if (x.because === 'kind') return ar ? s`«${keep(x.text)}»: دي أقوى حاجة معاك في ${kind}. حطها في الأول.` : `“${keep(x.text)}”: this is your strongest point for ${kind}. Put it first.`;
    return (turn(programme.id) + i) % 2
      ? ar ? s`افتح بـ«${keep(x.text)}»، عشان اللي بيفرق هنا ${noun}.` : `Open with “${keep(x.text)}”, because this one is all about ${noun}.`
      : ar ? s`حط «${keep(x.text)}» في أول الـCV. الرحلة دي قايمة على ${noun}.` : `Put “${keep(x.text)}” at the top of your CV. They care most about ${noun}.`;
  });
  const weak = o.weak.map((x) => {
    if (x.gpa) return { line: ar ? `معدلك ${mark(x.gpa)} قريب جدًا من أقل حاجة بيقبلوها، ${mark(x.need)}.` : `Your grade is ${mark(x.gpa)}, and their minimum is ${mark(x.need)}. That's cutting it close.`, fix: ar ? 'خلّي باقي الورق أقوى، وخصوصًا الخطاب.' : 'Make the rest of your application stronger, especially your letter.' };
    const noun = NOUN[lang][x.want];
    const page = x.because === 'page';
    return {
      line: ar ? `الـCV مفيهوش حاجة عن ${noun}، ${page ? 'وصفحتهم بتتكلم عن ده' : `وده بيفرق في ${kind}`}.` : `Your CV doesn't mention ${noun}, ${page ? 'and their page does' : `and it matters for ${kind}`}.`,
      ...(page && { quote: x.quote, src: x.src }), fix: own(FIX[lang][x.want]),
    };
  });
  const f = o.first;
  const about = f.rule && fieldName(f.rule.kind, lang);
  const months = f.days && Math.round(f.days / 30);
  const first = {
    card: () => (ar ? own(`كمّل الكارنيه: ${about ?? 'إجابة ناقصة'}.`) : `Add ${about ?? 'the missing answer'} to your profile.`),
    ask: () => (f.rule.kind === 'confirm' ? own(ar ? 'فيه شرط محتاج إجابة منك. جاوب عليه الأول.' : "There's a requirement only you can confirm. Start there.") : own(ar ? `اسألهم عن ${about ?? 'الشرط اللي مش واضح'} قبل أي ورق.` : `Ask them about ${about ?? "the part that isn't clear"} before you prepare anything.`)),
    paper: () => { const name = paperName(f.paper, lang); return f.slow ? (ar ? own(`اطلب ${name} النهارده. دي أكتر ورقة بتتأخر.`) : `Ask for your ${midSentence(name)} today. It takes the longest.`) : ar ? own(`ابدأ بـ: ${name}.`) : `Start with your ${midSentence(name)}.`; },
    build: () => (ar ? own(`${months ? `معاك ${count(months, 'شهر', 'شهرين', 'شهور', 'شهر')}. ` : ''}اشتغل على ${NOUN.ar[f.want]} من دلوقتي.`) : `${months ? `You have ${months} ${months === 1 ? 'month' : 'months'}. ` : ''}Start working on ${NOUN.en[f.want]} now.`),
    wait: () => { const at = f.rough ? (ar ? `حوالي ${monthYear(f.at.slice(0, 7), lang)}` : `around ${monthYear(f.at.slice(0, 7), lang)}`) : day(f.at); return ar ? `ورقك جاهز. استنّى لحد ${at}.` : `You've got everything. Now wait until ${at}.`; },
    apply: () => own(ar ? 'قدّم دلوقتي. ورقك كامل.' : "Apply now. You've got everything you need."),
    back: () => dot(comeBack(f.back, lang, her)), next: () => own(ar ? 'اختار غيرها، ولما يفتحوا الدور الجاي نعلّمها "جديد".' : 'Pick another one for now, and check back when the next round opens.'),
    other: () => own(ar ? 'سيبها، وارجع الموقف. فيه غيرها.' : "Let this one go. There are plenty more at the station."),
  }[f.do]();
  const stopped = ['later', 'no'].includes(o.worth);
  const note = stopped ? '' : o.cv === 'none' ? (ar ? 'ده رأي من الكارنيه بس. مع الـCV الكلام بيبقى عنك إنت.' : 'This is based on your profile alone. Add your CV and it gets personal.')
    : o.cv === 'thin' ? (ar ? 'الـCV اتقرا، بس مفيهوش عناوين واضحة زي "خبرات" أو Projects. الرأي ده من الكارنيه بس.' : "We read your CV but couldn't find clear headings like Experience or Projects, so this is based on your profile alone.")
      : o.says ? '' : ar ? 'صفحتهم مش كاتبة بيدوّروا على إيه غير الشروط. الباقي رأينا.' : "Their page doesn't say what they look for beyond the requirements, so the rest is our opinion.";
  return { worth, why, lead, weak, first, note: own(note) };
}

export const cvHere = (c, name, key) => html`<label class="btn sign">${name}<input class="sr" type="file" id="cvhere" data-key="${key}" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>`;

/** The panel on a ride's own page. */
export function opinionBox(c) {
  const p = c.result.programme;
  const o = opinionOf({ card: c.card, about: c.about, programme: p, result: c.result, today: c.today });
  if (!o) return '';
  const s = c.t.opinion;
  const w = opinionLines(o, { lang: c.lang, her: c.her, programme: p, card: c.card, result: c.result });
  return html`<section class="opin w-${o.worth}" data-key="opinion"><header><h2>${s.title}</h2><p>${w.worth}</p></header>
    ${w.why.length > 0 && html`<p class="op-why">${w.why.join(' ')}</p>`}
    ${w.lead.length > 0 && html`<h3>${s.lead}</h3><ul>${w.lead.map((x) => html`<li>${x}</li>`)}</ul>`}
    ${w.weak.length > 0 && html`<h3>${s.weak}</h3><ul class="op-weak">${w.weak.map((x) => html`<li><p>${x.line}</p>${x.quote && html`<q lang="en" dir="auto">${x.quote}</q>`}<p class="op-fix">${x.fix}</p></li>`)}</ul>`}
    <p class="op-first"><b>${s.first}</b> ${w.first}</p>
    ${w.note && html`<p class="op-note">${w.note}</p>`}
    ${o.cv !== 'read' && !['later', 'no'].includes(o.worth) && html`<div class="op-cv">${cvHere(c, s.give, 'cv-here')}<small>${s.kept}</small></div>`}</section>`;
}
