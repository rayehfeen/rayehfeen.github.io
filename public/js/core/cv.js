// Reads a CV's words on the student's own device and fills in what it is sure about.
// It returns only the fields of the student card and short lines of what was done, so a name, email or phone number can never leave this file.
import { MAJORS } from './majors.js';
import { yearsOf, withYear } from './years.js';

const digits = (s) => s
  .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/٪/g, '%')
  .replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/[‐-―]/g, '-').replace(/[’‘]/g, "'");

// Longest and most specific first: "biomedical engineering" must win over "engineering" or "medicine".
const MAJOR_WORDS = [
  ['biomedical-eng', /bio-?medical engineer|medical engineer|هندسه طبيه|هندسة طبية|الهندسة الطبية/i],
  ['computer-eng', /computer (?:and \w+ )?engineer|هندسة (?:ال)?(?:حاسبات|حاسب|كمبيوتر)/i],
  ['electrical-eng', /electr(?:ical|onics?)[\w &,]* engineer|communications? engineer|mechatronics|هندسة (?:ال)?(?:كهرب|اتصالات|الكترونيات|ميكاترونكس)/i],
  ['mechanical-eng', /mechanical[\w &,]* engineer|aerospace engineer|هندسة (?:ال)?(?:ميكانيك|طيران)/i],
  ['chemical-eng', /chemical engineer|petroleum engineer|هندسة (?:ال)?(?:كيميا|بترول)/i],
  ['industrial-eng', /industrial engineer|production engineer|هندسة (?:ال)?(?:صناعي|انتاج)/i],
  ['materials-eng', /materials? (?:science|engineer)|metallurg|هندسة (?:ال)?(?:مواد|فلزات)/i],
  ['civil-eng', /civil[\w &,]* engineer|structural engineer|هندسة (?:ال)?مدني|الهندسة المدنية/i],
  ['architecture', /\barchitecture\b|architectural engineer|هندسة (?:ال)?(?:عمار|معماري)/i],
  ['bioinformatics', /bio-?informatics|computational biology|معلوماتية حيوية/i],
  ['ai-data', /artificial intelligence|data science|machine learning degree|ذكاء اصطناعي|علوم البيانات/i],
  ['information-systems', /information (?:systems|technology)|نظم (?:ال)?معلومات|تكنولوجيا المعلومات/i],
  ['cs', /computer science|computing|software engineer|informatics|علوم (?:ال)?حاسب|حاسبات ومعلومات|كلية (?:ال)?حاسبات/i],
  ['pharmacy', /pharm\.?\s?d|pharmac(?:y|eutical)|صيدل/i],
  ['dentistry', /dentist|dental|طب (?:ال)?(?:اسنان|فم)/i],
  ['vet', /veterinar|طب (?:ال)?بيطري|الطب البيطري/i],
  ['physiotherapy', /physio-?therapy|physical therapy|علاج طبيعي|العلاج الطبيعي/i],
  ['nursing', /nursing|تمريض/i],
  ['public-health', /public health|صحة عامة|الصحة العامة/i],
  ['medical-lab', /medical laborator|laboratory medicine|applied (?:health|medical) sciences|biomedical science|علوم (?:ال)?صحية|تحاليل/i],
  ['biotech', /bio-?technology|بيوتكنولوجي|تكنولوجيا حيوية|التقنية الحيوية/i],
  ['biochemistry', /bio-?chemistry|molecular biology|كيمياء (?:ال)?حيوية/i],
  ['medicine', /\bmb\s?b\.?\s?ch|\bmbbs\b|faculty of medicine|medical student|school of medicine|\bmedicine\b|طب بشري|كلية (?:ال)?طب|طب وجراحة/i],
  ['environment', /environmental science|علوم (?:ال)?بيئة/i],
  ['biology', /\bbiology\b|zoology|botany|microbiology|genetics|بيولوجي|علم الحيوان|احياء/i],
  ['chemistry', /\bchemistry\b|كيمياء/i], ['physics', /\bphysics\b|فيزياء/i],
  ['statistics', /\bstatistics\b|احصاء/i], ['maths', /mathematic|رياضيات/i], ['geology', /geolog|geophysic|جيولوجيا/i],
  ['food-science', /food (?:science|technology)|علوم (?:ال)?اغذية/i], ['agriculture', /agricultur|agronom|زراعة/i],
  ['accounting', /accounting|محاسبة/i], ['economics', /economics|اقتصاد/i],
  ['business', /business|commerce|management|marketing|finance|تجارة|ادارة اعمال/i],
  ['law', /\blaw\b|\bllb\b|حقوق|قانون/i], ['politics', /political science|international relations|علوم سياسية|العلوم السياسية/i],
  ['media', /mass communication|journalism|media studies|اعلام/i], ['psychology', /psycholog|علم (?:ال)?نفس/i],
  ['sociology', /sociolog|social work|خدمة اجتماعية|علم الاجتماع/i],
  ['archaeology', /archaeolog|egyptolog|\bhistory\b|اثار|تاريخ/i], ['tourism', /tourism|hospitality|سياحة/i],
  ['arts-design', /fine arts|applied arts|graphic design|فنون/i],
  ['languages', /al-?alsun|linguistics|translation|english literature|السن|ترجمة/i],
  ['education', /faculty of education|\bpedagogy\b|كلية (?:ال)?تربية/i],
];

const LANGUAGES = { ar: /\barabic\b|عربي/i, en: /\benglish\b|انجليزي/i, fr: /\bfrench\b|فرنسي|فرنساوي/i, de: /\bgerman\b|الماني/i, es: /\bspanish\b|اسباني/i, it: /\bitalian\b|ايطالي/i, tr: /\bturkish\b|تركي/i };

const COUNTRIES = [
  ['EG', /egypt|cairo|alexandria|ain shams|mansoura|assiut|zagazig|tanta|helwan|benha|minia|sohag|مصر|القاهرة|الاسكندرية|عين شمس|المنصورة|اسيوط|الزقازيق|طنطا|حلوان/i],
  ['SD', /sudan|khartoum|السودان|الخرطوم/i], ['SA', /saudi|riyadh|jeddah|السعودية|الرياض|جدة/i], ['JO', /jordan|amman|الاردن|عمان الاهلية/i],
  ['PS', /palestin|gaza|birzeit|فلسطين|غزة|بيرزيت/i], ['SY', /syria|damascus|aleppo|سوريا|دمشق|حلب/i], ['LB', /leban|beirut|لبنان|بيروت/i],
  ['IQ', /iraq|baghdad|العراق|بغداد/i], ['YE', /yemen|sana'?a|اليمن|صنعاء/i], ['LY', /libya|tripoli|ليبيا|طرابلس/i],
  ['TN', /tunis|تونس/i], ['DZ', /algeria|algiers|الجزائر/i], ['MA', /morocc|rabat|casablanca|المغرب|الرباط/i],
  ['AE', /emirates|\buae\b|dubai|abu dhabi|sharjah|الامارات|دبي|الشارقة/i], ['KW', /kuwait|الكويت/i], ['QA', /qatar|doha|قطر|الدوحة/i],
  ['BH', /bahrain|البحرين/i], ['OM', /\boman\b|muscat|سلطنة عمان|مسقط/i],
];
const countryIn = (text) => COUNTRIES.find(([, re]) => re.test(text))?.[0];

const YEAR_WORDS = [
  /\b(?:first|1st)[- ]year\b|\byear 1\b|\bfreshman\b|(?:الفرقة|السنة|سنة) (?:ال)?(?:اولى|اولي)/i,
  /\b(?:second|2nd)[- ]year\b|\byear 2\b|\bsophomore\b|(?:الفرقة|السنة|سنة) (?:ال)?(?:ثانية|تانية)/i,
  /\b(?:third|3rd)[- ]year\b|\byear 3\b|(?:الفرقة|السنة|سنة) (?:ال)?(?:ثالثة|تالتة)/i,
  /\b(?:fourth|4th)[- ]year\b|\byear 4\b|(?:الفرقة|السنة|سنة) (?:ال)?رابعة/i,
  /\b(?:fifth|5th)[- ]year\b|\byear 5\b|(?:الفرقة|السنة|سنة) (?:ال)?خامسة/i,
  /\b(?:sixth|6th)[- ]year\b|\byear 6\b|(?:الفرقة|السنة|سنة) (?:ال)?(?:سادسة|ساتة)/i,
];

const PREP_YEAR = /\bpreparatory year\b|(?:الفرقة|السنة|سنة) (?:ال)?اعدادي/i;
/** "امتياز" alone is also the best grade, so it needs its "سنة" or "طبيب". */
const INTERN_YEAR = /\bhouse officer\b|\bintern(?:ship)? (?:doctor|physician|year)\b|(?:سنة|طبيب|طبيبة) (?:ال)?امتياز/i;
const EDUCATION = /facult|bachelor|\bb\.?\s?sc|\bb\.?a\b|\bbeng\b|master|\bm\.?sc|ph\.?\s?d|degree|student|major|undergrad|mbb|college of|school of|كلية|بكالوريوس|ليسانس|طالب|تخصص|الفرقة/i;
const NOW = /present|current|now|ongoing|expected|الان|حتى الان|حاليا/i;

function grade(text) {
  const m = text.match(/(?:c?\.?gpa|grade point average|cumulative (?:gpa|grade)|المعدل(?: التراكمي)?|التقدير)[^\d\n]{0,14}(\d{1,3}(?:\.\d{1,3})?)\s*(%|(?:\/|out of|of|من)\s*(\d{1,3})(?:\.0+)?)?/i);
  if (!m) return null;
  const value = Number(m[1]);
  const scale = m[2] === '%' ? 100 : m[3] ? Number(m[3]) : value <= 4 && m[1].includes('.') ? 4 : value > 50 && value <= 100 ? 100 : null;
  return [4, 5, 100].includes(scale) && value <= scale && value > 0 ? { value, scale } : null;
}

/* ---------- what the student has done ---------- */
const HEADINGS = [
  ['volunteering', /^(?:volunteer(?:ing)?(?: (?:work|experience|activities))?|extra-?curricular(?: activities)?|(?:student )?activities|leadership(?: (?:and|&) activities| experience)?|community service|(?:ال)?تطوع|(?:ال)?عمل (?:ال)?تطوعي|(?:ال)?انشطة(?: (?:ال)?طلابية)?)$/i],
  ['projects', /^(?:(?:academic|personal|selected|key|university) )?projects?$|^graduation project$|^(?:ال)?(?:مشاريع|مشروعات)$|^مشروع التخرج$/i],
  ['research', /^research(?: (?:experience|projects|interests))?$|^publications?$|^(?:ال)?ابحاث$|^(?:ال)?خبرة (?:ال)?بحثية$|^(?:ال)?بحث (?:ال)?علمي$/i],
  ['awards', /^(?:awards?|hono(?:u)?rs?|achievements?|scholarships?)(?: ?(?:and|&|,) ?(?:awards?|hono(?:u)?rs?|achievements?|scholarships?))*$|^(?:ال)?(?:جوائز|تكريم|انجازات)$/i],
  ['experience', /^(?:(?:work|professional|practical|relevant|clinical|field) )?(?:experiences?|employment(?: history)?|work history)$|^(?:internships?|trainings?)(?: (?:and|&) (?:internships?|trainings?))?$|^(?:ال)?(?:خبرات?|خبرة|تدريبات?)(?: (?:ال)?(?:عملية|عمل))?$/i],
  [null, /^(?:education|academic background|(?:technical |soft |key )?skills|languages?|references?|interests|hobbies|contact(?: info(?:rmation)?| me)?|personal (?:info(?:rmation)?|details|statement)|objective|summary|profile|about(?: me)?|certificat(?:es|ions?)|courses|(?:ال)?مؤهلات|(?:ال)?تعليم|(?:ال)?مهارات|(?:ال)?لغات|(?:ال)?مراجع|(?:ال)?هوايات|(?:ال)?بيانات (?:ال)?شخصية|(?:ال)?هدف(?: (?:ال)?وظيفي)?|نبذة|(?:ال)?شهادات|(?:ال)?دورات)$/i],
];
const headingOf = (line) => HEADINGS.find(([, re]) => re.test(line.replace(/[:：•\-|]+\s*$/, '').replace(/^[#•\s]+/, '').trim()));

/** Tools and lab methods worth naming, by what they show. */
export const SKILLS = {
  coding: { Python: /\bpython\b/i, 'C++': /c\+\+/i, 'C#': /c#/i, Java: /\bjava\b/i, JavaScript: /\bjavascript\b|\breact\b|\bnode\.?js\b/i, SQL: /\b(?:my|postgre)?sql\b/i, MATLAB: /\bmatlab\b/i, R: /\bR(?= programming|\s?studio|,|\s*$)/m, PHP: /\bphp\b/i, Flutter: /\bflutter\b/i, Kotlin: /\bkotlin\b/i, Swift: /\bswift\b/, Rust: /\bRust\b/, Git: /\bgit(?:hub)?\b(?!\.com)/i, Linux: /\blinux\b/i, PyTorch: /\bpytorch\b/i, TensorFlow: /\btensorflow\b/i, Docker: /\bdocker\b/i },
  lab: { PCR: /\bpcr\b/i, HPLC: /\bhplc\b/i, ELISA: /\belisa\b/i, 'Cell culture': /cell culture/i, 'Western blot': /western blot/i, Chromatography: /chromatograph/i, Spectroscopy: /spectroscop/i, Microscopy: /microscop(?:y|ic)/i, 'Gel electrophoresis': /electrophoresis/i },
  tools: { Excel: /\bexcel\b/i, SPSS: /\bspss\b/i, 'Power BI': /power ?bi\b/i, Tableau: /\btableau\b/i, Photoshop: /photoshop/i, Illustrator: /illustrator/i, Figma: /\bfigma\b/i, AutoCAD: /auto ?cad/i, SolidWorks: /solid ?works/i, Revit: /\brevit\b/i },
};
const SKILL_NAMES = new Set(Object.values(SKILLS).flatMap(Object.keys));
export const DONE = ['experience', 'projects', 'volunteering', 'research', 'awards'];
const TESTS = { IELTS: [1, 9], TOEFL: [10, 120], Duolingo: [10, 160] };
const EACH = 3;
const LONG = 90;

const PRIVATE = /@|https?:|www\.|\b[\w-]+\.(?:com|net|org|io|me|edu|eg)\b/i;
const hasPhone = (line) => /\d[\d\s().-]{6,}\d/.test(line.replace(/\b(?:19|20)\d\d\b/g, ''));
const MONTHS = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?|spring|summer|autumn|fall|winter|يناير|فبراير|مارس|ابريل|أبريل|مايو|يونيو|يوليو|اغسطس|أغسطس|سبتمبر|اكتوبر|أكتوبر|نوفمبر|ديسمبر|صيف';
const YEAR = '(?:(?:19|20)\\d\\d|[٠-٩]{4})';
const DATES = new RegExp(`[\\s,،|(–-]*(?:(?:${MONTHS})\\s*)?${YEAR}(?:\\s*(?:-|–|—|to|الى|إلى|حتى)\\s*(?:(?:${MONTHS})\\s*)?(?:${YEAR}|present|now|current|الآن|الان))?\\)?\\s*$`, 'i');
const short = (line) => {
  const s = line.replace(/^[\s•▪●◦*·–-]+/, '').replace(/\s+/g, ' ').trim();
  const cut = s.replace(/[\s,،|–-]+$/, '');
  return cut.length <= LONG ? cut : `${cut.slice(0, LONG).replace(/\s+\S*$/, '')}…`;
};
/** Two or more words at the top of the page are the student's name. Any line with one of them stays out. */
function nameIn(lines) {
  const top = lines.find((l) => !/\d|@/.test(l) && !/curriculum|vitae|resume|\bcv\b|سيره|سيرة/i.test(l));
  const words = top && !headingOf(digits(top)) && top.split(/\s+/).length <= 5 ? top.split(/\s+/) : [];
  return words.map((w) => digits(w).toLowerCase().replace(/[^\p{L}]/gu, '')).filter((w) => w.length >= 3);
}

/** What this CV shows the student has done, in its own short lines, without a name, an email, a phone or a link. */
function aboutOf(raw) {
  const own = raw.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const name = nameIn(own);
  const named = (line) => { const words = new Set(digits(line).toLowerCase().split(/[^\p{L}]+/u)); return name.some((n) => words.has(n)); };
  const out = Object.fromEntries(DONE.map((k) => [k, []]));
  const spare = Object.fromEntries(DONE.map((k) => [k, []]));
  let at = null;
  for (const line of own) {
    const heading = headingOf(digits(line));
    if (heading) { [at] = heading; continue; }
    if (!at || PRIVATE.test(line) || hasPhone(digits(line)) || named(line)) continue;
    // "2nd place, contest 2025" keeps its year; a job's dates say nothing here.
    const title = at === 'awards' ? short(line) : short(line.replace(DATES, ''));
    if (title.replace(/[^\p{L}]/gu, '').length < 6) continue;
    (/^[•▪●◦*·–-]/.test(line) ? spare : out)[at].push(title);
  }
  for (const k of DONE) out[k] = [...new Set(out[k].length ? out[k] : spare[k])].slice(0, EACH);
  const words = own.filter((l) => !PRIVATE.test(l)).join('\n');
  out.skills = Object.values(SKILLS).flatMap((group) => Object.entries(group).filter(([, re]) => re.test(words)).map(([k]) => k));
  out.scores = Object.keys(TESTS).flatMap((t) => { const m = digits(words).match(new RegExp(`${t}[^\\d\\n]{0,20}(\\d{1,3}(?:\\.\\d)?)`, 'i')); return m ? [{ test: t, value: Number(m[1]) }] : []; }).filter(goodScore);
  return out;
}
const goodScore = (s) => { const range = TESTS[s?.test]; return Boolean(range) && typeof s.value === 'number' && s.value >= range[0] && s.value <= range[1]; };
/** What was kept, checked again when it is read back. @returns null when there is nothing of ours in it */
export function cleanAbout(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const lines = (v) => (Array.isArray(v) ? v.filter((l) => typeof l === 'string' && l.trim()).map(short).slice(0, EACH) : []);
  return {
    ...Object.fromEntries(DONE.map((k) => [k, lines(x[k])])), skills: Array.isArray(x.skills) ? x.skills.filter((k) => SKILL_NAMES.has(k)) : [],
    scores: Array.isArray(x.scores) ? x.scores.filter(goodScore).map(({ test, value }) => ({ test, value })) : [],
  };
}

/** @returns the parts of a student card this CV states clearly, and in `about` what it shows the student has done */
export function readCv(raw, today = new Date()) {
  const text = digits(raw);
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const education = lines.filter((l) => EDUCATION.test(l));
  const out = { papers: { cv: true }, about: aboutOf(raw) };

  for (const l of education) {
    const hit = MAJOR_WORDS.find(([id, re]) => MAJORS.has(id) && re.test(l));
    if (hit) { out.major = hit[0]; break; }
  }

  const joined = education.join('\n');
  const studying = (word) => new RegExp(`${word}[^\\n]*(?:student|candidate)|(?:student|candidate)[^\\n]*${word}`, 'i');
  const start = (l) => { const m = l.match(/\b(20\d\d)\b[^\n]*?-\s*(.+)/); return m && NOW.test(m[2]) ? Number(m[1]) : null; };
  if (studying('ph\\.?\\s?d').test(joined) || /طالب دكتوراه/.test(joined)) out.level = 'phd';
  else if (studying("(?:master'?s?|m\\.?sc)").test(joined) || /طالب ماجستير/.test(joined) || education.some((l) => /master|\bm\.?sc/i.test(l) && start(l))) out.level = 'master';
  else if (/bachelor|\bb\.?\s?sc|undergrad|mbb|بكالوريوس|ليسانس|الفرقة/i.test(joined) || [...YEAR_WORDS, PREP_YEAR, INTERN_YEAR].some((re) => re.test(text))) out.level = 'bachelor';

  let key;
  let place;
  if (!out.level || out.level === 'bachelor') {
    const named = YEAR_WORDS.findIndex((re) => re.test(text));
    if (INTERN_YEAR.test(text)) key = 'intern1';
    else if (PREP_YEAR.test(text)) key = 'prep';
    else if (named >= 0) key = String(named + 1);
    else if (out.level) {
      const at = lines.findIndex((l) => EDUCATION.test(l));
      const began = lines.slice(Math.max(0, at), at + 4).map(start).find(Boolean);
      const schoolYear = today.getFullYear() - (today.getMonth() < 8 ? 1 : 0);
      const year = began ? schoolYear - began + 1 : 0;
      if (year >= 1) place = year;
    }
  }

  const gpa = grade(text);
  if (gpa) out.gpa = gpa;

  const languageLine = lines.filter((l, i) => /languag|لغات|اللغة/i.test(l) || /^\s*(?:languages?|اللغات|لغات)\s*:?\s*$/i.test(lines[i - 1] ?? '')).join(' ');
  const languages = Object.entries(LANGUAGES).filter(([, re]) => re.test(languageLine)).map(([k]) => k);
  if (/ielts|toefl|duolingo|cambridge c[12]/i.test(text)) {
    if (/(?:ielts|toefl|duolingo)[^\d\n]{0,20}\d/i.test(text)) out.papers.english = true;
    if (!languages.includes('en')) languages.push('en');
  }
  if (languages.length) out.languages = languages;

  const study = countryIn(lines.filter((l) => /universit|facult|college|institute|جامعة|كلية|معهد/i.test(l)).join('\n'));
  if (study) out.study = study;
  const nationality = countryIn(lines.find((l) => /nationality|citizen|الجنسية/i.test(l)) ?? '');
  if (nationality) out.nationality = nationality;

  const born = text.match(/(?:date of birth|birth ?date|\bdob\b|born|تاريخ الميلاد)[^\n]*?\b((?:19|20)\d\d)\b/i);
  if (born) {
    const age = today.getFullYear() - Number(born[1]);
    if (age >= 15 && age <= 70) out.age = age;
  }
  // Said last: which year it is depends on the faculty and the country.
  key ??= yearsOf(out)[place - 1];
  return key ? withYear(out, key) : out;
}
