// The conductor's opinion in words, and the panel it is written on.
import { html } from './dom.js';
import { opinionOf } from '../core/opinion.js';
import { toHer } from '../core/her.js';
import { count } from './talk.js';
import { num } from './words.js';
import { comeBack, fieldName, paperName, reason, shortDate } from './words.js';

const NOUN = {
  ar: { coding: 'البرمجة', projects: 'المشاريع', research: 'البحث', lab: 'شغل المعمل', leadership: 'القيادة', volunteering: 'التطوّع', awards: 'الإنجازات', languages: 'اللغات', skills: 'الأدوات', experience: 'الخبرة' },
  en: { coding: 'code', projects: 'real projects', research: 'research', lab: 'lab work', leadership: 'leading people', volunteering: 'helping others', awards: 'achievements', languages: 'languages', skills: 'the tools you know', experience: 'work' },
};
const LINE = {
  ar: { internship: 'التدريب', research: 'البحث العلمي', masters: 'الماجستير', fellowship: 'الزمالات', volunteer: 'التطوّع', phd: 'الدكتوراه' },
  en: { internship: 'internships', research: 'research places', masters: "a master's", fellowship: 'fellowships', volunteer: 'volunteering', phd: 'a PhD' },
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
    coding: 'Put one small finished project on GitHub and link it in your CV.', projects: 'Write your course project like a job: the problem, the solution, the result.',
    research: 'Ask a teaching assistant or a professor for two hours a week in running research.', lab: 'Name every device and method you used in your lab sections.',
    leadership: 'Write down any time you were the one responsible, even a project team of three.', volunteering: 'One day a month is enough to start, and much of our volunteering line is free.',
    awards: 'Any recognition counts, even one from your own faculty.', languages: 'Write a test score or a level such as B2, not the word "good".', skills: 'Name your tools, not "computer skills".',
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
    en: { go: 'Worth it. Get on.', prepare: 'Worth it, but prepare first.', later: 'Not now.', no: 'Not your road.' },
  }[lang][o.worth]);
  const why = o.why.map((x) => dot({
    waits: () => (ar ? `بتفتح ${day(x.at)}` : `It opens on ${day(x.at)}`),
    soon: () => (ar ? (x.days <= 0 ? 'بتقفل النهارده' : `فاضل ${count(x.days, 'يوم واحد', 'يومين', 'أيام', 'يوم')}`) : x.days <= 0 ? 'It closes today' : `${x.days} ${x.days === 1 ? 'day' : 'days'} left`),
    tight: () => (ar ? 'جواب التوصية مش بيطلع في يوم وليلة' : 'A recommendation letter does not come overnight'),
    paid: () => (ar ? 'كل المصاريف عليهم' : 'They pay for everything'), cost: () => own(ar ? 'المصاريف عليك' : 'The costs are yours'),
    field: () => (ar ? 'تخصصك مكتوب في شروطهم' : 'Your major is named in their rules'),
    stop: () => own(reason(result, card, lang, her)), gone: () => (ar ? 'الدور ده قفل' : 'This round has closed'),
  }[x.id]()));
  const lead = o.lead.map((x, i) => {
    if (x.gpa) return ar ? s`معدلك ${mark(x.gpa)} وهم طالبين ${mark(x.need)}. خلّيه في أول الصفحة.` : `Your grade is ${mark(x.gpa)} and they ask for ${mark(x.need)}. Keep it at the top.`;
    const noun = NOUN[lang][x.want];
    if (x.because === 'kind') return ar ? s`«${keep(x.text)}»: دي أقوى حاجة معاك في ${kind}. حطها في الأول.` : `“${keep(x.text)}”: your strongest card for ${kind}. Put it first.`;
    return (turn(programme.id) + i) % 2
      ? ar ? s`افتح بـ«${keep(x.text)}»، عشان اللي بيفرق هنا ${noun}.` : `Open with “${keep(x.text)}”, because ${noun} is what counts here.`
      : ar ? s`حط «${keep(x.text)}» في أول الـCV. الرحلة دي قايمة على ${noun}.` : `Put “${keep(x.text)}” at the top of your CV. This ride is about ${noun}.`;
  });
  const weak = o.weak.map((x) => {
    if (x.gpa) return { line: ar ? `معدلك ${mark(x.gpa)} قريب جدًا من أقل حاجة بيقبلوها، ${mark(x.need)}.` : `Your grade, ${mark(x.gpa)}, is very close to their lowest, ${mark(x.need)}.`, fix: ar ? 'خلّي باقي الورق أقوى، وخصوصًا الخطاب.' : 'Make the rest of the papers stronger, the letter above all.' };
    const noun = NOUN[lang][x.want];
    const page = x.because === 'page';
    return {
      line: ar ? `الـCV مفيهوش حاجة عن ${noun}، ${page ? 'وصفحتهم بتتكلم عن ده' : `وده بيفرق في ${kind}`}.` : `Your CV shows nothing about ${noun}, ${page ? 'and their page talks about it' : `and that matters for ${kind}`}.`,
      ...(page && { quote: x.quote, src: x.src }), fix: own(FIX[lang][x.want]),
    };
  });
  const f = o.first;
  const about = f.rule && fieldName(f.rule.kind, lang);
  const months = f.days && Math.round(f.days / 30);
  const first = {
    card: () => (ar ? own(`كمّل الكارنيه: ${about ?? 'إجابة ناقصة'}.`) : `Finish your card: ${about ?? 'one answer is missing'}.`),
    ask: () => (f.rule.kind === 'confirm' ? own(ar ? 'فيه شرط محتاج إجابة منك. جاوب عليه الأول.' : 'One rule needs your answer. Answer it first.') : own(ar ? `اسألهم عن ${about ?? 'الشرط اللي مش واضح'} قبل أي ورق.` : `Ask them about ${about ?? 'the unclear rule'} before any paper.`)),
    paper: () => { const name = paperName(f.paper, lang); return f.slow ? (ar ? own(`اطلب ${name} النهارده. دي أكتر ورقة بتتأخر.`) : `Ask for this today: ${name.toLowerCase()}. It is the slowest one.`) : ar ? own(`ابدأ بـ: ${name}.`) : `Start with this: ${name.replace(/^[A-Z](?![A-Z])/, (ch) => ch.toLowerCase())}.`; },
    build: () => (ar ? own(`${months ? `معاك ${count(months, 'شهر', 'شهرين', 'شهور', 'شهر')}. ` : ''}اشتغل على ${NOUN.ar[f.want]} من دلوقتي.`) : `${months ? `You have ${months} ${months === 1 ? 'month' : 'months'}. ` : ''}Start on ${NOUN.en[f.want]} now.`),
    wait: () => (ar ? `ورقك جاهز. استنّى ${day(f.at)}.` : `Your papers are ready. Wait for ${day(f.at)}.`),
    apply: () => own(ar ? 'قدّم دلوقتي. ورقك كامل.' : 'Apply now. Your papers are complete.'),
    back: () => dot(comeBack(f.back, lang, her)), next: () => own(ar ? 'اختار غيرها، ولما يفتحوا الدور الجاي نعلّمها "جديد".' : 'Pick another, and look here again when their next round opens.'),
    other: () => own(ar ? 'سيبها، وارجع الموقف. فيه غيرها.' : 'Leave it and go back to the station. There are others.'),
  }[f.do]();
  const stopped = ['later', 'no'].includes(o.worth);
  const note = stopped ? '' : o.cv === 'none' ? (ar ? 'ده رأي من الكارنيه بس. مع الـCV الكلام بيبقى عنك إنت.' : 'This is from your card alone. With your CV it speaks about you.')
    : o.cv === 'thin' ? (ar ? 'الـCV اتقرا، بس مفيهوش عناوين واضحة زي "خبرات" أو Projects. الرأي ده من الكارنيه بس.' : 'We read your CV but found no clear headings such as Experience or Projects. This is from your card alone.')
      : o.says ? '' : ar ? 'صفحتهم مش كاتبة بيدوّروا على إيه غير الشروط. الباقي رأينا.' : 'Their page does not say what they look for beyond the rules. The rest is our view.';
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
