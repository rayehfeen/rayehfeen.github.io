// Every word the app says, in Egyptian Arabic and in English written fresh, not translated.
import { MAJORS } from '../core/majors.js';
import { countryName } from '../core/countries.js';
import { toHer } from '../core/her.js';
import { safeDay, daysLeft, dayHere } from '../core/plan.js';
import { timeLeft } from '../core/times.js';
import { writeDate, writeNumber } from '../core/format.js';
import { yearsOf, isIntern, schoolYears } from '../core/years.js';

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
export const manyPapers = (n, lang) => (lang === 'en' ? `${n} ${n === 1 ? 'document' : 'documents'}` : n === 1 ? 'ورقة' : n === 2 ? 'ورقتين' : `${num(n, 'ar')} ورقات`);
const SPANS = { days: ['day', 'يوم', 'يومين', 'أيام', 'يوم'], hours: ['hour', 'ساعة', 'ساعتين', 'ساعات', 'ساعة'], minutes: ['minute', 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة'] };
const span = (n, of, lang) => { const [en, one, two, few, many] = SPANS[of]; return lang === 'en' ? `${n} ${en}${n === 1 ? '' : 's'}` : n === 1 ? one : n === 2 ? two : `${num(n, 'ar')} ${n <= 10 ? few : many}`; };
const remains = (words, lang) => (lang === 'en' ? `${words} left` : `فاضل ${words}`);
const TODAY = ['النهارده آخر يوم', 'Last day today'];
export const manyDays = (n, lang) => (n === 0 ? TODAY[lang === 'en' ? 1 : 0] : remains(span(n, 'days', lang), lang));
/** A countdown in words, without the parts that are zero: four days, seven hours and twelve minutes. */
export function countWords(left, lang) {
  const parts = Object.keys(SPANS).filter((k) => left[k]).map((k) => span(left[k], k, lang));
  if (!parts.length) return lang === 'en' ? 'less than a minute' : 'أقل من دقيقة';
  return lang === 'en' ? parts.join(', ').replace(/, ([^,]*)$/, ' and $1') : parts.join(' و');
}
/** What is left of a ride, short enough for a plate: days, then hours on its last day, and never an hour their page does not give. */
export function leftWords(p, lang, now = new Date()) {
  const left = timeLeft(p, now);
  if (!left) return '';
  const days = daysLeft(p.deadline, now);
  if (p.noHour && days <= 1) return (safeDay(p.deadline) === dayHere(now) ? TODAY : ['بكرة آخر يوم', 'Last day tomorrow'])[lang === 'en' ? 1 : 0];
  if (p.noHour || left.days) return manyDays(Math.max(1, days), lang);
  return remains(left.hours ? span(left.hours, 'hours', lang) : countWords(left, lang), lang);
}

/** An English name in the middle of a sentence: "your transcript", but "your CV" and "your English certificate". */
export const midSentence = (name) => (/^(?:[A-Z]{2}|English|Italian|AI )/.test(name) ? name : name[0].toLowerCase() + name.slice(1));

export const LANGS = { ar: ['عربي', 'Arabic'], en: ['إنجليزي', 'English'], fr: ['فرنساوي', 'French'], de: ['ألماني', 'German'], es: ['إسباني', 'Spanish'], it: ['إيطالي', 'Italian'], tr: ['تركي', 'Turkish'] };
export const langName = (k, lang) => LANGS[k][lang === 'ar' ? 0 : 1];
const either = (list, lang) => (lang === 'ar' || list.length < 3 ? list.join(lang === 'ar' ? ' أو ' : ' or ') : `${list.slice(0, -1).join(', ')} or ${list.at(-1)}`);

export const LEVELS = { school: ['ثانوي', 'High school'], bachelor: ['بكالوريوس', 'Bachelor'], graduate: ['خريج', 'Graduate'], master: ['في الماجستير', 'Doing a master\'s'], mastered: ['بعد الماجستير', 'Finished a master\'s'], phd: ['دكتوراه', 'PhD'] };
const STUDYING = { bachelor: "bachelor's", master: "master's", phd: 'PhD' };
export const levelName = (k, lang) => LEVELS[k][lang === 'ar' ? 0 : 1];

export function tagOf(verdict, lang, her) {
  return (lang === 'ar'
    ? { on: her ? 'اركبي' : 'اركب', papers: 'ورقك ناقص', ask: her ? 'اسألي الأول' : 'اسأل الأول', no: 'مش خطّك' }
    : { on: 'Good to go', papers: 'Missing docs', ask: 'Ask first', no: 'Not your route' })[verdict];
}

const PAPERS = {
  entry: ['المشروع نفسه', 'The project itself'],
  essays: ['أسئلة مقالية', 'Essay questions'], sat: ['امتحان SAT أو ACT', 'SAT or ACT'], 'school-report': ['تقرير من مدرستك', 'School report'], 'graded-paper': ['موضوع كتبته واتصحّح', 'A graded school paper'],
  'school-cert': ['شهادة الثانوية', 'School-leaving certificate'], birth: ['شهادة الميلاد', 'Birth certificate'], courses: ['قايمة المواد اللي درستها', 'List of your courses'], referee: ['بيانات حد يزكّيك', 'Contact details for one referee'],
  'english-test': ['امتحان إنجليزي', 'English test'], income: ['إثبات دخل الأسرة', 'Proof of family income'],
  cv: ['CV', 'CV'], transcript: ['بيان الدرجات', 'Transcript'], enrolment: ['إثبات القيد', 'Proof of enrolment'], passport: ['جواز السفر', 'Passport'], 'id-card': ['صورة البطاقة', 'A copy of your ID card'],
  english: ['شهادة إنجليزي', 'English certificate'], 'english-proof': ['إثبات إنجليزي', 'Proof of English'], statement: ['خطاب شخصي', 'Personal statement'], motivation: ['خطاب الدافع', 'Motivation letter'],
  project: ['وصف مشروع التدريب', 'Internship project plan'], funding: ['طلب الدعم المادي', 'Funding request letter'], form: ['استمارة البرنامج', 'Application form'],
  referees: ['بيانات اتنين يزكّوك', 'Contact details for two referees'], 'enrolment-next': ['إثبات القيد للسنة الجاية', "Proof of next year's enrolment"],
  referees3: ['بيانات ٣ يزكّوك', 'Contact details for three referees'], diploma: ['شهادة التخرج', 'Degree certificate'], photo: ['صورة شخصية', 'Photo'], 'work-proof': ['إثبات خبرة الشغل', 'Proof of work experience'],
  italian: ['إيطالي، أو تعهد تتعلمه', 'Italian certificate, or a pledge to learn it'], video: ['فيديو قصير', 'A short video'], admission: ['جواب قبول الماجستير', 'Admission letter'], essay: ['مقال القيادة', 'Leadership essay'],
  proposal: ['فكرة البحث', 'Research proposal'], sample: ['نموذج من كتابتك البحثية', 'Research writing sample'], gre: ['امتحان GRE', 'GRE test'],
};
export function paperName(p, lang) {
  if (p.id !== 'letter') return PAPERS[p.id][lang === 'ar' ? 0 : 1];
  if (lang === 'ar') return p.n === 1 ? 'جواب توصية' : p.n === 2 ? 'جواب توصية تاني' : `جواب توصية رقم ${num(p.n, 'ar')}`;
  return p.n === 1 ? 'Recommendation letter' : p.n === 2 ? 'Second recommendation letter' : p.n === 3 ? 'Third recommendation letter' : `Recommendation letter ${p.n}`;
}

/** Who gives each paper, and how to get it. */
export function paperHelp(p, lang, her, pupil = false) {
  const H = {
    entry: ['إنت وفريقك', 'You and your team', ['اقرا إزاي بيدّوا الدرجات قبل ما تبدأ.', 'جرّب فكرتك على ناس حقيقية، واكتب قالوا إيه.', 'سلّمه قبل آخر يوم. الموقع بيزحم.'], ['Read how they score it before you start.', 'Try your idea on real people and write down what they said.', 'Send it before the last day, when the site gets busy.']],
    video: ['إنت بتصوّره', 'You film it', ['موبايلك كفاية، بس الصوت لازم يبقى واضح.', 'التزم بالمدة اللي كاتبينها، ثانية زيادة ممكن تطلّعك برّه.', 'ماتستخدمش أغاني أو لقطات مش بتاعتك.'], ['Your phone is fine, but the sound has to be clear.', 'Keep to their time limit. One second over can disqualify you.', "Don't use music or clips you don't own."]],
    essays: ['إنت بتكتبها', 'You write them', ['اكتب إجاباتك في ملف عندك الأول، وبعدين انقلها للاستمارة.', 'حكاية حصلتلك بجد أحسن من كلام كبير.', 'خلّي حد يقراها قبل ما تبعتها.'], ['Write your answers in your own file first, then paste them into the form.', 'Tell a true story about yourself instead of using big words.', 'Have someone read them before you send them.']],
    sat: ['مركز امتحانات معتمد', 'An approved test centre', ['اختار واحد من الاتنين، مش محتاج الاتنين.', 'شوف أقرب ميعاد ومركز على موقع الامتحان نفسه.', 'النتيجة بتاخد وقت، فاحجز بدري.'], ["Pick one. You don't need both.", "Find the nearest date and centre on the test's own website.", 'Results take a while, so book early.']],
    'school-report': ['مدرستك', 'Your school', ['المدرسة هي اللي بتملاه وتبعته، مش إنت.', 'مفيش مرشد أكاديمي عندكم؟ المدير أو مدرس يملاه.', 'ابعت لهم اللينك بدري، ممكن تكون أول مرة يملوه.'], ['Your school fills it in and sends it, not you.', 'No school counselor? Your principal or a teacher can do it.', 'Send them the link early. It might be their first time.']],
    'graded-paper': ['من شغلك في المدرسة', 'From your schoolwork', ['موضوع عليه درجة المدرس وملاحظاته.', 'صوّر كل الصفحات بوضوح.'], ["A piece of writing with your teacher's grade and comments on it.", 'Scan every page clearly.']],
    'school-cert': ['مدرستك، أو الإدارة التعليمية', 'Your school or the education office', ['لسه في تالتة؟ بتقدّمها بعد ما النتيجة تطلع.', 'شوف صفحتهم عايزة أنهي ختم، ومحتاجة ترجمة ولا لأ.'], ['Still in your final year? You hand it in once your results are out.', 'Check which stamps they want and whether you need a translation.']],
    birth: ['السجل المدني', 'The civil registry', ['اطلب نسخة كمبيوتر جديدة.'], ['Ask for a new computer-printed copy.']],
    courses: ['إنت بتكتبها', 'You write it', ['كل سنة والمواد اللي أخدتها فيها، بالإنجليزي.'], ['List the courses you took each year, in English.']],
    referee: ['دكتور أو حد أشرف عليك', 'A professor or someone who supervised you', ['استأذنه قبل ما تكتب بياناته.', 'محتاج اسمه ووظيفته وإيميل الشغل.'], ["Ask if they're happy to be contacted before you share their details.", "You'll need their name, job title and work email."]],
    income: ['أهلك', 'Your family', ['اطلب مفردات مرتب من شغل والدك أو والدتك. ولو شغلهم حر، ورق الضرايب.', 'لو الورق بالعربي، شوف صفحتهم عايزة ترجمة ولا لأ.', 'ابدأ بدري، عشان بيتجمّع من أكتر من مكان.'], ["Get a salary statement from your parents' work, or tax papers if they work for themselves.", "If the papers are in Arabic, check whether you'll need a translation.", 'Start early, because they come from more than one place.']],
    'english-test': ['البرنامج نفسه', 'The programme itself', ['الامتحان أونلاين وعندهم، فمش محتاج مركز امتحانات.', 'جرّب النت والسماعة قبل ما تبدأ.'], ["It's online and they run it, so you don't need a test centre.", 'Check your internet and headphones before you start.']],
    cv: ['إنت بتكتبه', 'You write it', ['صفحة أو صفحتين، من غير صورة ومن غير رقم بطاقة.', 'ابدأ بدراستك ودرجاتك، وبعدها أي بحث أو مشروع.', 'اكتب نتيجة شغلك بالأرقام لو عندك.'], ['Keep it to one or two pages, with no photo or ID number.', 'Start with your degree and grades, then research and projects.', 'Use numbers to show results wherever you can.']],
    transcript: ['شؤون الطلبة في كليتك', 'Student affairs at your faculty', ['اطلبه بالإنجليزي ومختوم.', 'اسأل بياخد كام يوم قبل ما تعتمد على ميعاد.', 'لو نظام الدرجات مش مكتوب عليه، اطلب ورقة تشرحه.'], ['Ask for a stamped copy in English.', 'Find out how many days it takes so you can plan around it.', "If it doesn't show the grading scale, ask for a page that explains it."]],
    enrolment: ['شؤون الطلبة في كليتك', 'Student affairs at your faculty', ['اطلب شهادة قيد بالإنجليزي للسنة دي.', 'الكارنيه مش كفاية.'], ["Ask for this year's proof of enrolment, in English.", "A student ID card won't be enough."]],
    'enrolment-next': ['شؤون الطلبة في كليتك', 'Student affairs at your faculty', ['لو لسه ما طلعتش، ارفع ورقة قصيرة تشرح إن القيد بيتجدد في سبتمبر.'], ["If it's not ready yet, upload a short note saying enrolment renews in September."]],
    passport: ['مصلحة الجوازات في بلدك', 'The passport office in your country', ['اتأكد إنه ساري ٦ شهور على الأقل بعد البرنامج.', 'لو هتجدده ابدأ دلوقتي، ده أطول ورقة.'], ["Make sure it's valid for at least 6 months after the programme ends.", 'Need to renew it? Start now, because this takes the longest.']],
    'id-card': ['معاك', 'You have it', ['صوّر الوشين وهي سارية.', 'أقل من ١٦؟ غالبًا هياخدوا شهادة الميلاد بدالها.'], ['Photograph both sides, and check it hasn\'t expired.', 'Under 16? They\'ll usually take your birth certificate instead.']],
    english: ['مركز امتحانات معتمد', 'An approved test centre', ['شوف البرنامج بيقبل أنهي امتحان قبل ما تحجز.', 'النتيجة بتاخد وقت، فاحجز بدري.'], ['Check which tests the programme accepts before you book one.', 'Results take a while, so book early.']],
    'english-proof': ['امتحان، أو جامعتك', 'A test, or your university', ['لو مامعكش امتحان: اطلب جواب من جامعتك إن دراستك بالإنجليزي.', 'أو ارفع بحث كتبته بالإنجليزي في الكلية.'], ['No test score? Ask your university for a letter saying you study in English.', "Or upload something you've written in English for a class."]],
    letter: ['دكتور درّسلك وفاكر شغلك', 'A professor who taught you and knows your work', ['اطلبه قبل الميعاد بأسبوعين على الأقل.', 'ابعت معاه الـCV، ولينك البرنامج، وتلات حاجات عملتها معاه.', 'فكّره بلطف قبل الميعاد بأربع أيام.'], ['Ask at least two weeks before the deadline.', 'Send them your CV, the programme link and three things you did in their class.', 'Send a friendly reminder four days before the deadline.']],
    referees: ['دكتور أو حد أشرف عليك', 'A professor or someone who supervised you', ['استأذنهم قبل ما تكتب بياناتهم.', 'محتاج الاسم والوظيفة والإيميل بتاع الشغل.'], ["Ask if they're happy to be contacted before you share their details.", "You'll need their name, job title and work email."]],
    statement: ['إنت بتكتبه', 'You write it', ['ابدأ بسؤال أو مشكلة عايز تشتغل عليها.', 'بعدها حاجة واحدة عملتها تثبت إنك جد.', 'اختم بليه المكان ده بالذات.'], ['Open with a question or problem you care about.', "Then share one thing you've done that proves it.", 'Finish with why you want this place and not another.']],
    project: ['إنت، بعد ما تكلّم رئيس المعمل', 'You, after contacting the lab head', ['اختار معمل واحد واقرا آخر بحثين ليه.', 'اكتب هدف واحد ينفع يخلص في شهرين.', 'قول أنهي طرق اشتغلت بيها قبل كده.'], ['Pick one lab and read its two most recent papers.', 'Set one goal you can reach in two months.', "Mention the methods you've already used."]],
    funding: ['إنت بتكتبه', 'You write it', ['قول إنك مامعكش مرتب ولا تمويل تاني.', 'قدّمه مع الورق، مابيتقبلش بعدين.'], ["Explain that you don't have a salary or other funding.", "Send it with your application, because they won't take it later."]],
    form: ['من صفحة البرنامج', "On the programme's page", ['افتحها دلوقتي وشوف أسئلتها قبل ما تبدأ.', 'احفظ نسخة من إجاباتك قبل ما تبعتها.'], ['Open it now and read every question before you start.', 'Keep a copy of your answers before you send it.']],
    diploma: ['شؤون الخريجين في كليتك', 'Graduate affairs at your faculty', ['اطلبها بالإنجليزي ومختومة.', 'لسه ما اتخرجتش؟ اطلب شهادة إنك في آخر سنة وميعاد تخرجك.'], ['Ask for a stamped copy in English.', "Haven't graduated yet? Ask for a letter with your expected graduation date."]],
    photo: ['أي استوديو، أو موبايلك', 'Any photo shop, or your phone', ['خلفية بيضا، ووشك باين، ومتاخدة قريب.', 'شوف المقاس اللي الصفحة طالباه قبل ما ترفعها.'], ['Use a recent photo with a white background and your face clearly visible.', 'Check what size they want before you upload it.']],
    'work-proof': ['مكان شغلك', 'Your workplace', ['نزّل النموذج من صفحتهم، ورقة لكل مكان اشتغلت فيه.', 'لازم إمضا وختم، فابدأ بدري.', 'اكتب عدد الساعات مش السنين بس.'], ["Download their template and fill one in for each place you've worked.", "It has to be signed and stamped, so start early.", 'Include your hours, not just the years.']],
    italian: ['إنت، أو مركز لغة', 'You, or a language centre', ['مامعكش شهادة؟ التعهد إنك هتدرس إيطالي كفاية.'], ['No certificate? A signed pledge to study Italian is enough.']],
    admission: ['مكتب القبول في الجامعة نفسها', 'The admissions office of that university', ['قدّم على الماجستير الأول، القبول بياخد أسابيع.', 'أول ما الجواب يوصل ارفعه في استمارة المنحة.'], ['Apply for the course first, because admission takes weeks.', 'Upload the letter to your scholarship application as soon as you get it.']],
    essay: ['إنت بتكتبه', 'You write it', ['موقف واحد حقيقي قدت فيه ناس، مش خمسة.', 'قول المشكلة، وإنت عملت إيه، والنتيجة.'], ['Pick one real time you led people, not five.', 'Explain the problem, what you did and what changed.']],
    proposal: ['إنت، ومعاك دكتور يراجعها', 'You write it, and a professor checks it', ['سؤال واحد واضح، وليه مهم، وهتجاوبه إزاي.', 'اكتب أهم ٥ أبحاث اتعملت قبلك في الموضوع.'], ['One clear question, why it matters and how you will answer it.', 'List the five most important papers already written on the topic.']],
    sample: ['من شغلك في الماجستير', 'From your master\'s work', ['فصل من الرسالة أو بحث كتبته.', 'لو كان بالعربي، حط ملخص بالإنجليزي في أوله.'], ["Use a thesis chapter or a paper you've written.", "If it's in Arabic, add an English summary at the start."]],
    gre: ['مركز امتحانات معتمد', 'An approved test centre', ['مطلوب من قسم الاقتصاد بس.', 'ينفع تمتحنه من البيت.'], ['Only the economics department asks for it.', 'You can take it at home.']],
  };
  H.motivation = H.statement;
  H.referees3 = H.referees;
  const S = {
    cv: ['إنت بتكتبه', 'You write it', ['صفحة واحدة كفاية: مدرستك، ودرجاتك، وأي نشاط أو مسابقة.', 'اكتب الحاجة اللي عملتها بإيدك، مش أسماء الكورسات بس.'], ['One page is enough: your school, your grades, and any activities or contests.', "Write about things you've done yourself, not only courses you took."]],
    transcript: ['شؤون الطلبة في مدرستك', 'Your school office', ['شوف صفحتهم عايزة درجات كام سنة، واطلبها كلها مرة واحدة.', 'لو بالعربي، ترجمها عند مترجم معتمد.', 'اسأل بياخد كام يوم قبل ما تعتمد على ميعاد.'], ['Check how many years of grades they want and ask for them all at once.', "If they're in Arabic, get a certified translation.", 'Find out how many days it takes so you can plan around it.']],
    enrolment: ['شؤون الطلبة في مدرستك', 'Your school office', ['اطلب إثبات قيد للسنة دي.', 'الكارنيه مش كفاية.'], ["Ask for this year's proof of enrolment.", "A student ID card won't be enough."]],
    letter: ['مدرس درّسلك وفاكر شغلك', 'A teacher who taught you and knows your work', ['اطلبه قبل الميعاد بأسبوعين على الأقل.', 'ابعت معاه لينك البرنامج، وتلات حاجات عملتها في الفصل.', 'لو مش هيكتبه بالإنجليزي، اسأل البرنامج بيقبل ترجمة ولا لأ.'], ['Ask at least two weeks before the deadline.', 'Send them the programme link and three things you did in their class.', "If they won't write it in English, ask the programme if a translation is fine."]],
    referees: ['مدرس أو حد أشرف عليك', 'A teacher or someone who supervised you', ['استأذنهم قبل ما تكتب بياناتهم.', 'محتاج الاسم والوظيفة والإيميل.'], ["Ask if they're happy to be contacted before you share their details.", "You'll need their name, job title and email."]],
    diploma: ['مدرستك، أو الإدارة التعليمية', 'Your school or the education office', ['لسه ما خلصتش؟ شوف صفحتهم بتقبل درجات آخر سنة لحد ما النتيجة تطلع ولا لأ.', 'لو بالعربي، ترجمها عند مترجم معتمد.'], ["Haven't finished yet? Check if they'll take last year's grades until your results come out.", "If it's in Arabic, get a certified translation."]],
  };
  S.referees3 = S.referees;
  const [whoAr, whoEn, ar, en] = (pupil && S[p.id]) || H[p.id];
  const say = her ? toHer : (x) => x;
  return lang === 'ar' ? { who: say(whoAr), steps: ar.map(say) } : { who: whoEn, steps: en };
}

/** The classes a programme takes, by the year they finish school. */
function finishes({ min, max }, lang) {
  const y = (v) => num(v, lang);
  if (lang === 'ar') return min && max ? (min === max ? `تخلص ثانوي سنة ${y(min)}` : max === min + 1 ? `تخلص ثانوي سنة ${y(min)} أو ${y(max)}` : `تخلص ثانوي بين ${y(min)} و${y(max)}`) : min ? `تخلص ثانوي سنة ${y(min)} أو بعدها` : `تخلص ثانوي لحد ${y(max)}`;
  return min && max ? (min === max ? `Finishing school in ${min}` : max === min + 1 ? `Finishing school in ${min} or ${max}` : `Finishing school between ${min} and ${max}`) : min ? `Finishing school in ${min} or later` : `Finishing school by ${max}`;
}
/** "Grade 12" for the class someone finishes school with. */
export const className = (finish, names, today) => (finish ? names[finish - schoolYears(today)[0]] : undefined);

/** "2nd or 3rd year", "1st to 3rd year". */
function yearSpan({ min, max }, lang) {
  const [from, to] = [min, max].map((y) => yearShort(String(y), lang));
  if (lang === 'ar') return max - min === 1 ? `سنة ${from} أو ${to}` : `من سنة ${from} لحد ${to}`;
  return `${from} ${max - min === 1 ? 'or' : 'to'} ${to} year`;
}

/** One rule as a line on the sheet: what they ask, and where the student stands. */
export function ruleLine(r, card, lang, her) {
  const ar = lang === 'ar';
  const { rule, state } = r;
  const levels = () => {
    if (ar) return either([...rule.in.map((l) => levelName(l, lang)), ...(rule.graduateMonths ? ['خريج جديد'] : [])], lang);
    const at = rule.in.filter((l) => STUDYING[l]).map((l) => STUDYING[l]);
    const line = either([rule.in.includes('school') && 'high school students', at.length && `${either(at, lang)} students`, rule.in.includes('graduate') && 'graduates', rule.in.includes('mastered') && "people with a master's", rule.graduateMonths && 'recent graduates'].filter(Boolean), lang);
    return line[0].toUpperCase() + line.slice(1);
  };
  const by = rule.by ? (ar ? ` قبل ${shortDate(rule.by, lang)}` : ` by ${shortDate(rule.by, lang)}`) : '';
  const what = {
    level: () => rule.text?.[lang] ?? levels(),
    finish: () => rule.text?.[lang] ?? finishes(rule, lang),
    year: () => (rule.max ? yearSpan(rule, lang) : ar ? `${yearName(rule.min, lang)} أو أكبر` : `${yearName(rule.min, lang)} or later`),
    yearsDone: () => (ar ? `${manyYears(rule.min, lang)} دراسة خلصوا` : `${manyYears(rule.min, lang)} of study completed`),
    major: () => (rule.text ? rule.text[lang] : ar ? 'التخصص' : 'Major'),
    gpa: () => (ar ? `معدل ${num(rule.min, lang)} من ${num(rule.scale, lang)}` : `GPA of ${rule.min} out of ${rule.scale} or higher`),
    age: () => rule.text?.[lang] ?? (rule.max ? (ar ? `سنك ${num(rule.max, lang)} أو أصغر` : `Aged ${rule.max} or under`) : ar ? `سنك ${num(rule.min, lang)} أو أكبر` : `Aged ${rule.min} or over`),
    language: () => rule.text?.[lang] ?? either(rule.anyOf.map((l) => langName(l, lang)), lang),
    country: () => rule.text?.[lang] ?? (rule.of === 'study' ? (ar ? 'البلد اللي بتدرس فيها' : 'Where you study') : ar ? 'جنسيتك' : 'Your nationality'),
    degree: () => rule.text?.[lang] ?? (rule.need === 'master' ? (ar ? `ماجستير${by}` : `A master's degree${by}`) : ar ? `بكالوريوس${by}` : `A bachelor's degree${by}`),
    work: () => rule.text?.[lang] ?? (ar ? `خبرة ${manyYears(rule.min, lang)}` : `${manyYears(rule.min, lang)} of work experience`),
  }[rule.kind]?.() ?? rule.text?.[lang] ?? (ar ? 'شرط محتاج سؤال' : 'One thing to ask about');
  const yours = {
    gpa: () => card.gpa && (card.gpa.scale === 100 ? `${num(card.gpa.value, lang)}${ar ? '٪' : '%'}` : num(card.gpa.value, lang)),
    major: () => MAJORS.get(card.major)?.[lang],
    level: () => card.level && levelName(card.level, lang), finish: () => card.finish && (ar ? `دفعة ${num(card.finish, lang)}` : card.finish), year: () => card.year && yearName(card.year, lang, card), yearsDone: () => null, age: () => card.age && num(card.age, lang), country: () => card[rule.of === 'study' ? 'study' : 'nationality'] && countryName(card[rule.of === 'study' ? 'study' : 'nationality'], lang),
    degree: () => (r.back ? null : card.level && levelName(card.level, lang)), work: () => card.workYears != null && (card.workYears ? manyYears(card.workYears, lang) : ar ? 'من غير خبرة' : 'none'),
  }[rule.kind]?.();
  const good = ar ? 'تمام' : 'Yes';
  const says = {
    met: r.approx ? (ar ? 'تمام تقريبًا' : 'Yes, roughly speaking') : good,
    unmet: r.back ? comeBack(r.back, lang, her) : yours ? (ar ? `لأ، إنت ${yours}`.replace('إنت', her ? 'إنتي' : 'إنت') : `No, yours is ${yours}`) : ar ? 'لأ' : 'No',
    ask: rule.kind === 'confirm' ? '' : ar ? (her ? 'اسألي' : 'اسأل') : 'Ask',
    card: ar ? 'مش في الكارنيه' : 'Not on your profile',
    note: rule.id === 'any-major' ? good : ar ? 'خد بالك' : 'Good to know',
  }[state];
  return { what, says: her && ar && says ? toHer(says) : says };
}

/** The short reason under a destination. A card that already shows the day asks for it without the day. */
export function reason(res, card, lang, her, dayShown = false) {
  const ar = lang === 'ar';
  const p = res.programme;
  const leaves = p.window && (res.notOpenYet || !p.deadline) ? p.window[lang] : res.notOpenYet ? (ar ? `بيفتح ${shortDate(res.opens, lang)}` : `Opens ${shortDate(res.opens, lang)}`)
    : p.deadline ? (ar ? `بتطلع ${shortDate(p.deadline, lang)}` : `Closes ${shortDate(p.deadline, lang)}`) : ar ? 'طول السنة' : 'Open all year';
  if (!res.verdict) return leaves;
  if (dayShown && res.verdict === 'on') return ar ? 'ورقك كامل' : 'Your documents are ready';
  if (res.verdict === 'on') return ar ? `${leaves}، وورقك كامل` : `${leaves}, documents ready`;
  if (res.verdict === 'papers') {
    const m = res.missing;
    const what = m.length === 1 ? paperName(m[0], lang) : manyPapers(m.length, lang);
    if (dayShown) return ar ? `ناقصك ${what}` : m.length === 1 ? `You still need your ${midSentence(what)}` : `${what} missing`;
    return ar ? `${leaves}، ناقصك ${what}` : `${leaves}, ${m.length === 1 ? `you still need your ${midSentence(what)}` : `${what} missing`}`;
  }
  const first = res.rules.find((r) => r.state === (res.verdict === 'no' ? 'unmet' : 'ask')) ?? res.rules.find((r) => r.state === 'card');
  const { rule, state } = first;
  if (state === 'card') {
    const field = rule.kind === 'level' && card?.level ? ['تاريخ تخرجك', 'your graduation date'] : FIELD[rule.kind];
    return ar ? `${her ? 'كمّلي' : 'كمّل'} الكارنيه: ${field?.[0] ?? 'بياناتك'}` : `Add ${field?.[1] ?? 'the missing details'} to your profile`;
  }
  if (rule.why && !first.back) return rule.why[lang];
  if (state === 'ask' && rule.kind === 'year') return ar ? `${her ? 'اسأليهم' : 'اسألهم'}: سنة إعدادي بتتحسب؟` : 'Ask if your prep year counts';
  if (state === 'ask' && ['degree', 'level'].includes(rule.kind) && card && isIntern(card)) return ar ? `${her ? 'اسأليهم' : 'اسألهم'}: بتقبلوا سنة الامتياز؟` : 'Ask if they accept students in their internship year';
  if (state === 'ask') return ar ? `صفحتهم مش واضحة في ${FIELD[rule.kind]?.[0] ?? 'شرط'}` : `Their page isn't clear about ${FIELD[rule.kind]?.[1] ?? 'one rule'}`;
  const line = ruleLine(first, card, lang, her);
  if (rule.kind === 'major') return ar ? `مش لتخصص ${MAJORS.get(card.major)[lang]}` : `Not open to ${midSentence(MAJORS.get(card.major)[lang])} students`;
  if (first.back) return ar ? `لازم ${line.what}، ${line.says}` : `Not yet: ${midSentence(line.what)}. ${line.says}`;
  return ar ? `لازم ${line.what}` : `Needs: ${line.what}`;
}
const FIELD = {
  finish: ['هتخلص ثانوي سنة كام', 'the year you finish school'],
  major: ['تخصصك', 'your major'], gpa: ['المعدل', 'your GPA'], level: ['مرحلتك', 'your study level'], year: ['سنتك', 'your year'], yearsDone: ['سنتك', 'your year'],
  degree: ['سنة تخرجك', 'your graduation year'], confirm: ['سنة تخرجك', 'your graduation year'], work: ['خبرة الشغل', 'your work experience'],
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
    toAsk: (n) => (n === 1 ? g('واحدة اسأل عنها الأول', 'واحدة اسألي عنها الأول') : n === 2 ? g('اتنين اسأل عنهم الأول', 'اتنين اسألي عنهم الأول') : `${num(n, 'ar')} ${g('اسأل عنهم الأول', 'اسألي عنهم الأول')}`), noneNow: 'مفيش حاجة على خطّك دلوقتي. بص على الأسباب تحت.',
    gone: 'طلعت خلاص',
    rules: 'الشروط', papers: 'ورقك', have: 'معايا', missing: 'ناقص', later: 'بعدين', optional: 'اختياري', noPapers: 'صفحتهم مش طالبة ورق دلوقتي.', unlisted: 'صفحتهم مش كاتبة الورق المطلوب. شوفه في استمارة التقديم.',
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
    other: 'عربي', back: 'Back', station: 'Station', trips: 'Applications', help: 'Emails and steps', toRide: 'Back to the ride', card: 'Profile', check: 'Checkpoint',
    noCard: "Fill in your profile and we'll tell you what you can apply for.", noCardBtn: 'Fill in my profile',
    ready: (n) => `${n} ready to go`, needPapers: (n) => `${n} ${n === 1 ? 'needs' : 'need'} documents`, toAsk: (n) => `${n} worth asking about`, noneNow: "Nothing on your route right now. Here's why.",
    gone: 'Closed',
    rules: 'Requirements', papers: 'Your documents', have: 'Got it', missing: 'Missing', later: 'Later', optional: 'Optional', noPapers: "Their page doesn't ask for any documents yet.", unlisted: "Their page doesn't list the documents. Look for them in the application form.",
    stamp: { on: 'Good to go', papers: 'Missing docs', ask: 'Ask first', no: 'Not your route' },
    yes: 'Yes', no: 'No', from: 'From their official page', ownWords: 'From their official page, in our words', ours: 'Our advice, not one of their rules', openPage: 'Open their page', checked: (d) => `Checked on ${d}`,
    fare: "Who's paying?", housing: 'Housing', travel: 'Travel', living: 'Living costs', length: 'Length', by: (d) => `by ${d}`,
    clash: "These dates clash with a time you said you're busy. Check your exams before you apply.",
    apply: 'Hop on: apply on the official site', opensOn: (d) => `Opens ${d}`, fixPaper: (p) => `Start with your ${midSentence(p)}`, askNow: 'Ask them first', finishCard: 'Finish my profile', others: 'See other rides',
    save: 'Add to my applications', saved: 'In your applications', wrong: 'Spotted a mistake?', wrongSent: "Got it, we'll check. Thank you!", wrongCopy: 'Copied a description of the problem.',
    leaves: (d, c, t) => (c.includes(d) ? `Closes ${d} at ${t} your time` : `Deadline ${d}. That's ${c}, your time`), allYear: 'Open all year', stubYear: 'All year',
    nextLabel: 'Next step', nextApply: (c) => `Apply to ${c}. You've got everything you need.`, nextPaper: (p, c) => `Get your ${midSentence(p)} ready for ${c}.`, nextLetter: (p, c) => `Ask for your ${midSentence(p)} for ${c} today.`, nextAsk: (c) => `Send ${c} your question.`, nextCard: (c) => `Finish your profile so we can tell if ${c} is an option.`, nextNone: "Nothing urgent. You're good for now.",
    emptyTrips: 'Nothing saved yet. Find something you like at the station and add it here.', goStation: 'Go to the station',
    toCalendar: 'Add all dates to my calendar', oneCalendar: 'Add to calendar', done: 'I applied', undone: "Haven't applied yet", remove: 'Remove', notify: 'Remind me on this phone', notifyOn: "We'll remind you as deadlines get close. Phones sometimes delay notifications, so keep the dates in your calendar too.", notifyNo: 'Notifications are blocked for this site. Use your calendar instead.',
    whatNeed: 'What do you need?', getPaper: (p) => p, askThem: 'Ask the programme', askUni: 'Email your university', whoGives: 'Where to get it', steps: 'Steps', writeMail: 'Write the email for me', copy: 'Copy', copied: 'Copied', openMail: 'Open in my email', blanks: "Fill in anything between [ ]. We don't know your name.",
    ownAi: 'Copy for my own AI', ownAiNote: "Paste it into ChatGPT, Gemini or Claude. It includes the programme's rules and your documents, but not your name.", askLabel: 'Your question', askPlace: 'Like: who can write my second letter?', askSend: 'Ask', agree: "We'll send your question, the programme's rules, your major, your stage and your documents to an AI. We won't send your name.", thinking: 'One sec…', askFail: "I can't answer right now. Copy the question into your own AI instead.", allGood: "You're not missing anything here.", aiMark: 'Written by AI, so check it against their page.',
    cardIntro: "Upload your CV or fill this in yourself. Not sure about something? Leave it blank.", readCv: 'Upload my CV', readNew: 'Upload a new CV', privacy: 'We read your CV on your device. It never gets sent to us.', reading: 'Reading…', readDone: (n) => (n ? `We found ${n} ${n === 1 ? 'thing' : 'things'}. Check ${n === 1 ? 'it' : 'them'} before you save.` : "We couldn't find anything we were sure about, so you'll have to fill this in yourself."), readFail: "We couldn't read that file. Try a PDF with real text instead of a scan, or fill this in yourself.",
    q: { major: 'Your major', level: 'Where are you in your studies?', year: 'Your year', graduated: 'When did you graduate?', gpa: 'Your grade', nationality: 'Nationality', study: 'Where do you study?', age: 'Your age', languages: 'Languages you speak', free: 'When are you free?', papers: 'Documents you have ready' }, choose: 'Choose', bad: { gpa: "That's either not a number or higher than your scale allows.", age: "That age doesn't look right.", free: 'The end date is before the start date.' }, fixThese: 'One of your answers needs another look.', from1: 'From', to1: 'Until', outOf: 'out of', percent: 'percent', letters: 'Recommendation letters', arab: 'Arab countries', world: 'Other countries', none: 'None',
    renewed: "There's a new version", renew: 'Update', tooOld: 'This app is out of date', getNew: 'Get the new one',
    saveCard: 'Save and see my rides', edit: 'Edit', saveCopy: 'Save a copy', restore: 'Restore a saved copy', copyNote: 'Save your profile as a picture and you can restore it on any phone. Keep it private: it has your grade and applications in it.', copyKeep: "This one's just for you. Don't post it.", restoreNote: 'Choose the profile picture you saved.', restoreOk: 'Your profile is back.', restoreBad: "We couldn't find a profile in that picture.", wipe: 'Delete everything', wipeSure: 'This deletes your profile and all your applications from this phone.', wipeYes: 'Delete', cancel: 'Keep it', papersReady: 'Documents ready', notYet: 'Not filled in', blocked: "This browser isn't saving your data. If you close the page you'll lose your profile, so save a copy.", installMe: 'Install the app', offline: "You're offline. This is the last version we saved.", loadFail: "We couldn't load the opportunities. Check your internet and try again.", again: 'Try again',
  };
}
