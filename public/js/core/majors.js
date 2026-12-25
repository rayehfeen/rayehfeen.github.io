// Every major a student can pick, grouped the way faculties are.
import { plain } from './plain.js';

export const MAJOR_GROUPS = [
  ['طب وصحة', 'Medicine and health', [
    ['medicine', 'طب بشري', 'Medicine'], ['dentistry', 'طب أسنان', 'Dentistry'], ['pharmacy', 'صيدلة', 'Pharmacy'],
    ['nursing', 'تمريض', 'Nursing'], ['physiotherapy', 'علاج طبيعي', 'Physiotherapy'], ['medical-lab', 'علوم صحية وتحاليل', 'Medical laboratory sciences'],
    ['public-health', 'صحة عامة', 'Public health'], ['vet', 'طب بيطري', 'Veterinary medicine']]],
  ['علوم', 'Science', [
    ['biology', 'بيولوجي', 'Biology'], ['biochemistry', 'كيمياء حيوية', 'Biochemistry'], ['biotech', 'بيوتكنولوجي', 'Biotechnology'],
    ['chemistry', 'كيمياء', 'Chemistry'], ['physics', 'فيزيا', 'Physics'], ['maths', 'رياضة', 'Mathematics'],
    ['statistics', 'إحصا', 'Statistics'], ['geology', 'جيولوجيا', 'Geology'], ['environment', 'علوم بيئة', 'Environmental science']]],
  ['هندسة', 'Engineering', [
    ['electrical-eng', 'كهربا واتصالات', 'Electrical engineering'], ['mechanical-eng', 'ميكانيكا', 'Mechanical engineering'],
    ['computer-eng', 'هندسة حاسبات', 'Computer engineering'], ['civil-eng', 'مدني', 'Civil engineering'], ['architecture', 'عمارة', 'Architecture'],
    ['chemical-eng', 'هندسة كيميائية', 'Chemical engineering'], ['biomedical-eng', 'هندسة طبية', 'Biomedical engineering'],
    ['industrial-eng', 'هندسة صناعية', 'Industrial engineering'], ['materials-eng', 'مواد وفلزات', 'Materials engineering']]],
  ['حاسبات', 'Computing', [
    ['cs', 'علوم حاسب', 'Computer science'], ['ai-data', 'ذكاء اصطناعي وبيانات', 'AI and data science'],
    ['information-systems', 'نظم معلومات', 'Information systems'], ['bioinformatics', 'معلوماتية حيوية', 'Bioinformatics']]],
  ['زراعة وغذا', 'Agriculture and food', [
    ['agriculture', 'زراعة', 'Agriculture'], ['food-science', 'علوم أغذية', 'Food science']]],
  ['تجارة وحقوق وسياسة', 'Business, law and politics', [
    ['business', 'إدارة أعمال', 'Business'], ['accounting', 'محاسبة', 'Accounting'], ['economics', 'اقتصاد', 'Economics'],
    ['law', 'حقوق', 'Law'], ['politics', 'علوم سياسية', 'Political science']]],
  ['آداب وفنون وتربية', 'Humanities, arts and education', [
    ['languages', 'لغات وترجمة', 'Languages and translation'], ['media', 'إعلام', 'Media and communication'], ['psychology', 'علم نفس', 'Psychology'],
    ['sociology', 'اجتماع وخدمة اجتماعية', 'Sociology and social work'], ['education', 'تربية', 'Education'],
    ['archaeology', 'آثار وتاريخ', 'Archaeology and history'], ['arts-design', 'فنون وتصميم', 'Arts and design'], ['tourism', 'سياحة وفنادق', 'Tourism and hotels']]],
  ['غير كده', 'Something else', [['other', 'تخصص تاني', 'Another major']]],
];

export const MAJORS = new Map(MAJOR_GROUPS.flatMap(([, , list]) => list.map(([id, ar, en]) => [id, { ar, en }])));

/** What students call them, in Arabic and in English. Only used to search. */
export const OTHER_NAMES = {
  medicine: 'دكتور بشرى mbbch', dentistry: 'اسنان', pharmacy: 'صيدلي فارما pharmd', physiotherapy: 'physical therapy', 'medical-lab': 'معامل مختبرات تكنولوجيا صحية تطبيقية', vet: 'بيطرة',
  biology: 'أحياء علم حيوان نبات ميكروبيولوجي وراثة microbiology zoology botany genetics', biochemistry: 'كيميا حيوية', biotech: 'تكنولوجيا حيوية', chemistry: 'كيميا', physics: 'فيزياء', maths: 'رياضيات', statistics: 'إحصاء',
  'electrical-eng': 'كهرباء إلكترونيات باور تحكم electronics communications power control telecom', 'mechanical-eng': 'ميكاترونكس سيارات طيران mechatronics automotive aerospace', 'computer-eng': 'هندسة كمبيوتر', 'civil-eng': 'إنشائي structural', architecture: 'معماري', 'industrial-eng': 'إنتاج production',
  cs: 'كمبيوتر ساينس حاسبات برمجة سوفت وير software engineering programming', 'ai-data': 'داتا ساينس ماشين ليرننج machine learning', 'information-systems': 'تكنولوجيا المعلومات information technology it',
  'food-science': 'تغذية صناعات غذائية nutrition', business: 'بزنس تسويق ماركتنج تجارة marketing management finance تمويل', law: 'قانون شريعة وقانون', politics: 'علاقات دولية سياسة international relations',
  languages: 'ألسن آداب إنجليزي أدب literature english', media: 'صحافة علاقات عامة journalism', sociology: 'خدمة اجتماعية', archaeology: 'تاريخ', 'arts-design': 'جرافيك فنون جميلة تطبيقية ديكور graphic interior', tourism: 'إرشاد hospitality',
};

/** @returns the majors matching every word typed, ours first, closest first, nicknames after */
export function findMajors(text) {
  const words = plain(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const all = MAJOR_GROUPS.flatMap(([gAr, gEn, list]) => list.map((m) => [m, plain(`${m[1]} ${m[2]}`), plain(`${gAr} ${gEn} ${OTHER_NAMES[m[0]] ?? ''}`)]));
  const rank = ([, own, more]) => (words.every((w) => own.includes(w)) ? 0 : words.every((w) => `${own} ${more}`.includes(w)) ? 1 : 2);
  // "Chemistry" should offer chemistry before biochemistry: the shorter name is the closer one.
  return all.map((m) => [m[0], rank(m), m[1].length]).filter(([, r]) => r < 2).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(([m]) => m);
}
