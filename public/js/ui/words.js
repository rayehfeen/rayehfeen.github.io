// Every word the app says, in Egyptian Arabic and in English written fresh, not translated.
import { MAJORS } from '../core/majors.js';
import { countryName } from '../core/countries.js';
import { toHer } from '../core/her.js';
import { safeDay } from '../core/plan.js';
import { writeDate, writeNumber } from '../core/format.js';
import { yearsOf, isIntern } from '../core/years.js';

export const num = (n, lang) => writeNumber(n, lang, { maximumFractionDigits: 2, useGrouping: n >= 10000 });
const dayMonth = (d, lang, options) => writeDate(d, lang, { day: 'numeric', month: 'long', ...options });
export const shortDate = (iso, lang) => {
  const d = new Date(safeDay(iso));
  return dayMonth(d, lang, { timeZone: 'UTC', ...(d - new Date() > 300 * 86400e3 && { year: 'numeric' }) });
};
/** The exact moment on the student's own clock, with the day. */
export const hour = (iso, lang) => writeDate(new Date(iso), lang, { hour: 'numeric', minute: '2-digit', hour12: true });
export const clock = (iso, lang) => {
  const d = new Date(iso);
  const time = hour(iso, lang);
  return lang === 'ar' ? `يوم ${dayMonth(d, lang)} الساعة ${time}` : `${time} on ${dayMonth(d, lang)}`;
};

/** A month and its year, or a year alone: '2028-04' or '2028'. */
export const monthYear = (at, lang) => (at.length === 4 ? num(Number(at), lang) : writeDate(new Date(`${at}-01`), lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }));
export const monthName = (m, lang) => writeDate(new Date(Date.UTC(2026, m - 1, 1)), lang, { month: 'long', timeZone: 'UTC' });
export const comeBack = ({ at, how }, lang, her) => (lang === 'ar' ? `${her ? 'ارجعي' : 'ارجع'} ${how === 'in' ? 'في' : 'قبل'} ${monthYear(at, lang)}` : `Come back ${how} ${monthYear(at, lang)}`);

const YEARS = {
  prep: ['إعدادي', 'Prep'], 1: ['أولى', '1st'], 2: ['تانية', '2nd'], 3: ['تالتة', '3rd'], 4: ['رابعة', '4th'], 5: ['خامسة', '5th'], 6: ['ساتة', '6th'],
  intern: ['سنة الامتياز', 'Intern'], intern1: ['أول سنة امتياز', 'Intern 1'], intern2: ['تاني سنة امتياز', 'Intern 2'],
};
export const yearShort = (key, lang) => YEARS[key][lang === 'ar' ? 0 : 1];
const LONG_EN = { prep: 'Preparatory year', intern: 'Internship year', intern1: '1st internship year', intern2: '2nd internship year' };
export const yearLong = (key, lang) => (lang === 'en' ? LONG_EN[key] ?? `${yearShort(key, lang)} year` : /^\d$/.test(key) ? `سنة ${yearShort(key, lang)}` : yearShort(key, lang));
/** A place in the years of this student's faculty; without a card, a plain first, second, third. */
export const yearName = (y, lang, card) => yearLong((card && yearsOf(card)[y - 1]) ?? String(Math.min(y, 6)), lang);
export const manyYears = (n, lang) => (lang === 'en' ? `${n} ${n === 1 ? 'year' : 'years'}` : n === 1 ? 'سنة' : n === 2 ? 'سنتين' : `${num(n, 'ar')} سنين`);
export const manyPapers = (n, lang) => (lang === 'en' ? `${n} ${n === 1 ? 'paper' : 'papers'}` : n === 1 ? 'ورقة' : n === 2 ? 'ورقتين' : `${num(n, 'ar')} ورقات`);
export const manyDays = (n, lang) => (lang === 'en' ? `${n} ${n === 1 ? 'day' : 'days'} left` : n === 1 ? 'فاضل يوم' : n === 2 ? 'فاضل يومين' : n <= 10 ? `فاضل ${num(n, 'ar')} أيام` : `فاضل ${num(n, 'ar')} يوم`);

export const LANGS = { ar: ['عربي', 'Arabic'], en: ['إنجليزي', 'English'], fr: ['فرنساوي', 'French'], de: ['ألماني', 'German'], es: ['إسباني', 'Spanish'], it: ['إيطالي', 'Italian'], tr: ['تركي', 'Turkish'] };
export const langName = (k, lang) => LANGS[k][lang === 'ar' ? 0 : 1];
const either = (list, lang) => (lang === 'ar' || list.length < 3 ? list.join(lang === 'ar' ? ' أو ' : ' or ') : `${list.slice(0, -1).join(', ')} or ${list.at(-1)}`);

export const LEVELS = { bachelor: ['بكالوريوس', 'Bachelor'], graduate: ['خريج', 'Graduate'], master: ['في الماجستير', 'Doing a master\'s'], mastered: ['بعد الماجستير', 'Finished a master\'s'], phd: ['دكتوراه', 'PhD'] };
const STUDYING = { bachelor: "bachelor's", master: "master's", phd: 'PhD' };
export const levelName = (k, lang) => LEVELS[k][lang === 'ar' ? 0 : 1];

export function tagOf(verdict, lang, her) {
  return (lang === 'ar'
    ? { on: her ? 'اركبي' : 'اركب', papers: 'ورقك ناقص', ask: her ? 'اسألي الأول' : 'اسأل الأول', no: 'مش خطّك' }
    : { on: 'Get on', papers: 'Papers missing', ask: 'Ask first', no: 'Not your route' })[verdict];
}

const PAPERS = {
  cv: ['CV', 'CV'], transcript: ['بيان الدرجات', 'Transcript'], enrolment: ['إثبات القيد', 'Enrolment certificate'], passport: ['جواز السفر', 'Passport'],
  english: ['شهادة إنجليزي', 'English certificate'], 'english-proof': ['إثبات إنجليزي', 'Proof of English'], statement: ['خطاب شخصي', 'Personal statement'], motivation: ['خطاب الدافع', 'Motivation letter'],
  project: ['وصف مشروع التدريب', 'Internship project description'], funding: ['طلب الدعم المادي', 'Letter asking for funding'], form: ['استمارة البرنامج', "The programme's own form"],
  referees: ['بيانات اتنين يزكّوك', 'Contacts of two referees'], 'enrolment-next': ['إثبات القيد للسنة الجاية', 'Enrolment for next year'],
  referees3: ['بيانات ٣ يزكّوك', 'Contacts of three referees'], diploma: ['شهادة التخرج', 'Degree certificate'], photo: ['صورة شخصية', 'Photo'], 'work-proof': ['إثبات خبرة الشغل', 'Proof of work'],
  italian: ['إيطالي، أو تعهد تتعلمه', 'Italian, or a promise to learn it'], video: ['فيديو ٥٩ ثانية', 'A 59-second video'], admission: ['جواب قبول الماجستير', 'Admission letter from the course'], essay: ['مقال القيادة', 'Leadership essay'],
  proposal: ['فكرة البحث', 'Research proposal'], sample: ['نموذج من كتابتك البحثية', 'A sample of your research writing'], gre: ['امتحان GRE', 'GRE test'],
};
export function paperName(p, lang) {
  if (p.id !== 'letter') return PAPERS[p.id][lang === 'ar' ? 0 : 1];
  if (lang === 'ar') return p.n === 1 ? 'جواب توصية' : p.n === 2 ? 'جواب توصية تاني' : `جواب توصية رقم ${num(p.n, 'ar')}`;
  return p.n === 1 ? 'Recommendation letter' : p.n === 2 ? 'Second letter' : `Letter ${p.n}`;
}

/** Who gives each paper, and how to get it. */
export function paperHelp(p, lang, her) {
  const H = {
    cv: ['إنت بتكتبه', 'You write it', ['صفحة أو صفحتين، من غير صورة ومن غير رقم بطاقة.', 'ابدأ بدراستك ودرجاتك، وبعدها أي بحث أو مشروع.', 'اكتب نتيجة شغلك بالأرقام لو عندك.'], ['One or two pages, no photo and no ID number.', 'Start with your degree and grades, then any research or projects.', 'Give results in numbers where you have them.']],
    transcript: ['شؤون الطلبة في كليتك', 'Student affairs at your faculty', ['اطلبه بالإنجليزي ومختوم.', 'اسأل بياخد كام يوم قبل ما تعتمد على ميعاد.', 'لو نظام الدرجات مش مكتوب عليه، اطلب ورقة تشرحه.'], ['Ask for it in English and stamped.', 'Ask how many days it takes before you count on a date.', 'If the grading scale is not on it, ask for a page that explains it.']],
    enrolment: ['شؤون الطلبة في كليتك', 'Student affairs at your faculty', ['اطلب شهادة قيد بالإنجليزي للسنة دي.', 'الكارنيه مش كفاية.'], ['Ask for an enrolment certificate in English for this year.', 'Your student card is not enough.']],
    'enrolment-next': ['شؤون الطلبة في كليتك', 'Student affairs at your faculty', ['لو لسه ما طلعتش، ارفع ورقة قصيرة تشرح إن القيد بيتجدد في سبتمبر.'], ['If it is not out yet, upload a short note saying enrolment renews in September.']],
    passport: ['مصلحة الجوازات في بلدك', 'The passport office in your country', ['اتأكد إنه ساري ٦ شهور على الأقل بعد البرنامج.', 'لو هتجدده ابدأ دلوقتي، ده أطول ورقة.'], ['Check it is valid for at least 6 months after the programme.', 'If it needs renewing, start now: it takes the longest.']],
    english: ['مركز امتحانات معتمد', 'An approved test centre', ['شوف البرنامج بيقبل أنهي امتحان قبل ما تحجز.', 'النتيجة بتاخد وقت، فاحجز بدري.'], ['Check which tests the programme accepts before you book.', 'Results take time, so book early.']],
    'english-proof': ['امتحان، أو جامعتك', 'A test, or your university', ['لو مامعكش امتحان: اطلب جواب من جامعتك إن دراستك بالإنجليزي.', 'أو ارفع بحث كتبته بالإنجليزي في الكلية.'], ['No test? Ask your university for a letter saying you study in English.', 'Or upload a paper you wrote in English for a course.']],
    letter: ['دكتور درّسلك وفاكر شغلك', 'A professor who taught you and remembers your work', ['اطلبه قبل الميعاد بأسبوعين على الأقل.', 'ابعت معاه الـCV، ولينك البرنامج، وتلات حاجات عملتها معاه.', 'فكّره بلطف قبل الميعاد بأربع أيام.'], ['Ask at least two weeks before the deadline.', 'Send your CV, the programme link and three things you did with them.', 'Send a kind reminder four days before the deadline.']],
    referees: ['دكتور أو حد أشرف عليك', 'A professor or someone who supervised you', ['استأذنهم قبل ما تكتب بياناتهم.', 'محتاج الاسم والوظيفة والإيميل بتاع الشغل.'], ['Ask their permission before you give their details.', 'You need a name, a job title and a work email.']],
    statement: ['إنت بتكتبه', 'You write it', ['ابدأ بسؤال أو مشكلة عايز تشتغل عليها.', 'بعدها حاجة واحدة عملتها تثبت إنك جد.', 'اختم بليه المكان ده بالذات.'], ['Open with a question or problem you want to work on.', 'Then one thing you did that shows you mean it.', 'End with why this place and not another.']],
    project: ['إنت، بعد ما تكلّم رئيس المعمل', 'You, after contacting the lab head', ['اختار معمل واحد واقرا آخر بحثين ليه.', 'اكتب هدف واحد ينفع يخلص في شهرين.', 'قول أنهي طرق اشتغلت بيها قبل كده.'], ['Pick one lab and read its last two papers.', 'Set one goal that fits in two months.', 'Say which methods you have used before.']],
    funding: ['إنت بتكتبه', 'You write it', ['قول إنك مامعكش مرتب ولا تمويل تاني.', 'قدّمه مع الورق، مابيتقبلش بعدين.'], ['Say you have no salary or other funding.', 'Send it with the application: it is not accepted later.']],
    form: ['من صفحة البرنامج', "From the programme's page", ['نزّلها دلوقتي وشوف أسئلتها قبل ما تبدأ.', 'احفظ نسخة قبل ما ترفعها.'], ['Download it now and read the questions before you start.', 'Keep a copy before you upload it.']],
    diploma: ['شؤون الخريجين في كليتك', 'Graduate affairs at your faculty', ['اطلبها بالإنجليزي ومختومة.', 'لسه ما اتخرجتش؟ اطلب شهادة إنك في آخر سنة وميعاد تخرجك.'], ['Ask for it in English and stamped.', 'Not graduated yet? Ask for a letter with your expected graduation date.']],
    photo: ['أي استوديو، أو موبايلك', 'Any photo shop, or your phone', ['خلفية بيضا، ووشك باين، ومتاخدة قريب.', 'شوف المقاس اللي الصفحة طالباه قبل ما ترفعها.'], ['White background, your face clear, taken recently.', 'Check the size the page asks for before you upload it.']],
    'work-proof': ['مكان شغلك', 'Your workplace', ['نزّل النموذج من صفحتهم، ورقة لكل مكان اشتغلت فيه.', 'لازم إمضا وختم، فابدأ بدري.', 'اكتب عدد الساعات مش السنين بس.'], ['Download their template, one for each place you worked.', 'It needs a signature and a stamp, so start early.', 'Give the number of hours, not only the years.']],
    italian: ['إنت، أو مركز لغة', 'You, or a language centre', ['مامعكش شهادة؟ التعهد إنك هتدرس إيطالي كفاية.'], ['No certificate? A signed promise to study Italian is enough.']],
    video: ['إنت بتصوّره', 'You film it', ['أقل من دقيقة، وإضاءة كويسة وصوت واضح.', 'قول إنت مين، وليه الماجستير ده، وهتعمل بيه إيه.'], ['Under a minute, good light, clear sound.', 'Say who you are, why this course and what you will do with it.']],
    admission: ['مكتب القبول في الجامعة نفسها', 'The admissions office of that university', ['قدّم على الماجستير الأول، القبول بياخد أسابيع.', 'أول ما الجواب يوصل ارفعه في استمارة المنحة.'], ['Apply for the course first, admission takes weeks.', 'Upload the letter to the scholarship form as soon as it arrives.']],
    essay: ['إنت بتكتبه', 'You write it', ['موقف واحد حقيقي قدت فيه ناس، مش خمسة.', 'قول المشكلة، وإنت عملت إيه، والنتيجة.'], ['One real time you led people, not five.', 'Say what the problem was, what you did and what changed.']],
    proposal: ['إنت، ومعاك دكتور يراجعها', 'You, with a professor to check it', ['سؤال واحد واضح، وليه مهم، وهتجاوبه إزاي.', 'اكتب أهم ٥ أبحاث اتعملت قبلك في الموضوع.'], ['One clear question, why it matters and how you will answer it.', 'List the five most important papers that came before yours.']],
    sample: ['من شغلك في الماجستير', 'From your master\'s work', ['فصل من الرسالة أو بحث كتبته.', 'لو كان بالعربي، حط ملخص بالإنجليزي في أوله.'], ['A thesis chapter or a paper you wrote.', 'If it is in Arabic, put an English summary first.']],
    gre: ['مركز امتحانات معتمد', 'An approved test centre', ['مطلوب من قسم الاقتصاد بس.', 'ينفع تمتحنه من البيت.'], ['Only the economics department needs it.', 'You can take it at home.']],
  };
  H.motivation = H.statement;
  H.referees3 = H.referees;
  const [whoAr, whoEn, ar, en] = H[p.id];
  const say = her ? toHer : (x) => x;
  return lang === 'ar' ? { who: say(whoAr), steps: ar.map(say) } : { who: whoEn, steps: en };
}

/** One rule as a line on the sheet: what they ask, and where the student stands. */
export function ruleLine(r, card, lang, her) {
  const ar = lang === 'ar';
  const { rule, state } = r;
  const levels = () => {
    if (ar) return either([...rule.in.map((l) => levelName(l, lang)), ...(rule.graduateMonths ? ['خريج جديد'] : [])], lang);
    const at = rule.in.filter((l) => STUDYING[l]).map((l) => STUDYING[l]);
    const line = either([at.length && `${either(at, lang)} students`, rule.in.includes('graduate') && 'graduates', rule.in.includes('mastered') && "people with a master's", rule.graduateMonths && 'recent graduates'].filter(Boolean), lang);
    return line[0].toUpperCase() + line.slice(1);
  };
  const by = rule.by ? (ar ? ` قبل ${shortDate(rule.by, lang)}` : ` by ${shortDate(rule.by, lang)}`) : '';
  const what = {
    level: () => levels(),
    year: () => (ar ? `${yearName(rule.min, lang)} أو أكبر` : `${yearName(rule.min, lang)} or later`),
    yearsDone: () => (ar ? `${manyYears(rule.min, lang)} دراسة خلصوا` : `${manyYears(rule.min, lang)} of study done`),
    major: () => (rule.text ? rule.text[lang] : ar ? 'التخصص' : 'Major'),
    gpa: () => (ar ? `معدل ${num(rule.min, lang)} من ${num(rule.scale, lang)}` : `GPA ${rule.min} of ${rule.scale}`),
    age: () => rule.text?.[lang] ?? (rule.max ? (ar ? `سنك ${num(rule.max, lang)} أو أصغر` : `Aged ${rule.max} or under`) : ar ? `سنك ${num(rule.min, lang)} أو أكبر` : `Aged ${rule.min} or over`),
    language: () => rule.text?.[lang] ?? either(rule.anyOf.map((l) => langName(l, lang)), lang),
    country: () => rule.text?.[lang] ?? (rule.of === 'study' ? (ar ? 'البلد اللي بتدرس فيها' : 'Where you study') : ar ? 'جنسيتك' : 'Your nationality'),
    degree: () => rule.text?.[lang] ?? (rule.need === 'master' ? (ar ? `ماجستير${by}` : `A master's degree${by}`) : ar ? `بكالوريوس${by}` : `A bachelor's degree${by}`),
    work: () => rule.text?.[lang] ?? (ar ? `خبرة ${manyYears(rule.min, lang)}` : `${manyYears(rule.min, lang)} of work`),
  }[rule.kind]?.() ?? rule.text?.[lang] ?? (ar ? 'شرط محتاج سؤال' : 'A rule to ask about');
  const yours = {
    gpa: () => card.gpa && (card.gpa.scale === 100 ? `${num(card.gpa.value, lang)}${ar ? '٪' : '%'}` : num(card.gpa.value, lang)),
    major: () => MAJORS.get(card.major)?.[lang],
    level: () => card.level && levelName(card.level, lang), year: () => card.year && yearName(card.year, lang, card), yearsDone: () => null, age: () => card.age && num(card.age, lang), country: () => card[rule.of === 'study' ? 'study' : 'nationality'] && countryName(card[rule.of === 'study' ? 'study' : 'nationality'], lang),
    degree: () => (r.back ? null : card.level && levelName(card.level, lang)), work: () => card.workYears != null && (card.workYears ? manyYears(card.workYears, lang) : ar ? 'من غير خبرة' : 'none'),
  }[rule.kind]?.();
  const good = ar ? 'تمام' : 'Yes';
  const says = {
    met: r.approx ? (ar ? 'تمام تقريبًا' : 'Yes, roughly') : good,
    unmet: r.back ? comeBack(r.back, lang, her) : yours ? (ar ? `لأ، إنت ${yours}`.replace('إنت', her ? 'إنتي' : 'إنت') : `No, you: ${yours}`) : ar ? 'لأ' : 'No',
    ask: rule.kind === 'confirm' ? '' : ar ? (her ? 'اسألي' : 'اسأل') : 'Ask',
    card: ar ? 'مش في الكارنيه' : 'Not on your card',
    note: rule.id === 'any-major' ? good : ar ? 'خد بالك' : 'Remember',
  }[state];
  return { what, says: her && ar && says ? toHer(says) : says };
}

/** The short reason under a destination. */
export function reason(res, card, lang, her) {
  const ar = lang === 'ar';
  const p = res.programme;
  const leaves = p.window && (res.notOpenYet || !p.deadline) ? p.window[lang] : res.notOpenYet ? (ar ? `بيفتح ${shortDate(res.opens, lang)}` : `Opens ${shortDate(res.opens, lang)}`)
    : p.deadline ? (ar ? `بتطلع ${shortDate(p.deadline, lang)}` : `Leaves ${shortDate(p.deadline, lang)}`) : ar ? 'طول السنة' : 'All year';
  if (!res.verdict) return leaves;
  if (res.verdict === 'on') return ar ? `${leaves}، وورقك كامل` : `${leaves}, papers complete`;
  if (res.verdict === 'papers') {
    const m = res.missing;
    const what = m.length === 1 ? paperName(m[0], lang) : manyPapers(m.length, lang);
    return ar ? `${leaves}، ناقصك ${what}` : `${leaves}, ${m.length === 1 ? what.toLowerCase().replace(/^cv$/, 'CV') : what} missing`;
  }
  const first = res.rules.find((r) => r.state === (res.verdict === 'no' ? 'unmet' : 'ask')) ?? res.rules.find((r) => r.state === 'card');
  const { rule, state } = first;
  if (state === 'card') {
    const field = rule.kind === 'level' && card?.level ? ['تاريخ تخرجك', 'your graduation date'] : FIELD[rule.kind];
    return ar ? `${her ? 'كمّلي' : 'كمّل'} الكارنيه: ${field?.[0] ?? 'بياناتك'}` : `Finish your card: ${field?.[1] ?? 'details'}`;
  }
  if (rule.why && !first.back) return rule.why[lang];
  if (state === 'ask' && rule.kind === 'year') return ar ? `${her ? 'اسأليهم' : 'اسألهم'}: سنة إعدادي بتتحسب؟` : 'Ask them: does the preparatory year count?';
  if (state === 'ask' && ['degree', 'level'].includes(rule.kind) && card && isIntern(card)) return ar ? `${her ? 'اسأليهم' : 'اسألهم'}: بتقبلوا سنة الامتياز؟` : 'Ask them: do you take interns?';
  if (state === 'ask') return ar ? `صفحتهم مش واضحة في ${FIELD[rule.kind]?.[0] ?? 'شرط'}` : `Their page is unclear about ${FIELD[rule.kind]?.[1] ?? 'one rule'}`;
  const line = ruleLine(first, card, lang, her);
  if (rule.kind === 'major') return ar ? `مش لتخصص ${MAJORS.get(card.major)[lang]}` : `Not for ${MAJORS.get(card.major)[lang].toLowerCase()} students`;
  if (first.back) return ar ? `لازم ${line.what}، ${line.says}` : `Needs ${line.what}. ${line.says}`;
  return ar ? `لازم ${line.what}` : `Needs: ${line.what}`;
}
const FIELD = {
  major: ['تخصصك', 'your major'], gpa: ['المعدل', 'your GPA'], level: ['مرحلتك', 'your level'], year: ['سنتك', 'your year'], yearsDone: ['سنتك', 'your year'],
  degree: ['سنة تخرجك', 'your graduation year'], work: ['خبرة الشغل', 'your work experience'],
  age: ['سنك', 'your age'], language: ['لغاتك', 'your languages'], country: ['بلدك', 'your country'],
};
export const fieldName = (kind, lang) => FIELD[kind]?.[lang === 'ar' ? 0 : 1];
export { countryName };

export function words(lang, her) {
  const g = (m, f) => (her ? f : m);
  return lang === 'ar' ? {
    other: 'English', back: 'رجوع', station: 'الموقف', trips: 'تقديماتي', help: 'الإيميلات والخطوات', toRide: 'ارجع للرحلة', card: 'الكارنيه', check: 'لجنة الورق',
    noCard: g('املا الكارنيه، ونقولك تركب إيه.', 'املي الكارنيه، ونقولك تركبي إيه.'), noCardBtn: g('املا الكارنيه', 'املي الكارنيه'),
    ready: (n) => (n === 1 ? 'فرصة واحدة جاهزة' : n === 2 ? 'فرصتين جاهزين' : `${num(n, 'ar')} ${n <= 10 ? 'فرص' : 'فرصة'} جاهزة`), needPapers: (n) => (n === 1 ? 'واحدة ناقصها ورق' : n === 2 ? 'اتنين ناقصهم ورق' : `${num(n, 'ar')} ناقصهم ورق`),
    toAsk: (n) => (n === 1 ? 'واحدة محتاجة سؤال' : n === 2 ? 'اتنين محتاجين سؤال' : `${num(n, 'ar')} محتاجين سؤال`), noneNow: 'مفيش حاجة على خطّك دلوقتي. بص على الأسباب تحت.',
    more: 'الماجستير والدكتوراه والتطوع بيفتحوا لما يبقى فيه ١٠ فرص متراجعة من كل نوع.', gone: 'طلعت خلاص',
    rules: 'الشروط', papers: 'ورقك', have: 'معايا', missing: 'ناقص', later: 'بعد القبول', optional: 'اختياري', noPapers: 'صفحتهم مش طالبة ورق دلوقتي.',
    stamp: { on: 'ورقك كامل', papers: 'ورقك ناقص', ask: g('اسأل الأول', 'اسألي الأول'), no: 'مش خطّك' },
    yes: 'أيوه', no: 'لأ', from: 'من صفحتهم الرسمية', ownWords: 'من صفحتهم الرسمية، بكلامنا', ours: 'نصيحة من عندنا، مش شرط مكتوب عندهم', openPage: g('افتح صفحتهم', 'افتحي صفحتهم'), checked: (d) => `اتراجعت يوم ${d}`,
    fare: 'الأجرة على مين؟', housing: 'السكن', travel: 'السفر', living: 'المصروف', length: 'المدة', by: (d) => `لحد ${d}`,
    clash: g('الميعاد بيخبط في وقت إنت مش فاضي فيه. راجع امتحاناتك قبل ما تقدّم.', 'الميعاد بيخبط في وقت إنتي مش فاضية فيه. راجعي امتحاناتك قبل ما تقدّمي.'),
    apply: g('اركب: قدّم على الموقع الرسمي', 'اركبي: قدّمي على الموقع الرسمي'), opensOn: (d) => `بيفتح ${d}`, fixPaper: (p) => `${g('ابدأ', 'ابدئي')} بـ: ${p}`, askNow: g('اسألهم الأول', 'اسأليهم الأول'), finishCard: g('كمّل الكارنيه', 'كمّلي الكارنيه'), others: g('شوف غيرها', 'شوفي غيرها'),
    save: g('ضيفها لتقديماتي', 'ضيفيها لتقديماتي'), saved: 'في تقديماتك', wrong: 'الكلام ده غلط؟', wrongSent: 'وصلنا، هنراجعها. شكرًا.', wrongCopy: 'اتنسخ وصف المشكلة.',
    leaves: (d, c, t) => (c.includes(d) ? `آخر ميعاد ${d}، ${t} بتوقيتك` : `آخر ميعاد ${d}. بيقفل ${c} بتوقيتك`), allYear: 'التقديم مفتوح طول السنة', stubYear: 'طول السنة',
    nextLabel: 'الخطوة الجاية', nextApply: (c) => `${g('قدّم', 'قدّمي')} على ${c}. ورقك كامل.`, nextPaper: (p, c) => `${g('جهّز', 'جهّزي')} ${p} عشان ${c}.`, nextLetter: (p, c) => `${g('اطلب', 'اطلبي')} ${p} عشان ${c} النهارده.`, nextAsk: (c) => `${g('ابعت', 'ابعتي')} سؤالك لـ${c}.`, nextCard: (c) => `${g('كمّل', 'كمّلي')} الكارنيه عشان نعرف ${c} تنفع ولا لأ.`, nextNone: 'مفيش حاجة مستعجلة. خد نفسك.',
    emptyTrips: g('لسه ما حفظتش حاجة. اختار فرصة من الموقف وضيفها هنا.', 'لسه ما حفظتيش حاجة. اختاري فرصة من الموقف وضيفيها هنا.'), goStation: g('روح الموقف', 'روحي الموقف'),
    toCalendar: g('حط المواعيد في نتيجة موبايلك', 'حطي المواعيد في نتيجة موبايلك'), oneCalendar: 'ضيف للنتيجة', done: 'قدّمت', undone: 'لسه ما قدّمتش', remove: 'شيلها', notify: 'فكّرني على الموبايل', notifyOn: 'هنفكّرك كل ما ميعاد يقرّب. الموبايل ممكن يأخّر التنبيه، فخلي النتيجة هي الأساس.', notifyNo: 'الموبايل قافل التنبيهات للموقع ده. النتيجة هتفكّرك.',
    whatNeed: g('محتاج إيه؟', 'محتاجة إيه؟'), getPaper: (p) => p, askThem: g('اسأل البرنامج', 'اسألي البرنامج'), askUni: g('كلّم جامعتك', 'كلّمي جامعتك'), whoGives: 'عند مين', steps: 'الخطوات', writeMail: 'اكتبلي الإيميل', copy: 'انسخ', copied: 'اتنسخ', openMail: g('افتحه في الإيميل', 'افتحيه في الإيميل'), blanks: 'اللي بين [ ] إنت تملاه. مابنعرفش اسمك.',
    ownAi: g('انسخ السؤال للـAI بتاعك', 'انسخي السؤال للـAI بتاعك'), ownAiNote: g('الصقه في ChatGPT أو Gemini أو Claude. فيه شروط البرنامج وورقك من غير اسمك.', 'الصقيه في ChatGPT أو Gemini أو Claude. فيه شروط البرنامج وورقك من غير اسمك.'), askLabel: 'سؤالك', askPlace: 'مثال: أجيب جواب التوصية التاني منين؟', askSend: g('اسأل', 'اسألي'), agree: 'سؤالك وشروط البرنامج وتخصصك ومرحلتك وورقك هيتبعتوا للذكاء الاصطناعي من غير اسمك.', thinking: 'ثانية واحدة...', askFail: 'مش قادر أرد دلوقتي. انسخ السؤال للـAI بتاعك.', allGood: 'مفيش حاجة ناقصة هنا.', aiMark: 'رد ذكاء اصطناعي، راجعه مع صفحتهم.',
    cardIntro: g('اقرا الـCV بتاعك أو جاوب بنفسك. اللي مش عارفه سيبه فاضي.', 'اقري الـCV بتاعك أو جاوبي بنفسك. اللي مش عارفاه سيبيه فاضي.'), readCv: g('اقرا الـCV', 'اقري الـCV'), readNew: 'اقرا CV جديد', privacy: 'الـCV بيتقري على جهازك، ومش بيوصلنا.', reading: 'بنقرا...', readDone: (n) => (n ? `لقينا ${num(n, 'ar')} حاجات. راجعها قبل ما تحفظ.` : 'ماعرفناش نقرا منه حاجة أكيدة. جاوب بنفسك.'), readFail: 'الملف ده مش بيتقري. جرّب PDF مكتوب مش متصوّر، أو جاوب بنفسك.',
    q: { major: 'تخصصك', level: 'مرحلتك', year: g('إنت في سنة', 'إنتي في سنة'), graduated: 'اتخرجت امتى؟', gpa: 'المعدل', nationality: 'الجنسية', study: 'بتدرس فين؟', age: 'سنك', languages: 'لغاتك', free: g('فاضي من امتى لامتى؟', 'فاضية من امتى لامتى؟'), papers: 'ورق جاهز معاك' }, choose: g('اختار', 'اختاري'), bad: { gpa: 'المعدل أكبر من النظام اللي اخترته، أو مش رقم.', age: 'السن ده مش مظبوط.', free: 'ميعاد النهاية قبل البداية.' }, fixThese: 'في إجابة محتاجة مراجعة.', from1: 'من', to1: 'لحد', outOf: 'من', percent: 'نسبة مئوية', letters: 'جوابات توصية', arab: 'دول عربية', world: 'باقي الدول', none: 'مفيش',
    renewed: 'وصلت نسخة جديدة من الموقف', renew: g('حدّث', 'حدّثي'), tooOld: 'التطبيق ده بقى قديم', getNew: g('نزّل الجديد', 'نزّلي الجديد'),
    saveCard: g('احفظ وشوف تركب إيه', 'احفظي وشوفي تركبي إيه'), edit: 'عدّل', saveCopy: g('احفظ نسخة', 'احفظي نسخة'), restore: 'رجّع نسخة قديمة', copyNote: g('احفظ صورة الكارنيه عشان ترجّعه على أي موبايل. خليها ليك، فيها معدلك وتقديماتك.', 'احفظي صورة الكارنيه عشان ترجّعيه على أي موبايل. خليها ليكي، فيها معدلك وتقديماتك.'), copyKeep: g('نسختك إنت. ماتنشرهاش.', 'نسختك إنتي. ماتنشريهاش.'), restoreNote: g('اختار صورة الكارنيه اللي حفظتها.', 'اختاري صورة الكارنيه اللي حفظتيها.'), restoreOk: 'رجع الكارنيه بتاعك.', restoreBad: 'الصورة دي مافيهاش كارنيه يتقري.', wipe: 'امسح كل حاجة', wipeSure: 'هيتمسح الكارنيه وكل تقديماتك من الموبايل ده.', wipeYes: 'امسح', cancel: 'سيبها', callMe: 'نكلّمك', him: 'كطالب', herS: 'كطالبة', papersReady: 'ورق جاهز', notYet: 'مش مكتوب', blocked: 'المتصفح ده مش بيحفظ. لو قفلت الصفحة الكارنيه هيضيع، فاحفظ نسخة.', installMe: 'نزّل التطبيق', offline: 'من غير نت: دي آخر نسخة اتحفظت.', loadFail: 'الفرص ماحملتش. افتح النت وجرّب تاني.', again: 'جرّب تاني',
  } : {
    other: 'عربي', back: 'Back', station: 'Station', trips: 'Applications', help: 'Emails and steps', toRide: 'Back to the ride', card: 'Card', check: 'Checkpoint',
    noCard: 'Fill in your card and we will tell you what you can catch.', noCardBtn: 'Fill in my card',
    ready: (n) => `${n} ready to go`, needPapers: (n) => `${n} ${n === 1 ? 'needs' : 'need'} papers`, toAsk: (n) => `${n} to ask about`, noneNow: 'Nothing on your route right now. The reasons are below.',
    more: "Master's, PhDs and volunteering each open once they have 10 checked opportunities.", gone: 'Already left',
    rules: 'The rules', papers: 'Your papers', have: 'Got it', missing: 'Missing', later: 'After acceptance', optional: 'Optional', noPapers: 'Their page asks for no papers yet.',
    stamp: { on: 'Papers complete', papers: 'Papers missing', ask: 'Ask first', no: 'Not your route' },
    yes: 'Yes', no: 'No', from: 'From their official page', ownWords: 'From their official page, in our words', ours: 'Our advice, not their rule', openPage: 'Open their page', checked: (d) => `Checked on ${d}`,
    fare: 'Who pays the fare?', housing: 'Housing', travel: 'Travel', living: 'Living costs', length: 'Length', by: (d) => `by ${d}`,
    clash: 'These dates overlap a time you said you are not free. Check your exams before you apply.',
    apply: 'Get on: apply on the official site', opensOn: (d) => `Opens ${d}`, fixPaper: (p) => `Start with: ${p.replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase())}`, askNow: 'Ask them first', finishCard: 'Finish my card', others: 'See the others',
    save: 'Add to my applications', saved: 'In your applications', wrong: 'Is this wrong?', wrongSent: 'Got it, we will check. Thank you.', wrongCopy: 'A description of the problem was copied.',
    leaves: (d, c, t) => (c.includes(d) ? `Closes ${d}, ${t} your time` : `Last day ${d}. It closes at ${c}, your time`), allYear: 'Open all year', stubYear: 'All year',
    nextLabel: 'Next step', nextApply: (c) => `Apply to ${c}. Your papers are complete.`, nextPaper: (p, c) => `${c}: get your ${p.replace(/^[A-Z](?![A-Z])/, (x) => x.toLowerCase())} ready.`, nextLetter: (p, c) => `${c}: ask for your ${p.toLowerCase()} today.`, nextAsk: (c) => `Send your question to ${c}.`, nextCard: (c) => `Finish your card so we can judge ${c}.`, nextNone: 'Nothing urgent. Take a breath.',
    emptyTrips: 'Nothing saved yet. Pick an opportunity from the station and add it here.', goStation: 'Go to the station',
    toCalendar: 'Put the dates in my phone calendar', oneCalendar: 'Add to calendar', done: 'I applied', undone: 'Not sent yet', remove: 'Remove', notify: 'Remind me on this phone', notifyOn: 'We will remind you as dates get close. Phones can delay this, so keep the calendar as your main reminder.', notifyNo: 'This phone blocks notifications from this site. Your calendar will remind you.',
    whatNeed: 'What do you need?', getPaper: (p) => p, askThem: 'Ask the programme', askUni: 'Write to your university', whoGives: 'Who gives it', steps: 'Steps', writeMail: 'Write the email for me', copy: 'Copy', copied: 'Copied', openMail: 'Open in my email', blanks: 'Fill in what is between [ ]. We do not know your name.',
    ownAi: 'Copy this to my own AI', ownAiNote: "Paste it into ChatGPT, Gemini or Claude. It holds the programme's rules and your papers, without your name.", askLabel: 'Your question', askPlace: 'For example: where do I get a second letter?', askSend: 'Ask', agree: 'Your question, the programme rules, your major, your stage and your papers will be sent to an AI, without your name.', thinking: 'One second...', askFail: 'I cannot answer right now. Copy the question to your own AI.', allGood: 'Nothing is missing here.', aiMark: 'Written by an AI. Check it against their page.',
    cardIntro: 'Read your CV or answer yourself. Leave blank anything you are not sure about.', readCv: 'Read my CV', readNew: 'Read a new CV', privacy: 'Your CV is read on your device. It never reaches us.', reading: 'Reading...', readDone: (n) => (n ? `Found ${n} ${n === 1 ? 'thing' : 'things'}. Check them before you save.` : 'We could not read anything for certain. Please answer yourself.'), readFail: 'This file cannot be read. Try a typed PDF, not a scan, or answer yourself.',
    q: { major: 'Your major', level: 'Your level', year: 'You are in', graduated: 'When did you graduate?', gpa: 'Your grade', nationality: 'Nationality', study: 'Where do you study?', age: 'Your age', languages: 'Your languages', free: 'When are you free?', papers: 'Papers you have ready' }, choose: 'Choose', bad: { gpa: 'This grade is above the scale you chose, or is not a number.', age: 'This age does not look right.', free: 'The end date is before the start.' }, fixThese: 'One answer needs another look.', from1: 'From', to1: 'Until', outOf: 'out of', percent: 'percent', letters: 'Recommendation letters', arab: 'Arab countries', world: 'Other countries', none: 'None',
    renewed: 'A newer version is here', renew: 'Update', tooOld: 'This app is out of date', getNew: 'Get the new one',
    saveCard: 'Save and see my rides', edit: 'Edit', saveCopy: 'Save a copy', restore: 'Bring back a saved copy', copyNote: 'Save your card as a picture to bring it back on any phone. Keep it to yourself: it holds your grade and applications.', copyKeep: 'Your own copy. Do not post it.', restoreNote: 'Choose the card picture you saved.', restoreOk: 'Your card is back.', restoreBad: 'This picture has no card we can read.', wipe: 'Delete everything', wipeSure: 'Your card and all your applications will be deleted from this phone.', wipeYes: 'Delete', cancel: 'Keep it', papersReady: 'Papers ready', notYet: 'Not filled in', blocked: 'This browser is not saving. If you close the page your card is lost, so save a copy.', installMe: 'Install the app', offline: 'No internet: this is the last saved version.', loadFail: 'The opportunities did not load. Connect to the internet and try again.', again: 'Try again',
  };
}
