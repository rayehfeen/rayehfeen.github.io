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
  medicine: ['يا دكتور', 'يا دكتورة', 'doc'], engineering: ['يا بشمهندس', 'يا بشمهندسة', 'chief'], computing: ['يا هندسة', 'يا هندسة', 'chief'], science: ['يا عالِم', 'يا عالِمة', 'professor'],
  law: ['يا متر', 'يا أستاذة', 'counsellor'], arts: ['يا أستاذ', 'يا أستاذة', 'boss'], design: ['يا فنان', 'يا فنانة', 'maestro'],
};
export function callName(major, lang, her) {
  const g = MAJOR_GROUPS.findIndex(([, , list]) => list.some(([id]) => id === major));
  const key = major === 'law' ? 'law' : major === 'arts-design' ? 'design' : major === 'architecture' ? 'engineering' : ['medicine', 'science', 'engineering', 'computing', 'engineering', 'arts', 'arts', 'arts'][g] ?? 'arts';
  return CALL[key][lang === 'en' ? 2 : her ? 1 : 0];
}

const AR = {
  kinds: { internship: 'تدريب', research: 'بحث علمي', masters: 'ماجستير', fellowship: 'زمالة', phd: 'دكتوراه', volunteer: 'تطوّع' },
  regions: { europe: 'أوروبا', arab: 'الخليج والدول العربية', asia: 'آسيا', america: 'أمريكا' },
  opening: 'الموقف بيفتح…', offline: 'النت فصل. الموقف شغال من على جهازك.', online: 'النت رجع.', unsay: 'امسح الكلام', been: 'اتشافت', nextRide: 'الرحلة اللي بعدها',
  world: 'حول العالم', fromHome: 'من بيتك', manyEurope: 'كذا دولة أوروبية',
  ask: {
    sub: 'قول لنا إنت مين الأول. بعدها نوريك تركب إيه، وورقك ناقص إيه.',
    booth: 'شباك التذاكر', of: (i, all) => `سؤال ${n(i)} من ${n(all)}`, next: 'كمّل', skip: 'عدّيه دلوقتي', back: 'رجوع', done: 'افتح الموقف', need: 'اختار إجابة عشان نكمّل.',
    stops: { goal: 'رايح ليه', level: 'مرحلتك', major: 'تخصصك', home: 'بلدك', grade: 'درجاتك', languages: 'لغاتك', place: 'على فين', money: 'الأجرة' },
    waiting: (x) => `${count(x, 'رحلة', 'رحلتين', 'رحلات', 'رحلة')} مستنيين إجاباتك`,
    left: (x) => (x === 0 ? 'مفيش رحلة على خطّك بالاختيارات دي' : `${count(x, 'رحلة واحدة لسه', 'رحلتين لسه', 'رحلات لسه', 'رحلة لسه')} على خطّك`), zero: 'جرّب مكان تاني أو أجرة تانية. إجاباتك محفوظة.',
    goal: { q: 'عايز إيه؟', why: 'تقدر تختار أكتر من حاجة.', all: 'لسه مش متأكد، وريني كله', notes: { internship: 'في شركة أو منظمة، ومنح تكنولوجيا في مصر', research: 'صيف في معمل جامعة كبيرة', masters: 'سنة أو سنتين بعد البكالوريوس', fellowship: 'برنامج قيادة أو قمة شباب', volunteer: 'مزرعة، بطولة كورة، آثار، أو من بيتك' } },
    level: { q: 'إنت فين دلوقتي؟', why: 'كل برنامج بيقبل مرحلة معينة.', options: { bachelor: 'لسه في الكلية', graduate: 'خلصت الكلية', master: 'في الماجستير', mastered: 'خلصت ماجستير', phd: 'في الدكتوراه' }, year: 'سنة كام؟', finish: 'التخرج سنة كام؟', graduated: 'اتخرجت سنة كام؟', pick: 'اختار السنة', month: 'في شهر إيه؟', monthShort: 'الشهر', anyMonth: 'مش فاكر', noPrep: 'كليتي مفيهاش سنة إعدادي', withIntern: 'احسب الامتياز معاها.' },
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
    ago: (x) => (x === 0 ? 'النهارده' : x === 1 ? 'امبارح' : x === 2 ? 'من يومين' : x <= 10 ? `من ${n(x)} أيام` : x < 45 ? `من ${n(x)} يوم` : `من ${count(Math.round(x / 30), 'شهر', 'شهرين', 'شهور', 'شهر')}`), last: 'آخر يوم', open: 'افتح الإعلان',
    visa: 'شركة بره بلدك: اسألهم عن الفيزا وتصريح الشغل الأول.', only: 'لجنسيات معينة بس.', tongue: { de: 'الإعلان بالألماني.', fr: 'الإعلان بالفرنساوي.', es: 'الإعلان بالإسباني.', pt: 'الإعلان بالبرتغالي.', it: 'الإعلان بالإيطالي.', tr: 'الإعلان بالتركي.', zh: 'الإعلان بالصيني.' },
    more: (x) => `وريني ${n(x)} كمان`, shown: (x, all) => `${n(x)} من ${n(all)}`, none: 'مفيش حاجة جديدة على مقاسك النهارده. شوف "كله"، أو ارجع بكرة.', noneFound: 'مفيش إعلان بالكلام ده. جرّب كلمة تانية.', fail: 'القايمة مش بتفتح دلوقتي. جرّب كمان شوية، أو دوّر من تحت.',
    further: 'لسه ما لقيتش؟', furtherP: 'المواقع دي مابتسمحش لبرنامج يقرا منها، فجهّزنالك البحث: دوس وهيفتح على تخصصك. بيوصلهم كلمة البحث بس.', where: { linkedin: 'وظايف وتدريب', google: 'منح ٢٠٢٧', euraxess: 'أبحاث في أوروبا', unv: 'تطوّع مع الأمم المتحدة', solidarity: 'تطوّع مدفوع في أوروبا', wuzzuf: 'تدريب جوه مصر' },
    sources: 'بنجيبها منين؟', sourcesP: 'صفحات توظيف رسمية ومواقع منح، كلها بتسمح بالقراءة.', resting: 'ما ردّش النهارده', saved: 'إعلانات حفظتها', savedP: 'دي من "لسه واصل"، فراجع شروطها بنفسك.',
  },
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
    shut: ['قفلوا السنة دي', 'بيفتحوا تاني غالبًا من أكتوبر.'], none: 'مفيش ماجستير بالاختيارات دي. جرّب كلمة تانية.', noneMine: 'مفيش حاجة زي دي قريبة من تخصصك.', early: (x) => `${count(x, 'فيه ماجستير واحد', 'فيه ماجستيرين', 'فيه ماجستيرات', 'ماجستير')} من تخصصك على الخط، بس الكلية لازم تكون خلصت قبل ما الدراسة تبدأ.`, inRest: (x) => `شوف ${n(x)} على باقي الخط`, ours: 'إحنا اللي ربطنا كل ماجستير بالتخصصات من اسمه ومجاله. شروط القبول على صفحته هي اللي بتحسم.', source: 'القايمة من دليل الاتحاد الأوروبي (EACEA) وبتتراجع كل أسبوع.', list: 'الدليل الرسمي',
  },
  picks: { title: 'ابدأ بدول', easy: ['الأسهل ليك', 'أقل حاجة ناقصة'], dream: ['الحلم', 'كل حاجة عليهم'], new: ['لسه واصل', 'نزل قريب'], more: (x) => `وريني ${n(x)} كمان` },
};
const EN = {
  kinds: { internship: 'Internship', research: 'Research', masters: "Master's", fellowship: 'Fellowship', phd: 'PhD', volunteer: 'Volunteering' },
  regions: { europe: 'Europe', arab: 'Gulf and Arab countries', asia: 'Asia', america: 'The Americas' },
  opening: 'Opening the station…', offline: "You're offline. Everything saved on your device still works.", online: "You're back online.", unsay: 'Clear search', been: 'Seen', nextRide: 'Next ride',
  world: 'Worldwide', fromHome: 'From home', manyEurope: 'Several European countries',
  ask: {
    sub: "Tell us a little about yourself. We'll find opportunities you can actually apply for and show you what's missing.",
    booth: 'Ticket window', of: (i, all) => `Question ${i} of ${all}`, next: 'Next', skip: 'Skip for now', back: 'Back', done: 'Show me my rides', need: 'Pick an answer to keep going.',
    stops: { goal: 'Goal', level: 'Stage', major: 'Major', home: 'Country', grade: 'Grades', languages: 'Languages', place: 'Where', money: 'Funding' },
    waiting: (x) => `${x} rides waiting at the station`,
    left: (x) => (x === 0 ? 'No rides match these answers' : `${x} ${x === 1 ? 'ride' : 'rides'} still on your route`), zero: 'Try a different place or funding. Your answers are saved.',
    goal: { q: 'What are you looking for?', why: 'Pick as many as you like.', all: 'Not sure yet, show me everything', notes: { internship: 'Companies, organisations and tech programmes in Egypt', research: 'A summer in a top university lab', masters: "One or two years after your bachelor's", fellowship: 'Leadership programmes and youth summits', volunteer: 'Farms, football, heritage sites, or from home' } },
    level: { q: 'Where are you in your studies?', why: 'Every programme has its own cut-off.', options: { bachelor: 'Still at uni', graduate: 'Graduated', master: "Doing a master's", mastered: "Finished a master's", phd: 'Doing a PhD' }, year: 'What year are you in?', finish: 'When do you graduate?', graduated: 'When did you graduate?', pick: 'Pick a year', month: 'Which month?', monthShort: 'Month', anyMonth: "Can't remember", noPrep: 'My faculty has no prep year', withIntern: 'Include your internship year.' },
    major: { q: 'What are you studying?', why: 'This matters more than any other answer.', find: 'Search majors, like pharmacy', none: 'Can\'t find yours? Pick the closest one, or "Another major".', picked: 'You picked' },
    home: { q: 'Where are you from, and where do you study?', why: 'Some scholarships are only open to certain nationalities. If you live abroad, tell us both.', nationality: 'Nationality', study: 'I study in', more: 'Another country', choose: 'Choose a country', same: 'Same country' },
    grade: { q: 'How are your grades?', why: "If they use a different scale, we'll give you a rough match and tell you to check.", scale: 'Grading scale', scales: { 4: 'Out of 4', 5: 'Out of 5', 100: 'Percentage', word: 'In words' }, value: 'Your grade', words: { 85: 'Excellent', 75: 'Very good', 65: 'Good', 50: 'Pass' }, wordNote: (x) => `We'll count that as ${x}%, the lowest mark for that grade.`, bad: "That's either not a number or higher than your scale allows." },
    languages: { q: 'What languages do you speak?', why: "Pick any you'd be comfortable studying or working in." },
    place: { q: 'Where do you want to go?', why: "Programmes with offices around the world will still show up.", any: 'Anywhere, just get me on a plane' },
    money: { q: "Who's paying?", why: "If their page doesn't say, we'll tell you. We never guess that something is funded.", options: { full: ['Fully funded only', 'Tuition, housing and living costs covered'], some: ['At least partly funded', 'I can cover the rest'], any: ["I don't mind", "Show me everything and I'll decide"] } },
    cv: "Got a CV? Upload it and we'll fill most of this in", cvNote: 'We read it on your device. It never gets sent to us.', reading: 'Reading your CV…', read: (x) => (x ? `We found ${x} ${x === 1 ? 'answer' : 'answers'} in your CV. Tap the stops above to check them.` : "We couldn't find anything we were sure about, so you'll have to answer these yourself."), fail: "We couldn't read that file. Try a PDF with real text instead of a scan, or answer the questions yourself.",
    voice: '', him: '', herS: '', restore: 'Already have a saved copy of your profile?', maybe: 'Maybe',
  },
  station: {
    hello: (call) => `Where\u00a0to, ${call}?`, change: 'Change my answers', seg: { kinds: 'Type', places: 'Where', money: 'Funding', order: 'Sort by', text: 'Search' }, any: { kinds: 'Anything', places: 'Anywhere', money: 'Any' }, find: 'City, university or organisation', two: (a, b) => `${a} + ${b}`,
    wish: { full: 'Fully funded only', some: 'At least partly funded', any: 'Any funding' }, level: { full: 'Fully funded', part: 'Partly funded', none: 'You pay', ask: 'Funding not stated', home: 'Free, from home' }, regionsT: 'Regions', countriesT: 'Countries',
    only: 'Show', onlyAll: 'Everything', sort: 'Sort', sorts: { fit: 'Best match', deadline: 'Closing soon', money: 'Most funding' }, shown: (x, all) => (x === all ? `${x} ${x === 1 ? 'ride' : 'rides'}` : `${x} of ${all} rides`), clear: 'Clear filters', off: (x) => `Remove ${x}`,
    heads: { on: ['Hop on now', "You're eligible and your documents are ready."], papers: ['Almost there', "You're eligible. You just need a document or two."], ask: ['Ask first', "There's something to double-check, or a gap in your profile."], later: ['Opening later', 'Get your documents ready now.'], no: ['Not your route right now', "We'll tell you why for each one."], gone: ['You just missed these', 'Most come around again next year.'], hidden: ['Hidden', 'Changed your mind? Bring them back any time.'] },
    fresh: 'New', since: (x) => `${x} new since your last visit`, save: 'Save', saved: 'Saved', compare: 'Compare', comparing: 'Comparing', hide: 'Hide', unhide: 'Unhide', undo: 'Undo', didHide: (c) => `${c} is hidden.`,
    none: (x, k) => `Nothing matches all of that. Remove "${x}" and you'll see ${k}.`, noneAll: 'Nothing matches those filters.', dropIt: (x) => `Remove ${x.toLowerCase()}`, dropNames: { kinds: 'Type', places: 'Where', money: 'Funding', verdicts: 'Status', text: 'Search' },
    bag: 'Your documents', bagBest: (p, x) => `${p}: the one thing between you and ${x} ${x === 1 ? 'ride' : 'rides'}.`, bagFor: (x) => `Needed for ${x} ${x === 1 ? 'ride' : 'rides'}`, bagOpen: 'See the full list', bagHint: "Tick off what you've got.",
    soon: 'Closing soon', bar: (x) => (x === 1 ? 'Pick one more to compare' : `${x} side by side`), barGo: 'Compare', barOff: 'Clear', max: 'You can compare up to three. Remove one first.', day: 'Day', night: 'Night', look: 'Dark mode', road: 'Your answers',
  },
  check: {
    blocked: (d) => `We couldn't open their page to check it again. This is what it said on ${d}, so have a look yourself before you apply.`, unsure: "This opened over a month ago, and their page didn't say when it closes.", checkOpen: "Check if it's still open",
    until: 'Deadline', where: 'Where', fees: 'Tuition', share: 'Send to a friend', copyLink: 'Copy link', shareText: (name, d) => `${name}${d ? `, closes ${d}` : ''}. See if you can apply:`, print: 'Print the checklist', note: 'Your notes', notePlace: 'Like: professor said yes, letter coming Sunday', noteKept: 'Saves on your device as you type.',
    shared: 'Did someone send you this? Answer 8 quick questions to see if you can apply.', sharedGo: 'See if I can apply', last: (d) => `Closes ${d}`, lastNote: "Their page doesn't give a time, so aim for the day before.", answer: 'Add it', how: 'How to apply', prints: 'Checklist', pays: { them: 'They pay', pay: 'From the salary or grant', part: 'They cover part', you: 'You pay', ask: 'Ask them', unknown: 'Not stated', none: 'Not needed' }, stage: 'How far along are you?',
  },
  trips: {
    road: 'Deadlines ahead', stages: { papers: 'Getting ready', sent: 'Applied', interview: 'Interview', accepted: 'Accepted', rejected: "Didn't work out" }, emptyCol: { papers: 'All sent', sent: 'Nothing yet', interview: 'Nothing yet', accepted: 'Fingers crossed', rejected: '' },
    hooray: (c) => `You got in! Next stop: ${c}.`, removed: (c) => `${c} was removed from your applications.`, sorry: "Their loss. There's another bus at the station.", bag: 'Your documents', bagP: "Everything you need for the rides you saved, in one list. Tick off what you've got.", bagGet: 'How do I get this?', extras: 'Your dates', none: 'Nothing saved yet', noneP: "Save a ride at the station and you'll see its deadline, documents and your progress here.",
  },
  compare: { title: 'Side by side', kind: 'Type', verdict: 'Your status', missing: "What's missing", empty: 'Pick two or three rides at the station and tap "Compare".', off: 'Remove', nothing: 'Nothing' },
  card: { finish: 'Graduating in', graduated: 'Graduated in', work: 'Work experience', noWork: 'None', note: 'Everything we suggest is based on these answers.', again: 'Start over', cv: 'Your CV', copy: 'Back up your profile', look: 'Look and language', wipe: 'Delete everything', noNotes: "There wasn't enough room, so your notes and some ticks were left out of the copy.", copyFail: "We couldn't make the copy. Try again.", wipeP: "Your profile, applications and notes only exist on this device. Once you delete them, they're gone for good." },
  arr: {
    nav: 'New', title: 'Just arrived', note: (x) => `We checked ${x} sources and brought back what's new.`, unchecked: "We haven't checked these ourselves. Open the original and read the requirements before you start on any documents.", old: (d) => `Last updated on ${d}.`,
    forYou: 'For you', all: 'Everything', any: 'All types', find: 'Keyword, company or city', kinds: { internship: 'Internship', research: 'Research', scholarship: 'Scholarship or fellowship', masters: "Master's", volunteer: 'Volunteering' },
    why: { field: 'Your field', near: 'In your country', remote: 'Remote', place: 'Where you want to go', world: 'United Nations', yours: 'For your nationality', every: 'Any major', closing: 'Closing soon' },
    ago: (x) => (x === 0 ? 'Today' : x === 1 ? 'Yesterday' : x < 45 ? `${x} days ago` : `${Math.round(x / 30)} months ago`), last: 'Deadline', open: 'View listing',
    visa: 'This company is outside your country, so ask about visas and work permits first.', only: 'Only for certain nationalities.', tongue: { de: 'This listing is in German.', fr: 'This listing is in French.', es: 'This listing is in Spanish.', pt: 'This listing is in Portuguese.', it: 'This listing is in Italian.', tr: 'This listing is in Turkish.', zh: 'This listing is in Chinese.' },
    more: (x) => `Show ${x} more`, shown: (x, all) => `${x} of ${all}`, none: 'Nothing new for you today. Have a look at "Everything", or check back tomorrow.', noneFound: 'No matches. Try another word.', fail: "We can't load the list right now. Try again in a bit, or search the sites below.",
    further: 'Still looking?', furtherP: "We can't pull listings from these sites, so we've set up the search for you. Tap one and it opens on your field. All they see is the search itself.", where: { linkedin: 'Jobs and internships', google: 'Scholarships for 2027', euraxess: 'Research and PhDs in Europe', unv: 'Volunteer with the UN', solidarity: 'Funded volunteering in Europe', wuzzuf: 'Internships in Egypt' },
    sources: 'Where do these come from?', sourcesP: 'Official careers pages and scholarship sites that allow it.', resting: 'no answer today', saved: 'Listings you saved', savedP: 'These came from "Just arrived", so check the requirements yourself.',
  },
  snow: 'Snow and lights',
  ways: { map: 'The road ahead', mapP: 'What opens up each year, and what to get ready.', friend: 'Bring a friend', friendP: 'Find rides you can both apply for.' },
  map: { title: 'The road ahead', p: 'What opens up each year, and what to get ready early.', now: 'Now', after: 'After you graduate',
    open: (x) => `${x} ${x === 1 ? 'ride is' : 'rides are'} open to you right now.`, opens: (x) => `${x} new ${x === 1 ? 'ride opens' : 'rides open'} up.`,
    before: 'Get these ready first:', today: 'Start on these now:', asked: (x) => `(for ${x} ${x === 1 ? 'ride' : 'rides'})`, finish: 'The road stops at this year for now.', finishGo: 'Tell us when you graduate', none: "Finish your profile and we'll map it out for you.", guess: "Based on this year's rules. Programmes change, so we check them again every year." },
  friend: { title: 'Bring a friend', p: "Send a friend a link and we'll find rides you can both apply for.", how: 'One link, two seats', holds: 'The link includes your major, year and languages. No name, grades or documents.', send: 'Send to a friend', broken: "This link is incomplete, or it isn't one of ours. Ask your friend to send it again.",
    with: (who) => `Riding with you: ${who}.`, found: (x) => `${x} ${x === 1 ? 'ride' : 'rides'} for the two of you`, foundP: "If we don't know something about your friend, we'll say so.", you: 'You', they: 'Your friend: one thing to check.', none: 'Nothing for both of you right now', noneP: 'Your majors are pretty far apart. Try volunteering, where most programmes take any major.', msg: "Let's see where we could go together:" },
  story: { make: 'Share as a story', to: 'Next stop', check: 'Papers, please', have: 'Ready', missing: 'Missing', short: 'MISSING DOCS', full: 'GOOD TO GO', yours: "What's missing from yours?", more: (x) => `and ${x} more` },
  cafe: { title: 'The station café', tab: 'Café', p: 'Questions and stories from students on the same road. Every post is checked before it goes up.', wait: 'Opening the café…', broken: "We can't reach the café right now. The rest of the station is working fine.",
    soon: 'The café opens soon', soonP: (n) => `Nobody likes an empty café, so we're opening once ${n} seats are taken. Joining is free, and you don't need it for anything else on the site.`, of: (n) => `of ${n}`, seated: "You've got a seat", seatedP: "It'll be waiting for you when the café opens.",
    adult: "I'm 18 or older", young: 'The café is for over-18s. The rest of the station is all yours.', keeps: "Google only keeps your name and email so you can sign in. Nobody in the café sees them. We never send your profile, documents or CV.", withs: { google: 'Sign in with Google', facebook: 'Sign in with Facebook', x: 'Sign in with X' }, web: 'Sign in on the website',
    join: 'Want to join in?', joinP: 'Anyone can read. To post, grab a seat.', safe: "Nobody here can promise you a place or a visa. If someone asks for money or tries to move the chat elsewhere, report them.",
    wall: 'On the table', thread: 'Replies', back: 'All posts', empty: 'No posts yet.', noReply: 'No replies yet.', replies: 'Replies', report: 'Report', remove: 'Delete',
    write: 'Write a post', reply: 'Write a reply', nick: 'Display name', about: "What's it about?", text: 'Your post', send: 'Post', first: "We check every post before it goes up. No links, phone numbers or emails.", topics: { question: 'Question', story: 'Got in / got rejected', papers: 'Documents', together: "Who's coming with me?" },
    states: { waiting: 'Being checked', up: 'Posted', reported: 'Reported', hidden: 'Not posted' }, mine: 'Your account', out: 'Sign out', leave: 'Delete my account', leaveSure: "This deletes your account, your seat and all your posts for good. The profile on your device won't change.", leaveYes: 'Delete my account',
    desk: "Owner's desk", deskEmpty: 'Nothing to review.', shut: 'Open the café from the desk first, then you can post.', taken: 'Seats taken:', gone: 'This post was removed or is being checked.', ok: 'Approve', no: 'Reject', open: 'Open the café to everyone', close: 'Close the café',
    troubles: { nick: 'Use 2 to 20 letters, with no links or long numbers.', short: "That's a bit short.", long: "That's over 500 characters.", link: "Links aren't allowed. Take it out and try again.", phone: "Phone numbers aren't allowed. Take it out and try again.", email: "Email addresses aren't allowed. Take it out and try again.", handle: "Usernames aren't allowed. Take it out and try again.", blocked: 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.', failed: "That didn't work. Try again in a minute." } },
  opinion: { title: "The conductor's take", lead: 'Lead with this', weak: 'Weak spots', first: 'Do this first:', give: 'Add your CV for a sharper take', kept: 'We read it on your device. A few short lines are saved there, and you can delete them from your profile.', reading: 'Reading your CV…', done: "Done. The conductor's take is updated.", fail: "We couldn't read that file. Try a PDF or Word document.", found: 'What the conductor picked up from your CV:', nothing: "We read your CV but couldn't find any clear headings to work with.", forget: 'Delete what you took from my CV', forgot: 'Deleted.', parts: { experience: 'Experience', projects: 'Projects', volunteering: 'Volunteering and activities', research: 'Research', awards: 'Awards', skills: 'Tools', scores: 'Test scores' } },
  checked: {
    title: "Didn't make the cut", way: "We checked other programmes that didn't make the cut. See why", note: (x, y) => `We've read the pages of the ${x} programmes at the station.${y ? ` These ${y} didn't make it, and here's why.` : ''}`, wait: 'Loading the list…',
    results: { 'not-egypt': 'Not open to Egypt', 'not-students': 'Not for students', closed: 'Closed', 'no-answer': 'Unclear' }, more: "We come back to this list. If one of them opens up, it'll join the station.", back: 'Back to the station',
  },
  line: {
    title: 'The Erasmus line', p: "One master's, two or more European countries. The scholarship covers tuition plus €1,400 a month, and it's free to apply.", next: 'Closing next in your field',
    near: (x, all) => `${x} master's programmes close to your major, out of ${all}.`, whole: (x) => `${x} master's programmes. Tell us your major and we'll put the closest ones first.`, tell: 'Choose your major', go: 'Open the line', also: (x) => `${x} Erasmus master's`,
    askPay: 'Ask about scholarships', hour: "Check the exact time on their page, and don't leave it to the last day.", mine: 'Close to your major', all: 'All of them', find: "Field or name of a master's", country: 'Goes through', anyCountry: 'Any country', open: 'See if I can apply', far: 'Far from your major', where: 'Universities and partners in', others: (x) => `and ${x} more`,
    shut: ['Closed for this year', 'Most open again from October.'], none: 'No matches. Try another word.', noneMine: 'Nothing like that close to your major.', early: (x) => (x === 1 ? "There's one master's in your major, but you'll need to graduate before it starts." : `There are ${x} master's in your major, but you'll need to graduate before they start.`), inRest: (x) => `See ${x} more on the line`, ours: "We matched these to majors ourselves, based on the name and field. The entry requirements on each page have the final say.", source: 'From the official EU list (EACEA), checked every week.', list: 'See the official catalogue',
  },
  picks: { title: 'Start with these', easy: ['Your easiest win', 'The least left to do'], dream: ['The dream', 'Everything paid for'], new: ['Just in', 'Posted recently'], more: (x) => `Show ${x} more` },
};
const HERS = deep(AR, toHer);
export const talk = (lang, her) => (lang === 'en' ? EN : her ? HERS : AR);
export const TALK = { AR, EN };
export { manyDays };
