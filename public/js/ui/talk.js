// What the new screens say. Arabic is written once and turned for a woman by toHer.
import { toHer } from '../core/her.js';
import { MAJOR_GROUPS } from '../core/majors.js';
import { num, manyDays } from './words.js';

const deep = (v, f) => (typeof v === 'string' ? f(v) : typeof v === 'function' ? (...a) => f(v(...a)) : Array.isArray(v) ? v.map((x) => deep(x, f)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x, f)])) : v);
const n = (x) => num(x, 'ar');
/** One, two, a few, many: Arabic counts each differently. */
export const count = (x, one, two, few, many) => (x === 1 ? one : x === 2 ? two : x >= 3 && x <= 10 ? `${n(x)} ${few}` : `${n(x)} ${many}`);

/** What people in Egypt call you by your faculty, and what the driver shouts abroad. */
const CALL = {
  medicine: ['يا دكتور', 'يا دكتورة', 'doctor'], engineering: ['يا بشمهندس', 'يا بشمهندسة', 'engineer'], computing: ['يا هندسة', 'يا هندسة', 'engineer'], science: ['يا عالِم', 'يا عالِمة', 'scientist'],
  law: ['يا متر', 'يا أستاذة', 'counsellor'], arts: ['يا أستاذ', 'يا أستاذة', 'friend'], design: ['يا فنان', 'يا فنانة', 'artist'],
};
export function callName(major, lang, her) {
  const g = MAJOR_GROUPS.findIndex(([, , list]) => list.some(([id]) => id === major));
  const key = major === 'law' ? 'law' : major === 'arts-design' ? 'design' : major === 'architecture' ? 'engineering' : ['medicine', 'science', 'engineering', 'computing', 'engineering', 'arts', 'arts', 'arts'][g] ?? 'arts';
  return CALL[key][lang === 'en' ? 2 : her ? 1 : 0];
}

const AR = {
  kinds: { internship: 'تدريب', research: 'بحث علمي', masters: 'ماجستير', fellowship: 'زمالة', phd: 'دكتوراه', volunteer: 'تطوّع' },
  regions: { europe: 'أوروبا', arab: 'الخليج والدول العربية', asia: 'آسيا', america: 'أمريكا' },
  world: 'حول العالم', fromHome: 'من بيتك', manyEurope: 'كذا دولة أوروبية',
  ask: {
    sub: 'قول لنا إنت مين الأول. بعدها نوريك تركب إيه، وورقك ناقص إيه.',
    booth: 'شباك التذاكر', of: (i, all) => `سؤال ${n(i)} من ${n(all)}`, next: 'كمّل', skip: 'عدّيه دلوقتي', back: 'رجوع', done: 'افتح الموقف', need: 'اختار إجابة عشان نكمّل.',
    stops: { goal: 'رايح ليه', level: 'مرحلتك', major: 'تخصصك', home: 'بلدك', grade: 'درجاتك', languages: 'لغاتك', place: 'على فين', money: 'الأجرة' },
    waiting: (x) => `${count(x, 'رحلة', 'رحلتين', 'رحلات', 'رحلة')} مستنيين إجاباتك`,
    left: (x) => (x === 0 ? 'مفيش رحلة على خطّك بالاختيارات دي' : `${count(x, 'رحلة واحدة لسه', 'رحلتين لسه', 'رحلات لسه', 'رحلة لسه')} على خطّك`), zero: 'جرّب مكان تاني أو أجرة تانية. إجاباتك محفوظة.',
    goal: { q: 'عايز إيه؟', why: 'تقدر تختار أكتر من حاجة.', all: 'لسه مش متأكد، وريني كله', notes: { internship: 'في شركة أو منظمة، ومنح تكنولوجيا في مصر', research: 'صيف في معمل جامعة كبيرة', masters: 'سنة أو سنتين بعد البكالوريوس', fellowship: 'برنامج قيادة أو قمة شباب', volunteer: 'مزرعة، بطولة كورة، آثار، أو من بيتك' } },
    level: { q: 'إنت فين دلوقتي؟', why: 'كل برنامج بيقبل مرحلة معينة.', options: { bachelor: 'لسه في الكلية', graduate: 'خلصت الكلية', master: 'في الماجستير', mastered: 'خلصت ماجستير', phd: 'في الدكتوراه' }, year: 'سنة كام؟', finish: 'التخرج سنة كام؟', graduated: 'اتخرجت سنة كام؟', pick: 'اختار السنة', month: 'في شهر إيه؟', monthShort: 'الشهر', anyMonth: 'مش فاكر', years: ['أولى', 'تانية', 'تالتة', 'رابعة', 'خامسة', 'ساتة', 'سابعة'] },
    major: { q: 'تخصصك إيه؟', why: 'أكتر حاجة بتحدد تركب إيه.', find: 'اكتب تخصصك، مثال: صيدلة', none: 'مش لاقيه؟ اختار أقرب حاجة، أو "تخصص تاني".', picked: 'اخترت' },
    home: { q: 'منين، وبتدرس فين؟', why: 'فيه منح لجنسيات معينة بس. لو إنت بره بلدك، قول البلدين.', nationality: 'الجنسية', study: 'بتدرس في', more: 'بلد تانية', choose: 'اختار البلد', same: 'نفس البلد' },
    grade: { q: 'درجاتك عاملة إيه؟', why: 'لو نظامك مش زي نظامهم بنقولك تقريبًا ونسيبلك السؤال.', scale: 'النظام', scales: { 4: 'من ٤', 5: 'من ٥', 100: 'نسبة ٪', word: 'بالتقدير' }, value: 'المعدل', words: { 85: 'امتياز', 75: 'جيد جدًا', 65: 'جيد', 50: 'مقبول' }, wordNote: (x) => `هنحسبها ${n(x)}٪، أقل درجة في التقدير ده.`, bad: 'الرقم ده أكبر من النظام اللي اخترته، أو مش رقم.' },
    languages: { q: 'بتتكلم إيه؟', why: 'اختار اللي تقدر تدرس أو تشتغل بيه.' },
    place: { q: 'نفسك تروح فين؟', why: 'الأماكن اللي ليها مكاتب حول العالم هتفضل ظاهرة.', any: 'أي حتة، أهم حاجة أسافر' },
    money: { q: 'الأجرة على مين؟', why: 'لو صفحتهم مش كاتبة مين بيدفع، بنقولك كده ومش بنعتبرها منحة.', options: { full: ['منحة كاملة بس', 'المصاريف والسكن والمصروف عليهم'], some: ['يدفعوا جزء على الأقل', 'أقدر أكمّل الباقي'], any: ['مش فارقة', 'وريني كله وأنا أشوف'] } },
    cv: 'معاك CV؟ ارفعه ونملا منه أغلب الأسئلة', cvNote: 'بيتقري على جهازك ومش بيوصلنا.', reading: 'بنقرا...', read: (x) => (x ? `لقينا ${count(x, 'إجابة', 'إجابتين', 'إجابات', 'إجابة')} في الـCV. راجعها من المحطات فوق.` : 'ماعرفناش نقرا منه حاجة أكيدة. جاوب بنفسك.'), fail: 'الملف ده مش بيتقري. جرّب PDF مكتوب مش متصوّر، أو جاوب بنفسك.',
    voice: 'نكلّمك', him: 'كطالب', herS: 'كطالبة', restore: 'معاك نسخة قديمة من الكارنيه؟', maybe: 'ممكن',
  },
  station: {
    hello: (call) => `على فين ${call}؟`, change: 'غيّر إجاباتك', seg: { kinds: 'عايز إيه', places: 'على فين', money: 'الأجرة', order: 'الترتيب', text: 'دوّر' }, any: { kinds: 'أي رحلة', places: 'أي مكان', money: 'أي أجرة' }, find: 'مدينة أو جامعة أو منظمة', two: (a, b) => `${a} + ${n(b)}`,
    wish: { full: 'منحة كاملة بس', some: 'يدفعوا جزء على الأقل', any: 'أي أجرة' }, level: { full: 'منحة كاملة', part: 'جزء عليهم', none: 'على حسابك', ask: 'الأجرة مش مكتوبة', home: 'من بيتك ببلاش' }, regionsT: 'مناطق', countriesT: 'بلاد',
    only: 'وريني', onlyAll: 'كل الحالات', sort: 'رتّب', sorts: { fit: 'الأقرب ليك', deadline: 'اللي بيقفل الأول', money: 'الأكتر تمويل' }, shown: (x, all) => (x === all ? `${count(x, 'رحلة', 'رحلتين', 'رحلات', 'رحلة')}` : `${n(x)} من ${n(all)} رحلة`), clear: 'شيل الاختيارات', off: (x) => `شيل ${x}`,
    heads: { on: ['اركب دلوقتي', 'الشروط تمام وورقك كامل.'], papers: ['ناقصهم ورق بس', 'الشروط تمام. جهّز الورقة وقدّم.'], ask: ['اسأل الأول', 'فيه شرط محتاج تأكيد، أو إجابة ناقصة في الكارنيه.'], later: ['بيفتحوا بعدين', 'جهّز ورقهم من دلوقتي.'], no: ['مش خطّك دلوقتي', 'مكتوب جنب كل واحدة السبب.'], gone: ['طلعت خلاص', 'غالبًا بتفتح تاني السنة الجاية.'], hidden: ['خبّيتهم', 'رجّع أي واحدة وقت ما تحب.'] },
    fresh: 'جديدة', since: (x) => `${count(x, 'رحلة جديدة', 'رحلتين جداد', 'رحلات جداد', 'رحلة جديدة')} من آخر مرة جيت`, save: 'احفظ', saved: 'محفوظة', compare: 'قارن', comparing: 'في المقارنة', hide: 'خبّي', unhide: 'رجّعها', undo: 'رجّعها', didHide: (c) => `خبّينا ${c}.`,
    none: (x, k) => `مفيش رحلات بالاختيارات دي. لو شلت "${x}" يظهر ${n(k)}.`, noneAll: 'مفيش رحلات بالاختيارات دي.', dropIt: (x) => `شيل ${x}`, dropNames: { kinds: 'نوع الرحلة', places: 'المكان', money: 'الأجرة', verdicts: 'الحالة', text: 'كلمة البحث' },
    bag: 'شنطة الورق', bagBest: (p, x) => `${p} هو اللي فاضل عشان تركب ${count(x, 'رحلة واحدة', 'رحلتين', 'رحلات', 'رحلة')}.`, bagFor: (x) => `مطلوب في ${count(x, 'رحلة واحدة', 'رحلتين', 'رحلات', 'رحلة')}`, bagOpen: 'افتح الشنطة', bagHint: 'علّم على اللي معاك.',
    soon: 'بيقفل قريب', bar: (x) => (x === 1 ? 'اختار واحدة كمان تقارنها بيها' : `${n(x)} جنب بعض`), barGo: 'قارنهم', barOff: 'شيل الكل', max: 'المقارنة لتلاتة بس. شيل واحدة الأول.', day: 'نهار', night: 'ليل', look: 'شكل الليل', road: 'صفحة إجاباتك',
  },
  check: {
    blocked: (d) => `معرفناش نفتح صفحتهم تاني نراجعها. المكتوب هنا من يوم ${d}، فاقراها بنفسك قبل ما تقدّم.`, unsure: 'فتح من أكتر من شهر، وصفحتهم مكنتش كاتبة بيقفل امتى.', checkOpen: 'اتأكد إنه لسه مفتوح',
    until: 'آخر ميعاد', where: 'المكان', fees: 'المصاريف', share: 'ابعتها لحد', copyLink: 'انسخ اللينك', shareText: (name, d) => `${name}${d ? `، آخر ميعاد ${d}` : ''}. شوف تنفعك ولا لأ:`, print: 'اطبع الورق المطلوب', note: 'ملاحظاتك', notePlace: 'مثال: الدكتور رد وهيبعت الجواب يوم الحد', noteKept: 'بتتحفظ لوحدها على جهازك.',
    shared: 'حد بعتلك الرحلة دي؟ جاوب على ٨ أسئلة وشوف تنفعك ولا لأ.', sharedGo: 'شوف تنفعني ولا لأ', last: (d) => `آخر يوم ${d}`, lastNote: 'صفحتهم مش كاتبة الساعة، فاعتبر اليوم اللي قبله هو الأخير.', answer: 'جاوب عليها', how: 'التقديم بيمشي إزاي', prints: 'قايمة الورق', pays: { them: 'عليهم', pay: 'من المرتب أو المنحة', part: 'جزء عليهم', you: 'عليك', ask: 'اسألهم', unknown: 'مش مكتوب', none: 'مش محتاج' }, stage: 'وصلت لفين؟',
  },
  trips: {
    road: 'طريق المواعيد', stages: { papers: 'بجهّز الورق', sent: 'قدّمت', interview: 'مقابلة', accepted: 'اتقبلت', rejected: 'ما كملتش' }, emptyCol: { papers: 'كله اتقدّم', sent: 'لسه مفيش', interview: 'لسه مفيش', accepted: 'مستنيين الخبر', rejected: '' },
    hooray: (c) => `مبروك! ${c} مستنياك.`, removed: (c) => `شلنا ${c} من تقديماتك.`, sorry: 'فاتت دي. فيه عربية تانية في الموقف.', bag: 'شنطة الورق', bagP: 'كل ورق رحلاتك المحفوظة في مكان واحد. علّم على اللي معاك.', bagGet: 'أجيبها إزاي؟', extras: 'مواعيدك', none: 'لسه ما حفظتش حاجة', noneP: 'احفظ أي رحلة من الموقف وهتلاقي هنا مواعيدها وورقها وإنت وصلت لفين.',
  },
  compare: { title: 'جنب بعض', kind: 'النوع', verdict: 'حالتك', missing: 'الورق الناقص', empty: 'اختار رحلتين أو تلاتة من الموقف واضغط "قارن".', off: 'شيلها', nothing: 'مفيش' },
  card: { finish: 'التخرج سنة', graduated: 'اتخرجت سنة', work: 'خبرة شغل', noWork: 'من غير خبرة', note: 'كل الترشيحات طالعة من الإجابات دي.', again: 'جاوب من الأول', cv: 'الـCV', copy: 'نسخة على موبايلك', look: 'الشكل والكلام', wipe: 'امسح كل حاجة', noNotes: 'النسخة كبيرة، فملاحظاتك وشوية علامات ما اتحفظوش فيها.', copyFail: 'النسخة ما اتعملتش. جرّب تاني.', wipeP: 'الكارنيه وتقديماتك وملاحظاتك محفوظين على الجهاز ده بس. لو مسحتهم مش بيرجعوا.' },
  arr: {
    nav: 'الجديد', title: 'لسه واصل', note: (x) => `لفّينا على ${n(x)} قايمة وجبنالك اللي نزل جديد.`, unchecked: 'الإعلانات دي ما راجعناهاش. افتح الإعلان الأصلي واقرا شروطه قبل ما تجهّز ورق.', old: (d) => `آخر لفّة كانت ${d}.`,
    forYou: 'ليك إنت', all: 'كله', any: 'أي نوع', find: 'كلمة أو شركة أو مدينة', kinds: { internship: 'تدريب', research: 'بحث علمي', scholarship: 'منحة أو زمالة', masters: 'ماجستير', volunteer: 'تطوّع' },
    why: { field: 'تخصصك', near: 'في بلدك', remote: 'من البيت', place: 'المكان اللي اخترته', world: 'الأمم المتحدة', yours: 'لجنسيتك', every: 'مش طالبين تخصص معين', closing: 'بيقفل قريب' },
    ago: (x) => (x === 0 ? 'النهارده' : x === 1 ? 'امبارح' : x === 2 ? 'من يومين' : x <= 10 ? `من ${n(x)} أيام` : x < 45 ? `من ${n(x)} يوم` : `من ${n(Math.round(x / 30))} شهور`), last: 'آخر يوم', open: 'افتح الإعلان',
    visa: 'شركة بره بلدك: اسألهم عن الفيزا وتصريح الشغل الأول.', only: 'لجنسيات معينة بس.', tongue: { de: 'الإعلان بالألماني.', fr: 'الإعلان بالفرنساوي.', es: 'الإعلان بالإسباني.', pt: 'الإعلان بالبرتغالي.', it: 'الإعلان بالإيطالي.', tr: 'الإعلان بالتركي.', zh: 'الإعلان بالصيني.' },
    more: (x) => `وريني ${n(x)} كمان`, shown: (x, all) => `${n(x)} من ${n(all)}`, none: 'مفيش حاجة جديدة على مقاسك النهارده. شوف "كله"، أو ارجع بكرة.', noneFound: 'مفيش إعلان بالكلام ده. جرّب كلمة تانية.', fail: 'القايمة مش بتفتح دلوقتي. جرّب كمان شوية، أو دوّر من تحت.',
    further: 'لسه ما لقيتش؟', furtherP: 'المواقع دي مابتسمحش لبرنامج يقرا منها، فجهّزنالك البحث: دوس وهيفتح على تخصصك. بيوصلهم كلمة البحث بس.', where: { linkedin: 'وظايف وتدريب', google: 'منح ٢٠٢٧', euraxess: 'أبحاث في أوروبا', unv: 'تطوّع مع الأمم المتحدة', solidarity: 'تطوّع مدفوع في أوروبا', wuzzuf: 'تدريب جوه مصر' },
    sources: 'بنجيبها منين؟', sourcesP: 'صفحات توظيف رسمية ومواقع منح، كلها بتسمح بالقراءة.', resting: 'ما ردّش النهارده', saved: 'إعلانات حفظتها', savedP: 'دي من "لسه واصل"، فراجع شروطها بنفسك.',
  },
  roast: { title: 'حفلة التبّاع', note: 'بيحفّل على الورق والمواعيد، مش عليك إنت.', heat: 'حامية قد إيه؟', heats: ['هزار', 'حامية', 'من غير رحمة'], go: 'ودّيني', again: 'حفّل عليّا تاني', picture: 'خدها صورة', send: 'ابعتها واتساب', private: 'النكت مكتوبة من عندنا، وبتتختار على جهازك. مابتتبعتش لحد إلا لو إنت بعتها.', invite: 'التبّاع حفّل عليّا. دورك:', card: 'خلّي التبّاع يحفّل عليك', cardP: 'هزار، وفي آخر كل نكتة حل.' },
  snow: 'التلج والزينة',
  ways: { map: 'خريطة السنين', mapP: 'كل سنة بتفتحلك إيه، وتجهّزلها إيه.', friend: 'روحوا سوا', friendP: 'رحلات تنفعك إنت وصاحبك.' },
  map: { title: 'خريطة السنين', p: 'الأبواب اللي بتفتح مع كل سنة، والورق اللي يستاهل يتجهّز بدري.', now: 'دلوقتي', after: 'بعد التخرج',
    open: (x) => `قدامك ${count(x, 'باب واحد', 'بابين', 'أبواب', 'باب')} من دلوقتي.`, opens: (x) => `${x === 1 ? 'بيفتح باب جديد' : x === 2 ? 'بيفتح بابين جداد' : `بيفتح ${count(x, '', '', 'أبواب جديدة', 'باب جديد')}`}.`,
    before: 'جهّز قبلها:', today: 'جهّز من دلوقتي:', asked: (x) => `(${count(x, 'باب واحد', 'بابين', 'أبواب', 'باب')})`, finish: 'الخريطة واقفة عند السنة دي.', finishGo: 'اكتب هتتخرج سنة كام', none: 'كمّل الكارنيه عشان نرسم الخريطة.', guess: 'ده على شروط السنة دي. البرامج بتتغيّر، وإحنا بنراجعها كل سنة.' },
  friend: { title: 'روحوا سوا', p: 'ابعت لينك لصاحبك، ونوريكم الرحلات اللي مابترجّعش حد فيكم.', how: 'لينك واحد يجمعكم', holds: 'اللينك فيه التخصص والسنة واللغات بس. مفيهوش اسم ولا معدل ولا ورق.', send: 'ابعت لصاحبك', broken: 'اللينك ده ناقص أو مش بتاعنا. اطلب من صاحبك يبعته تاني.',
    with: (who) => `معاك في العربية: ${who}.`, found: (x) => `${count(x, 'رحلة واحدة', 'رحلتين', 'رحلات', 'رحلة')} للاتنين`, foundP: 'اللي مانعرفهوش عن صاحبك سيبناه سؤال.', you: 'إنت', they: 'صاحبك: فيه شرط يتأكد منه.', none: 'مفيش رحلة للاتنين دلوقتي', noneP: 'تخصصاتكم بعيدة عن بعض. جرّبوا خط التطوّع، أغلبه لكل التخصصات.', msg: 'شوف نقدر نروح فين سوا:' },
  story: { make: 'خدها ستوري', to: 'رايح', check: 'لجنة الورق', have: 'معايا', missing: 'ناقص', short: 'ورقي ناقص', full: 'ورقي كامل', yours: 'وإنت ورقك إيه؟', more: (x) => `و${count(x, 'ورقة كمان', 'ورقتين كمان', 'ورقات كمان', 'ورقة كمان')}` },
  cafe: { title: 'قهوة الموقف', tab: 'القهوة', p: 'أسئلة وحكايات من طلبة على نفس الطريق. كل بوست بيتقري قبل ما ينزل.', wait: 'بنفتح باب القهوة.', broken: 'مش واصلين للقهوة دلوقتي. باقي الموقف شغّال عادي.',
    soon: 'القهوة هتفتح قريب', soonP: (n) => `مش هنفتح قهوة فاضية. أول ما ${num(n, 'ar')} كرسي يتحجزوا، الباب يتفتح للكل. الحجز مجاني ومش لازم لأي حاجة تانية في الموقع.`, of: (n) => `من ${num(n, 'ar')}`, seated: 'كرسيك محجوز', seatedP: 'أول ما القهوة تفتح هتلاقي مكانك هنا.',
    adult: 'سنّي ١٨ سنة أو أكتر', young: 'القهوة لـ ١٨ سنة وأكتر. باقي الموقف كله مفتوح ليك.', keeps: 'بيتحفظ اسمك وإيميلك عند جوجل للدخول بس، ومحدش بيشوفهم في القهوة. الكارنيه والورق والـCV مابيتبعتوش.', withs: { google: 'ادخل بجوجل', facebook: 'ادخل بفيسبوك', x: 'ادخل بـ X' }, web: 'الدخول من الموقع في المتصفح',
    join: 'عايز تشارك؟', joinP: 'القراية للكل. الكتابة محتاجة كرسي.', safe: 'محدش هنا يقدر يضمن قبول ولا فيزا. أي حد يطلب فلوس أو ينقل الكلام برّه، بلّغ عنه.',
    wall: 'على الترابيزة', thread: 'الردود', back: 'كل البوستات', empty: 'لسه مفيش بوستات.', noReply: 'لسه مفيش ردود.', replies: 'الردود', report: 'تبليغ', remove: 'امسح',
    write: 'اكتب بوست', reply: 'اكتب رد', nick: 'اسم يظهر للناس', about: 'عن إيه؟', text: 'الكلام', send: 'ابعت', first: 'بيتقري الأول، وبعدها ينزل. من غير لينكات ولا أرقام ولا إيميلات.', topics: { question: 'سؤال', story: 'حكاية قبول أو رفض', papers: 'ورق', together: 'مين رايح معايا؟' },
    states: { waiting: 'مستني يتقري', up: 'نزل', reported: 'عليه تبليغ', hidden: 'ما نزلش' }, mine: 'حسابك', out: 'تسجيل خروج', leave: 'مسح الحساب', leaveSure: 'هنمسح الحساب والكرسي وكل بوستاتك، ومش هينفع نرجّعهم. الكارنيه على جهازك مش هيتأثر.', leaveYes: 'امسح الحساب',
    desk: 'مكتب صاحب القهوة', deskEmpty: 'مفيش حاجة مستنية.', shut: 'افتح القهوة من المكتب الأول، وبعدها تقدر تكتب.', taken: 'الكراسي المحجوزة:', gone: 'البوست ده اتشال أو لسه بيتراجع.', ok: 'ينزل', no: 'ما ينزلش', open: 'افتح القهوة للكل', close: 'اقفل القهوة',
    troubles: { nick: 'الاسم من حرفين لـ ٢٠ حرف، من غير أرقام طويلة ولا لينكات.', short: 'الكلام قصير قوي.', long: 'الكلام أطول من ٥٠٠ حرف.', link: 'فيه لينك في الكلام. شيل اللينك وابعت تاني.', phone: 'فيه رقم تليفون في الكلام. شيل الرقم وابعت تاني.', email: 'فيه إيميل في الكلام. شيل الإيميل وابعت تاني.', handle: 'فيه اسم حساب في الكلام. شيل الاسم وابعت تاني.', blocked: 'المتصفح قفل شباك الدخول. اسمح بالشبابيك للموقع ده وجرّب تاني.', failed: 'ما نفعش المرة دي. جرّب كمان دقيقة.' } },
  opinion: { title: 'رأي التبّاع', lead: 'ابدأ بدول', weak: 'ده ضعيف', first: 'أول حاجة:', give: 'ارفع الـCV وخد رأي أدق', kept: 'بيتقري على جهازك. بنحفظ منه سطور قصيرة على الجهاز، وتقدر تمسحها من الكارنيه.', reading: 'بنقرا الـCV...', done: 'اتقرا. الرأي اتغيّر.', fail: 'ماقدرناش نقرا الملف ده. جرّب PDF أو Word.', found: 'اللي التبّاع خده من الـCV:', nothing: 'الـCV اتقرا، ومفيهوش عناوين واضحة نعرف ناخد منها.', forget: 'امسح اللي اتاخد من الـCV', forgot: 'اتمسح.', parts: { experience: 'خبرات', projects: 'مشاريع', volunteering: 'تطوّع ونشاط', research: 'بحث', awards: 'إنجازات', skills: 'أدوات', scores: 'امتحانات' } },
  checked: {
    title: 'اللي ما ركبش معانا', way: 'راجعنا برامج تانية وسيبناها. شوف ليه', note: (x, y) => `الموقف فيه ${count(x, 'برنامج واحد', 'برنامجين', 'برامج', 'برنامج')} قرينا صفحاتهم.${y ? ` ودول ${count(y, 'برنامج واحد', 'برنامجين', 'برامج', 'برنامج')} راجعناهم وسيبناهم، والسبب جنب كل واحد.` : ''}`, wait: 'بنجيب القايمة.',
    results: { 'not-egypt': 'مش لمصر', 'not-students': 'مش للطلبة', closed: 'قافل', 'no-answer': 'مش عارفين' }, more: 'القايمة دي بتتراجع. لو باب فيهم فتح، هيدخل الموقف.', back: 'ارجع الموقف',
  },
  line: {
    title: 'خط إيراسموس', p: 'ماجستير في بلدين أو أكتر في أوروبا. المنحة فيها المصاريف و١٤٠٠ يورو كل شهر، والتقديم نفسه ببلاش.', next: 'أقرب محطات بتقفل في تخصصك',
    near: (x, all) => `${count(x, 'ماجستير واحد قريب', 'ماجستيرين قريبين', 'ماجستيرات قريبة', 'ماجستير قريب')} من تخصصك، من أصل ${n(all)} على الخط.`, whole: (x) => `${n(x)} ماجستير على الخط. قول تخصصك نطلّعلك القريب منه.`, tell: 'اختار تخصصك', go: 'افتح الخط', also: (x) => `${count(x, 'ماجستير واحد', 'ماجستيرين', 'ماجستيرات', 'ماجستير')} على خط إيراسموس`,
    askPay: 'المنح: اسألهم', hour: 'اقرا الساعة على صفحتهم، ومتستناش لآخر يوم.', mine: 'قريبة من تخصصك', all: 'الخط كله', find: 'مجال أو اسم الماجستير', country: 'بيعدّي على', anyCountry: 'أي بلد', open: 'شوف ورقك', far: 'بعيد عن تخصصك', where: 'جامعات وشركا في', others: (x) => `و${n(x)} كمان`,
    shut: ['قفلوا السنة دي', 'بيفتحوا تاني غالبًا من أكتوبر.'], none: 'مفيش ماجستير بالاختيارات دي. جرّب كلمة تانية.', noneMine: 'مفيش حاجة زي دي قريبة من تخصصك.', inRest: (x) => `شوف ${n(x)} على باقي الخط`, ours: 'إحنا اللي ربطنا كل ماجستير بالتخصصات من اسمه ومجاله. شروط القبول على صفحته هي اللي بتحسم.', source: 'القايمة من دليل الاتحاد الأوروبي (EACEA) وبتتراجع كل أسبوع.', list: 'الدليل الرسمي',
  },
  picks: { title: 'ابدأ بدول', easy: ['الأسهل ليك', 'أقل حاجة ناقصة'], dream: ['الحلم', 'كل حاجة عليهم'], new: ['لسه واصل', 'نزل قريب'], more: (x) => `وريني ${n(x)} كمان` },
};
const EN = {
  kinds: { internship: 'Internship', research: 'Research', masters: "Master's", fellowship: 'Fellowship', phd: 'PhD', volunteer: 'Volunteering' },
  regions: { europe: 'Europe', arab: 'Gulf and Arab countries', asia: 'Asia', america: 'America' },
  world: 'Worldwide', fromHome: 'From home', manyEurope: 'Several European countries',
  ask: {
    sub: 'Tell us who you are first. Then we show you what you can really catch, and which papers are missing.',
    booth: 'Ticket window', of: (i, all) => `Question ${i} of ${all}`, next: 'Next', skip: 'Skip for now', back: 'Back', done: 'Open the station', need: 'Pick an answer to go on.',
    stops: { goal: 'What for', level: 'Stage', major: 'Major', home: 'Country', grade: 'Grade', languages: 'Languages', place: 'Where', money: 'Fare' },
    waiting: (x) => `${x} rides waiting for your answers`,
    left: (x) => (x === 0 ? 'No ride left with these choices' : `${x} ${x === 1 ? 'ride' : 'rides'} still on your route`), zero: 'Try another place or fare. Your answers are saved.',
    goal: { q: 'What are you after?', why: 'You can pick more than one.', all: 'Not sure yet, show me everything', notes: { internship: 'In a company or an organisation, and tech grants in Egypt', research: "A summer in a big university's lab", masters: "One or two years after your bachelor's", fellowship: 'A leadership programme or a youth summit', volunteer: 'A farm, a football cup, a heritage site, or from home' } },
    level: { q: 'Where are you now?', why: 'Every programme takes certain stages.', options: { bachelor: 'Still in college', graduate: 'Finished college', master: "Doing a master's", mastered: "Finished a master's", phd: 'Doing a PhD' }, year: 'Which year?', finish: 'When will you graduate?', graduated: 'When did you graduate?', pick: 'Pick the year', month: 'Which month?', monthShort: 'Month', anyMonth: 'Not sure', years: ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'] },
    major: { q: 'What do you study?', why: 'This decides more than anything else.', find: 'Type your major, for example pharmacy', none: 'Not here? Pick the closest one, or "Another major".', picked: 'You picked' },
    home: { q: 'Where are you from, and where do you study?', why: 'Some scholarships are for certain nationalities. If you live abroad, give us both.', nationality: 'Nationality', study: 'I study in', more: 'Another country', choose: 'Choose a country', same: 'The same country' },
    grade: { q: 'How are your grades?', why: 'If your scale differs from theirs, we say "roughly" and leave you the question.', scale: 'Scale', scales: { 4: 'Out of 4', 5: 'Out of 5', 100: 'Percent', word: 'In words' }, value: 'Your grade', words: { 85: 'Excellent', 75: 'Very good', 65: 'Good', 50: 'Pass' }, wordNote: (x) => `We count it as ${x}%, the lowest mark for that word.`, bad: 'This is above the scale you chose, or is not a number.' },
    languages: { q: 'What do you speak?', why: 'Pick the ones you could study or work in.' },
    place: { q: 'Where would you like to go?', why: 'Programmes with offices worldwide stay in the list.', any: 'Anywhere, just get me on a plane' },
    money: { q: 'Who pays the fare?', why: 'If their page does not say who pays, we tell you so and never call it funded.', options: { full: ['Fully paid only', 'They cover fees, housing and living costs'], some: ['They pay at least part', 'I can cover the rest'], any: ['It does not matter', 'Show me everything and I will decide'] } },
    cv: 'Have a CV? Upload it and we fill in most answers', cvNote: 'It is read on your device and never reaches us.', reading: 'Reading...', read: (x) => (x ? `Found ${x} ${x === 1 ? 'answer' : 'answers'} in your CV. Check them from the stops above.` : 'We could not read anything for certain. Please answer yourself.'), fail: 'This file cannot be read. Try a typed PDF, not a scan, or answer yourself.',
    voice: '', him: '', herS: '', restore: 'Have a saved copy of your card?', maybe: 'Maybe',
  },
  station: {
    hello: (call) => `Where to, ${call}?`, change: 'Change my answers', seg: { kinds: 'What for', places: 'Where', money: 'Fare', order: 'Order', text: 'Search' }, any: { kinds: 'Any ride', places: 'Anywhere', money: 'Any fare' }, find: 'City, university or organisation', two: (a, b) => `${a} + ${b}`,
    wish: { full: 'Fully paid only', some: 'They pay at least part', any: 'Any fare' }, level: { full: 'Fully paid', part: 'They pay part', none: 'You pay', ask: 'Fare not written', home: 'Free, from home' }, regionsT: 'Regions', countriesT: 'Countries',
    only: 'Show', onlyAll: 'Every status', sort: 'Sort', sorts: { fit: 'Best fit', deadline: 'Closing first', money: 'Most funded' }, shown: (x, all) => (x === all ? `${x} ${x === 1 ? 'ride' : 'rides'}` : `${x} of ${all} rides`), clear: 'Clear choices', off: (x) => `Remove ${x}`,
    heads: { on: ['Get on now', 'You meet the rules and your papers are complete.'], papers: ['Only papers missing', 'You meet the rules. Get the paper and apply.'], ask: ['Ask first', 'One rule needs checking, or your card has a gap.'], later: ['Opening later', 'Get their papers ready now.'], no: ['Not your route right now', 'The reason is next to each one.'], gone: ['Already left', 'Most open again next year.'], hidden: ['You hid these', 'Bring any of them back when you like.'] },
    fresh: 'New', since: (x) => `${x} new since your last visit`, save: 'Save', saved: 'Saved', compare: 'Compare', comparing: 'Comparing', hide: 'Hide', unhide: 'Bring back', undo: 'Undo', didHide: (c) => `${c} is hidden.`,
    none: (x, k) => `No rides with these choices. Without "${x}" there are ${k}.`, noneAll: 'No rides with these choices.', dropIt: (x) => `Drop ${x.toLowerCase()}`, dropNames: { kinds: 'What for', places: 'Where', money: 'Fare', verdicts: 'Status', text: 'Search words' },
    bag: 'Paper bag', bagBest: (p, x) => `${p} is all that stands between you and ${x} ${x === 1 ? 'ride' : 'rides'}.`, bagFor: (x) => `Needed for ${x} ${x === 1 ? 'ride' : 'rides'}`, bagOpen: 'Open the bag', bagHint: 'Tick what you have.',
    soon: 'Closing soon', bar: (x) => (x === 1 ? 'Pick one more to compare it with' : `${x} side by side`), barGo: 'Compare them', barOff: 'Clear', max: 'You can compare three. Remove one first.', day: 'Day', night: 'Night', look: 'Night look', road: 'Your answers',
  },
  check: {
    blocked: (d) => `We could not open their page to check it again. What is here is from ${d}, so read it yourself before you apply.`, unsure: 'It opened over a month ago, and their page did not say when it closes.', checkOpen: 'Check it is still open',
    until: 'Last day', where: 'Place', fees: 'Tuition fees', share: 'Send it to a friend', copyLink: 'Copy the link', shareText: (name, d) => `${name}${d ? `, last day ${d}` : ''}. See if it fits you:`, print: 'Print the paper list', note: 'Your notes', notePlace: 'For example: the professor replied, letter coming Sunday', noteKept: 'Saved on your device as you type.',
    shared: 'Did someone send you this ride? Answer 8 questions and see if it fits you.', sharedGo: 'See if it fits me', last: (d) => `Last day ${d}`, lastNote: 'Their page gives no hour, so treat the day before as your last.', answer: 'Answer it', how: 'How applying works', prints: 'Paper list', pays: { them: 'They pay', pay: 'From the salary or grant', part: 'They pay part', you: 'You pay', ask: 'Ask them', unknown: 'Not written', none: 'Not needed' }, stage: 'How far are you?',
  },
  trips: {
    road: 'Road of deadlines', stages: { papers: 'Getting papers', sent: 'Applied', interview: 'Interview', accepted: 'Accepted', rejected: 'Did not work out' }, emptyCol: { papers: 'All sent', sent: 'None yet', interview: 'None yet', accepted: 'Waiting for news', rejected: '' },
    hooray: (c) => `Congratulations! ${c} is waiting for you.`, removed: (c) => `${c} is out of your applications.`, sorry: 'That one is gone. Another bus leaves from the station.', bag: 'Paper bag', bagP: 'All the papers for your saved rides in one place. Tick what you have.', bagGet: 'How do I get it?', extras: 'Your dates', none: 'Nothing saved yet', noneP: 'Save any ride from the station. Its dates, papers and how far you got will show here.',
  },
  compare: { title: 'Side by side', kind: 'Type', verdict: 'Your status', missing: 'Papers missing', empty: 'Pick two or three rides at the station and press "Compare".', off: 'Remove', nothing: 'None' },
  card: { finish: 'Graduating in', graduated: 'Graduated in', work: 'Work experience', noWork: 'None', note: 'Every suggestion comes from these answers.', again: 'Answer again', cv: 'Your CV', copy: 'A copy on your phone', look: 'Look and language', wipe: 'Delete everything', noNotes: 'The copy was full, so your written notes and some ticks are not in it.', copyFail: 'The copy was not made. Try again.', wipeP: 'Your card, applications and notes are kept on this device only. Once deleted they cannot come back.' },
  arr: {
    nav: 'New', title: 'Just arrived', note: (x) => `We went round ${x} lists and brought back what is new.`, unchecked: 'We have not checked these ads. Open the original and read its rules before you prepare any papers.', old: (d) => `The last round was on ${d}.`,
    forYou: 'For you', all: 'Everything', any: 'Any kind', find: 'A word, a company or a city', kinds: { internship: 'Internship', research: 'Research', scholarship: 'Scholarship or fellowship', masters: "Master's", volunteer: 'Volunteering' },
    why: { field: 'Your field', near: 'In your country', remote: 'From home', place: 'Where you chose', world: 'United Nations', yours: 'For your nationality', every: 'No major named', closing: 'Closing soon' },
    ago: (x) => (x === 0 ? 'Today' : x === 1 ? 'Yesterday' : x < 45 ? `${x} days ago` : `${Math.round(x / 30)} months ago`), last: 'Last day', open: 'Open the ad',
    visa: 'A company outside your country: ask about the visa and work permit first.', only: 'For certain nationalities only.', tongue: { de: 'The ad is in German.', fr: 'The ad is in French.', es: 'The ad is in Spanish.', pt: 'The ad is in Portuguese.', it: 'The ad is in Italian.', tr: 'The ad is in Turkish.', zh: 'The ad is in Chinese.' },
    more: (x) => `Show ${x} more`, shown: (x, all) => `${x} of ${all}`, none: 'Nothing new in your size today. Look at "Everything", or come back tomorrow.', noneFound: 'No ad with these words. Try another one.', fail: 'The list does not open right now. Try again in a while, or search below.',
    further: 'Still looking?', furtherP: 'These sites do not let a program read them, so we prepared the search: press and it opens on your subject. They receive only the search words.', where: { linkedin: 'Jobs and internships', google: 'Scholarships for 2027', euraxess: 'Research and PhDs in Europe', unv: 'Volunteer with the UN', solidarity: 'Paid-for volunteering in Europe', wuzzuf: 'Internships inside Egypt' },
    sources: 'Where do we get them?', sourcesP: 'Official hiring pages and scholarship sites, all of which allow reading.', resting: 'no answer today', saved: 'Ads you saved', savedP: 'These came from "Just arrived", so check their rules yourself.',
  },
  roast: { title: "The conductor's roast", note: 'He goes after your papers and your deadlines, not after you.', heat: 'How hot?', heats: ['Friendly', 'Hot', 'No mercy'], go: 'Take me there', again: 'Roast me again', picture: 'Save as a picture', send: 'Send on WhatsApp', private: 'We wrote the jokes and your device picks them. They go nowhere unless you send them.', invite: 'The conductor roasted me. Your turn:', card: 'Let the conductor roast you', cardP: 'Jokes, and every one ends with a fix.' },
  snow: 'Snow and lights',
  ways: { map: 'The years ahead', mapP: 'What each year opens, and what to prepare.', friend: 'Go together', friendP: 'Rides that suit you and a friend.' },
  map: { title: 'The years ahead', p: 'The doors each year opens, and the papers worth preparing early.', now: 'Now', after: 'After graduation',
    open: (x) => `${x} ${x === 1 ? 'door is' : 'doors are'} open to you now.`, opens: (x) => `${x} new ${x === 1 ? 'door opens' : 'doors open'}.`,
    before: 'Have ready before then:', today: 'Prepare now:', asked: (x) => `(${x} ${x === 1 ? 'door' : 'doors'})`, finish: 'The map stops at this year.', finishGo: 'Tell us when you graduate', none: 'Finish your card and we will draw the map.', guess: "This is by this year's rules. Programmes change, and we read them again every year." },
  friend: { title: 'Go together', p: 'Send a friend a link, and we show the rides that turn neither of you away.', how: 'One link for the two of you', holds: 'The link holds the major, the year and the languages. No name, no grade, no papers.', send: 'Send to a friend', broken: 'This link is incomplete or not ours. Ask your friend to send it again.',
    with: (who) => `On the bus with you: ${who}.`, found: (x) => `${x} ${x === 1 ? 'ride' : 'rides'} for both`, foundP: 'What we do not know about your friend stays a question.', you: 'You', they: 'Your friend: one rule to check.', none: 'No ride for both right now', noneP: 'Your majors are far apart. Try the volunteering line, most of it takes every major.', msg: 'See where we could go together:' },
  story: { make: 'Make it a story', to: 'Headed to', check: 'Papers check', have: 'Got it', missing: 'Missing', short: 'PAPERS MISSING', full: 'PAPERS COMPLETE', yours: 'And your papers?', more: (x) => `and ${x} more` },
  cafe: { title: 'The station café', tab: 'Café', p: 'Questions and stories from students on the same road. Every post is read before it goes up.', wait: 'Opening the café door.', broken: 'We cannot reach the café right now. The rest of the station works as usual.',
    soon: 'The café opens soon', soonP: (n) => `We will not open an empty café. Once ${n} seats are taken, the door opens for everyone. A seat is free, and nothing else on the site needs one.`, of: (n) => `of ${n}`, seated: 'Your seat is taken', seatedP: 'When the café opens, your place is here.',
    adult: 'I am 18 or older', young: 'The café is for 18 and over. The rest of the station is all yours.', keeps: 'Google keeps your name and email for signing in only, and nobody in the café sees them. Your card, papers and CV are never sent.', withs: { google: 'Sign in with Google', facebook: 'Sign in with Facebook', x: 'Sign in with X' }, web: 'Sign in on the website',
    join: 'Want to join in?', joinP: 'Reading is for everyone. Writing takes a seat.', safe: 'Nobody here can promise you an offer or a visa. If someone asks for money or wants to move the chat elsewhere, report it.',
    wall: 'On the table', thread: 'Replies', back: 'All posts', empty: 'No posts yet.', noReply: 'No replies yet.', replies: 'Replies', report: 'Report', remove: 'Delete',
    write: 'Write a post', reply: 'Write a reply', nick: 'A name people will see', about: 'What about?', text: 'Your post', send: 'Send', first: 'It is read first, then it goes up. No links, phone numbers or emails.', topics: { question: 'A question', story: 'A yes or a no', papers: 'Papers', together: 'Who is coming with me?' },
    states: { waiting: 'Waiting to be read', up: 'It is up', reported: 'Reported', hidden: 'Not put up' }, mine: 'Your account', out: 'Sign out', leave: 'Delete my account', leaveSure: 'We will delete the account, the seat and all your posts, and we cannot bring them back. The card on your device stays as it is.', leaveYes: 'Delete my account',
    desk: 'The owner\'s desk', deskEmpty: 'Nothing is waiting.', shut: 'Open the café from the desk first, then you can write.', taken: 'Seats taken:', gone: 'This post was taken down or is being checked.', ok: 'Put it up', no: 'Keep it out', open: 'Open the café to everyone', close: 'Close the café',
    troubles: { nick: 'A name is 2 to 20 letters, with no long numbers or links.', short: 'That is too short.', long: 'That is over 500 letters.', link: 'There is a link in it. Take it out and send again.', phone: 'There is a phone number in it. Take it out and send again.', email: 'There is an email in it. Take it out and send again.', handle: 'There is an account name in it. Take it out and send again.', blocked: 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.', failed: 'That did not work. Try again in a minute.' } },
  opinion: { title: "The conductor's opinion", lead: 'Lead with these', weak: 'This is weak', first: 'First thing:', give: 'Add your CV for a closer opinion', kept: 'It is read on your device. A few short lines stay on the device, and you can delete them from your card.', reading: 'Reading your CV...', done: 'Read. The opinion has changed.', fail: 'We could not read that file. Try a PDF or a Word file.', found: 'What the conductor took from your CV:', nothing: 'We read your CV and found no clear headings to take anything from.', forget: 'Delete what was taken from my CV', forgot: 'Deleted.', parts: { experience: 'Experience', projects: 'Projects', volunteering: 'Volunteering and activities', research: 'Research', awards: 'Awards', skills: 'Tools', scores: 'Tests' } },
  checked: {
    title: 'What we left out', way: 'We checked other programmes and left them out. See why', note: (x, y) => `The station has ${x} programmes whose pages we read.${y ? ` These ${y} we checked and left out, each with its reason.` : ''}`, wait: 'Getting the list.',
    results: { 'not-egypt': 'Not for Egypt', 'not-students': 'Not for students', closed: 'Closed', 'no-answer': 'Not known' }, more: 'We come back to this list. If one of them opens, it joins the station.', back: 'Back to the station',
  },
  line: {
    title: 'The Erasmus line', p: "A master's in two European countries or more. The scholarship covers fees and €1,400 a month, and applying is free.", next: 'Next to close in your field',
    near: (x, all) => `${x} master's close to your major, out of ${all} on the line.`, whole: (x) => `${x} master's on the line. Tell us your major and we will bring yours to the front.`, tell: 'Choose your major', go: 'Open the line', also: (x) => `${x} master's on the Erasmus line`,
    askPay: 'Scholarships: ask them', hour: 'Read the hour on their page, and do not leave it to the last day.', mine: 'Close to your major', all: 'The whole line', find: "Field or name of a master's", country: 'Passes through', anyCountry: 'Any country', open: 'Check your papers', far: 'Far from your major', where: 'Universities and partners in', others: (x) => `and ${x} more`,
    shut: ['Closed for this year', 'Most open again from October.'], none: "No master's with these choices. Try another word.", noneMine: 'Nothing like that close to your major.', inRest: (x) => `See ${x} on the rest of the line`, ours: "We matched each master's to majors ourselves, from its name and field. The entry rules on its own page decide.", source: 'The list comes from the European Union (EACEA) and is checked every week.', list: 'The official catalogue',
  },
  picks: { title: 'Start with these', easy: ['Easiest for you', 'The least left to do'], dream: ['The dream', 'They pay for everything'], new: ['Just arrived', 'Posted recently'], more: (x) => `Show ${x} more` },
};
const HERS = deep(AR, toHer);
export const talk = (lang, her) => (lang === 'en' ? EN : her ? HERS : AR);
export const TALK = { AR, EN };
export { manyDays };
