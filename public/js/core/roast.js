// The conductor's roast. Written by hand, picked on the device, sent nowhere.
// House rules: only what someone did or put off, never who they are. No nationality, body, faith, family, money or marks.
// Every joke hands over a way out. In Arabic, {a|b} is what you say to a man | to a woman.
import { toHer } from './her.js';
import { daysLeft, stageOf } from './plan.js';

export const HEATS = [1, 2, 3];

// The verbs only the conductor uses, turned for a woman. The rest of the app's words are in her.js.
const HERS = new Map(`بتحفظ بتحفظي|ناسي ناسية|تطلب تطلبي|بتقول بتقولي|تقول تقولي|تفتح تفتحي|بتقرا بتقري|بتعدل بتعدلي|ماعندكش ماعندكيش|حافظ حافظة|بتعدّل بتعدّلي|تعدّل تعدّلي|بتشرح بتشرحي|بتثبت بتثبتي|متعود متعودة|تستنى تستني|بتنقذ بتنقذي
بتوصّل بتوصّلي|توصّل توصّلي|بتصمم بتصممي|تعالج تعالجي|بتقطّر بتقطّري|بتعمل بتعملي|بتقيس بتقيسي|علّمت علّمتي|بتنظّم بتنظّمي|سايب سايبة|ماشفتش ماشفتيش|بتتفاوض بتتفاوضي|بتخاف بتخافي|بتترجم بتترجمي|بتحلل بتحللي|فاهم فاهمة|بتصحّح بتصحّحي|غيّرت غيّرتي|بتسفّر بتسفّري
اقفل اقفلي|اتقبلت اتقبلتي|بتدخل بتدخلي|جاي جاية|مستني مستنية|ماقدّمتش ماقدّمتيش|خايف خايفة|نسيته نسيتيه|تسافر تسافري|بتدوّر بتدوّري|طلبت طلبتي|مابعتش مابعتيش|فاتح فاتحة|حفظتها حفظتيها|بتفكّر بتفكّري|مابتركبش مابتركبيش|خلّص خلّصي|بتسأل بتسألي|بتكتب بتكتبي|هتتخرج هتتخرجي|اكتبه اكتبيه|هتلف هتلفي|بتفهم بتفهمي|ضيفه ضيفيه
غايب غايبة|سافرت سافرتي|غبت غبتي|رجعت رجعتي|خبّيتها خبّيتيها|وصلت وصلتي|زعلت زعلتي|اشرب اشربي|ابعتلنا ابعتيلنا`.split(/[|\n]/).map((x) => x.split(' ')));
const WORD = new RegExp(`(?<![\\u0621-\\u0652])([وف]?)(${[...HERS.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\u0621-\\u0652])`, 'g');
const forHer = (s) => toHer(s.replace(WORD, (_, joined, word) => joined + HERS.get(word)));

const MAJOR = {
  medicine: ['بتحفظ ٢٠٦ عضمة، وناسي تطلب جواب توصية واحد.', 'You memorised 206 bones and forgot one recommendation letter.'],
  dentistry: ['بتقول للناس افتحوا بقكم، وإنت مش عارف تفتح ملف الـPDF.', 'You tell people to open wide, and the PDF is still closed.'],
  pharmacy: ['بتقرا خط الدكاترة كله، وشروط مكتوبة كمبيوتر وقفت معاك؟', "You read doctors' handwriting for a living, and typed rules stopped you?"],
  nursing: ['نبطشية ١٢ ساعة عادي، وصفحة CV واحدة تقول {تعبان|تعبانة}؟', 'Twelve-hour shifts are fine. One page of CV and suddenly you are tired?'],
  physiotherapy: ['بتعدل ضهر الناس كلها، وإنت {قاعد|قاعدة} على اللاب زي الجمبري.', "You fix everyone's back, sitting at your laptop like a shrimp."],
  'medical-lab': ['نتيجة التحليل بتطلع في ساعة، ونتيجة قرارك بقالها سنة.', 'Blood results take you an hour. Your decision is a year late.'],
  'public-health': ['عندك خطة لوباء عالمي، وماعندكش خطة ليوم الحد.', 'You have a plan for a pandemic and none for Sunday.'],
  vet: ['القطط بتفهمك من أول نظرة. لجنة القبول محتاجة CV.', 'Cats understand you at first sight. Admissions needs a CV.'],
  biology: ['الخلية بتنقسم في يوم، وإنت في نفس الصفحة من أسبوع.', 'A cell divides in a day. You have been on this page for a week.'],
  biochemistry: ['حافظ دورة كريبس كلها، ودورة الـCV بتاعك واقفة في أول خطوة.', 'You know the whole Krebs cycle. Your CV cycle stopped at step one.'],
  biotech: ['بتعدّل جينات، ومش عايز تعدّل تاريخ في الـCV.', 'You edit genes, but one date on your CV is too much.'],
  chemistry: ['كل تفاعل ليه عامل حفّاز. الظاهر إن بتاعك هو آخر يوم.', 'Every reaction needs a catalyst. Yours seems to be the last day.'],
  physics: ['بتشرح الزمن عند أينشتاين، والديدلاين لسه بيفاجئك.', 'You can explain time, and deadlines still surprise you.'],
  maths: ['بتثبت نظرية في ٣ صفحات، والخطاب الشخصي سطر واحد: أنا {شاطر|شاطرة}.', 'Three pages to prove a theorem, one line in your statement: I am good.'],
  statistics: ['إنت بالذات عارف احتمال القبول من غير تقديم: صفر.', 'You of all people know the odds of getting in without applying.'],
  geology: ['متعود تستنى مليون سنة. التقديم بيقفل يوم الحد.', 'You are used to waiting a million years. Applications close on Sunday.'],
  environment: ['بتنقذ الكوكب، وفولدر التنزيلات عندك كارثة بيئية.', 'You are saving the planet. Your downloads folder is a natural disaster.'],
  'electrical-eng': ['بتوصّل كهربا لمدينة، ومش عارف توصّل ورقة لشؤون الطلبة.', 'You can power a city, but not walk one form to student affairs.'],
  'mechanical-eng': ['بتصمم مواتير، وموتورك إنت مابيقومش قبل الساعة ٢.', 'You design engines. Yours does not start before 2 pm.'],
  'computer-eng': ['بتبني معالج، ومش عارف تعالج فورم من ٣ صفحات.', 'You build processors and cannot process a three-page form.'],
  'civil-eng': ['الكوبري في ميعاده، والـCV لسه على المحارة.', 'The bridge is on schedule. The CV is still bare concrete.'],
  architecture: ['٣ أيام من غير نوم عشان ماكيت، ومفيش ساعة للتقديم.', 'Three nights awake for a model, and not one hour for the form.'],
  'chemical-eng': ['بتقطّر البترول، والتقديم بتاعك لسه خام.', 'You refine crude oil. Your application is still crude.'],
  'biomedical-eng': ['بتعمل قلب صناعي، وقلبك بيقف قدام زرار Submit.', 'You build artificial hearts, and yours stops at the submit button.'],
  'industrial-eng': ['شغلتك تقليل وقت الإنتاج، وبقالك أسبوع بتسمّي ملف.', 'Your job is saving time. You spent a week naming a file.'],
  'materials-eng': ['بتقيس الحديد يستحمل قد إيه. ليلة الديدلاين هتقيسك إنت.', 'You test how much steel can take. Deadline night will test you.'],
  cs: ['عندك ٤٧ مشروع على GitHub، و٤٦ منهم اسمهم test.', '47 projects on GitHub, and 46 of them are called test.'],
  'ai-data': ['علّمت موديل يعرف القطة من الكلب، وإنت لسه مش عارف عايز إيه.', 'You taught a model to tell cats from dogs. You still cannot tell what you want.'],
  'information-systems': ['بتنظّم بيانات شركة، وورقك إنت في New Folder (3).', "You organise a company's data. Your papers live in New Folder (3)."],
  bioinformatics: ['نص بيولوجي ونص كود، وكل نص سايبها على التاني.', 'Half biology, half code, each half waiting for the other to start.'],
  agriculture: ['اللي يزرع يحصد، واللي مايقدّمش يتفرّج على صور صحابه.', 'You reap what you sow. You have sown nothing yet.'],
  'food-science': ['عارف تاريخ صلاحية كل حاجة، إلا جوازك.', 'You know the expiry date of everything except your passport.'],
  business: ['عندك خطة خمسية، ومفيش خطة للأسبوع الجاي.', 'You have a five-year plan and nothing for next week.'],
  accounting: ['الميزانية مظبوطة بالمليم، ومواعيدك عاملة عجز.', 'Every penny balances. Your deadlines are in deficit.'],
  economics: ['حافظ تكلفة الفرصة البديلة، وسايب الأصلية تعدّي.', 'You can define opportunity cost while the opportunity leaves.'],
  law: ['بتلاقي ثغرة في أي قانون، وماشفتش الشرط اللي بالخط العريض.', 'You find loopholes in any law, and missed the rule in bold.'],
  politics: ['بتتفاوض باسم دول في نموذج المحاكاة، وبتخاف من شباك الشؤون.', 'You negotiate for whole countries in the simulation, and fear one office window.'],
  languages: ['بتترجم شكسبير، ومش {لاقي|لاقية} كلمة تبدأ بيها الـCV.', 'You translate Shakespeare and cannot find the first word of your CV.'],
  media: ['الخبر بيطلع منك في دقيقة، وتقديمك «عاجل» من شهر.', 'You break news in a minute. Your application has been "breaking" for a month.'],
  psychology: ['بتحلل الناس كلها، إلا سبب التأجيل بتاعك.', 'You can analyse everyone except the one who keeps postponing.'],
  sociology: ['فاهم المجتمع كله، إلا طابور شؤون الطلبة.', 'You understand all of society, except the queue at student affairs.'],
  education: ['بتصحّح ٤٠ كراسة في ليلة، ومحدش صحّح الـCV بتاعك.', 'You mark forty notebooks a night, and nobody has marked your CV.'],
  archaeology: ['بتلاقي حاجات تايهة من ٤٠٠٠ سنة، ومش {لاقي|لاقية} بيان الدرجات.', 'You find things lost for 4,000 years, and cannot find your transcript.'],
  'arts-design': ['غيّرت الفونت ٣٠ مرة، والملف لسه اسمه final_final_2.', 'Thirty fonts later, the file is still called final_final_2.'],
  tourism: ['بتسفّر الناس كلها، وإنت لسه {واقف|واقفة} في الموقف.', 'You send everyone travelling, and you are still at the station.'],
  other: ['تخصصك مش في القايمة. حتى إحنا مش عارفين نحفّل على إيه.', 'Your major is not on our list. Even we do not know where to start.'],
};

const ago = (n, lang) => (lang === 'en' ? `${n} days` : n <= 10 ? `${digits(n)} أيام` : `${digits(n)} يوم`);
const digits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const left = (n, lang) => (n <= 0 ? (lang === 'ar' ? 'ساعات' : 'Hours') : n === 1 ? (lang === 'ar' ? 'يوم' : 'One day') : n === 2 && lang === 'ar' ? 'يومين' : ago(n, lang));

/** Each: when it fits, then what to say in three heats per language, the way out, and where it leads. Most pressing first. */
const JOKES = [
  { id: 'deadline', when: (f) => f.next,
    ar: (f) => [`فاضل ${left(f.next.days, 'ar')} على ${f.next.city.ar}، وإنت هنا بيتحفّل عليك.`, `${f.next.city.ar} فاضلها ${left(f.next.days, 'ar')}. والورق؟ «بكرة أكيد».`, `فاضل ${left(f.next.days, 'ar')} على ${f.next.city.ar}. التأجيل عندك موهبة، ياريت كان عليه منحة.`],
    en: (f) => [`${left(f.next.days, 'en')} left for ${f.next.city.en}, and you are here getting roasted.`, `${f.next.city.en} closes soon: ${left(f.next.days, 'en').toLowerCase()}. And the papers? "Tomorrow, for sure."`, `${left(f.next.days, 'en')} to ${f.next.city.en}. You postpone so well there should be a scholarship for it.`],
    tip: ['اقفل الحفلة دي وافتح الورقة الناقصة. دلوقتي.', 'Close this roast and open the missing paper. Now.'], to: (f) => `#/check/${f.next.id}` },
  { id: 'rejected', when: (f) => f.stages.includes('rejected'),
    ar: () => Array(3).fill('رفضوك مرة؟ أنا اترفضت من ٣ خطوط قبل ما أمسك الخط ده. سلامتك.'), en: () => Array(3).fill('One rejection? Three lines turned me down before I got this one. Hold on.'),
    tip: ['ابعت للي بعدها النهارده، وإنت لسه {متغاظ|متغاظة}.', 'Send the next one today, while you are still annoyed.'], to: () => '#/station' },
  { id: 'accepted', when: (f) => f.stages.includes('accepted'),
    ar: () => ['اتقبلت ولسه بتدخل هنا؟ روح جهّز الشنطة.', 'اتقبلت وجاي يتحفّل عليك؟ ده تواضع ولا فراغ؟', 'اتقبلت! خلاص مش لاقي حاجة أقولها، وده بيضايقني.'], en: () => ['Accepted and still here? Go and pack.', 'Accepted, and you came for a roast. Is that modesty or free time?', 'You got in. I have nothing on you, and I hate that.'],
    tip: ['ابدأ بالفيزا النهارده، دي أطول ورقة.', 'Start the visa today. It is the slowest paper of all.'], to: () => '#/trips' },
  { id: 'ready', when: (f) => f.ready,
    ar: (f) => [`ورق «${f.ready.city.ar}» كامل. مستني إيه؟ زفّة؟`, 'الورق كله تمام وماقدّمتش. خايف يقبلوك؟', 'ورقك كامل، وإنت اللي {ناقص|ناقصة}.'], en: (f) => [`${f.ready.city.en}: papers complete. Waiting for a parade?`, 'Everything is ready and nothing is sent. Afraid they will say yes?', 'Your papers are complete. You are what is missing.'],
    tip: ['الزرار اسمه «قدّم». دوسة واحدة.', 'The button is called Apply. One press.'], to: (f) => `#/check/${f.ready.id}` },
  { id: 'cv', when: (f) => !f.papers.cv,
    ar: () => ['الـCV بتاعك فين؟ نسيته في البيت؟', 'من غير CV؟ يعني الخطة «اسألوا عليّا في المنطقة»؟', 'من غير CV إنت إشاعة.'], en: () => ['Where is your CV? Did you leave it at home?', 'No CV? So the plan is "ask about me in the neighbourhood"?', 'Without a CV you are a rumour.'],
    tip: ['صفحة واحدة تكفي: دراستك، و٣ حاجات عملتها، ولغاتك.', 'One page is enough: your studies, three things you did, your languages.'], to: () => '#/card' },
  { id: 'passport', when: (f) => !f.papers.passport,
    ar: () => ['عايز تسافر من غير جواز؟ التبّاع نفسه معاه جواز.', 'بتدوّر على رحلة لليابان، ومعاك كارنيه الكلية بس.', 'من غير جواز، أبعد محطة ليك هي آخر خط المترو.'], en: () => ['Travelling without a passport? Even the conductor has one.', 'You are browsing Japan with a student ID.', 'Without a passport, the furthest you go is the last metro stop.'],
    tip: ['ابدأ في الجواز النهارده. لو التقديم مش عايزه، السفر عايزه.', 'Start the passport today. The form may not need it. The trip will.'], to: () => '#/card' },
  { id: 'letters', when: (f) => !f.papers.letters,
    ar: () => ['ولا جواب توصية؟ ابدأ بصباح الخير لدكتور واحد.', 'لو طلبت التوصية النهارده، الدكتور هيقول: مين؟', 'الدكتور يعرف الكرسي الفاضي بتاعك أكتر ما يعرفك.'], en: () => ['No letters yet? Start by saying good morning to one professor.', 'Ask for a letter today and the professor will say: who?', 'Your professor remembers your empty chair better than you.'],
    tip: ['اطلبه قبل الميعاد بشهر، وابعت معاه الـCV ودرجتك في المادة.', 'Ask a month ahead, and attach your CV and your mark in the course.'], to: () => '#/trips' },
  { id: 'unsent', when: (f) => f.saved >= 2 && !f.sent,
    ar: (f) => [`حافظ ${digits(f.saved)} رحلات ومابعتش ولا واحدة. دي رحلات ولا طوابع؟`, `${digits(f.saved)} محفوظين وصفر مبعوتين. إنت فاتح موقف لحسابك.`, 'العربيات اللي حفظتها راحت وجت، وإنت لسه بتفكّر.'], en: (f) => [`${f.saved} saved, none sent. Are these trips or stamps?`, `${f.saved} saved, zero sent. You are running a station of your own.`, 'The buses you saved have left and come back. You are still thinking.'],
    tip: ['اختار واحدة بس وابعتها الأسبوع ده. الباقي يستنى.', 'Pick one and send it this week. The rest can wait.'], to: () => '#/trips' },
  { id: 'watching', when: (f) => !f.saved,
    ar: () => ['بقالك شوية في الموقف ومابتركبش.', 'ولا رحلة محفوظة. ده موقف، مش معرض عربيات.', 'إنت مش {راكب|راكبة}، إنت {مفتش|مفتشة} مواقف.'], en: () => ['You have been standing in the station and not getting on.', 'Not one ride saved. This is a station, not a car show.', 'You are not a passenger. You are a station inspector.'],
    tip: ['احفظ اتنين بس: واحدة مضمونة وواحدة حلم.', 'Save just two: a safe one and a dream.'], to: () => '#/station' },
  { id: 'early', when: (f) => f.early,
    ar: () => ['لسه في أول الكلية وبتدوّر على ماجستير؟ طب خلّص السكشن.', 'عايز ماجستير برّه، وإنت لسه بتسأل المدرج فين.', 'بتدوّر على ماجستير، ولسه بتكتب للمعيد Dear Sir.'], en: () => ['Just started, and shopping for a master\'s? Finish the tutorial first.', 'You want a master\'s abroad, and you still ask where the lecture hall is.', 'Shopping for a master\'s, and still writing Dear Sir to the teaching assistant.'],
    tip: ['التدريب الصيفي هو أول الطريق ده. ابدأ بيه.', 'A summer internship is where that road starts.'], to: () => '#/station' },
  { id: 'leaving', when: (f) => f.leaving,
    ar: () => ['هتتخرج قريب، وورقك لسه في الحضانة.', 'فاضل على التخرج شهور، وعلى أول ورقة سنين.', 'حفلة التخرج ليها ميعاد، وورقك مالوش.'], en: () => ['You graduate soon. Your papers are still in nursery.', 'Months to graduation, and years to the first paper.', 'Your graduation party has a date. Your papers do not.'],
    tip: ['اطلب بيان الدرجات وإنت لسه جوه الكلية. بعدها المشوار أطول.', 'Get your transcript while you are still inside. It takes longer after.'], to: () => '#/trips' },
  { id: 'grades', when: (f) => f.noGrades,
    ar: () => ['درجاتك مش مكتوبة. مفاجأة يعني؟', 'كتبت كل حاجة إلا المعدل. قلنا يمكن زعلان منك.', 'خانة الدرجات فاضية، وساكتة سكوت مريب.'], en: () => ['No grades on your card. Is it a surprise?', 'You filled in everything except your GPA. Does it know?', 'The grades box is empty, and suspiciously quiet.'],
    tip: ['اكتبه زي ما هو. فيه برامج مابتسألش عليه أصلًا.', 'Write it as it is. Some programmes never ask.'], to: () => '#/card/gpa' },
  { id: 'english', when: (f) => f.noEnglish,
    ar: () => ['لغة واحدة؟ أنا بعدّ الأجرة بتلاتة.', 'هتلف العالم بـ«تمام» و«ماشي»؟', 'الإنجليزي عندك وقف عند The boy is eating the apple.'], en: () => ['One language? I count fares in three.', 'Around the world on "okay" and a thumbs up?', 'Your English stopped at "the boy is eating the apple".'],
    tip: ['لو بتفهم إنجليزي ضيفه في الكارنيه، هيفتحلك رحلات.', 'If you understand English, add it to your card. It opens rides.'], to: () => '#/card/languages' },
  { id: 'away', when: (f) => f.away >= 14,
    ar: (f) => [`غايب بقالك ${ago(f.away, 'ar')}. قلنا سافرت.`, `غبت ${ago(f.away, 'ar')} ورجعت بنفس الورق.`, `غبت ${ago(f.away, 'ar')}. فيه عربيات اتصنعت واتباعت في الوقت ده.`], en: (f) => [`${f.away} days away. We thought you had left.`, `Back after ${f.away} days with the same papers.`, `${f.away} days away. Buses were built and sold in that time.`],
    tip: ['شوف اللي وصل وإنت غايب.', 'See what arrived while you were away.'], to: () => '#/arrivals' },
  { id: 'picky', when: (f) => f.hidden >= 5,
    ar: (f) => [`خبّيت ${digits(f.hidden)} رحلات. مفيش حاجة عاجباك؟`, `خبّيت ${digits(f.hidden)}. بتنقّي منحة ولا بطيخة؟`, `خبّيت ${digits(f.hidden)}. شوية كمان وتخبّي الموقف كله.`], en: (f) => [`${f.hidden} rides hidden. Nothing good enough?`, `${f.hidden} hidden. Choosing a scholarship or a watermelon?`, `${f.hidden} hidden. A few more and you hide the whole station.`],
    tip: ['ارجع لواحدة خبّيتها واقرا شروطها تاني.', 'Go back to one you hid and read its rules again.'], to: () => '#/station' },
  { id: 'clean', when: (f) => f.saved === 1 || f.sent > 0,
    ar: () => ['{ماشي|ماشية} صح ومش {سايبلي|سايبالي} حاجة أقولها. ده تعسّف.', 'مش لاقي عليك غلطة. قلقتني.', 'أنا بدوّرلك على عيب من ساعة. كمّل كده وهقعد من غير شغل.'], en: () => ['You are doing it right and leaving me nothing to say. Unfair.', 'I cannot find a mistake. That worries me.', 'An hour looking for a flaw. Keep this up and I am out of work.'],
    tip: ['ابعت لصاحبك اللي لسه مأجّل. الحفلة دي ليه هو.', 'Send this to the friend who keeps postponing. They need it more.'], to: () => '#/trips' },
];
const CLOSE = [
  ['بهزّر معاك. إنت وصلت الموقف، وناس كتير لسه مستنية بكرة.', 'Only joking. You came to the station. Many people are still starting tomorrow.'],
  ['تقّلنا عليك شوية. اشرب شاي، وكمّل ورقك.', 'We went a bit hard. Have some tea, then finish your papers.'],
  ['زعلت؟ قدّم، وابعتلنا صورة من هناك.', 'Upset? Apply, and send us a picture from there.'],
];

function factsOf({ card, mine, results, filters, since, today }) {
  const entries = Object.entries(mine).filter(([, m]) => m.saved);
  const stages = entries.map(([, m]) => stageOf(m));
  const kept = results.filter((r) => mine[r.programme.id]?.saved && stageOf(mine[r.programme.id]) === 'papers' && !r.gone);
  const next = kept.filter((r) => r.programme.deadline && r.verdict !== 'on').map((r) => ({ id: r.programme.id, city: r.programme.city, days: daysLeft(r.programme.deadline, today) })).filter((x) => x.days >= 0 && x.days <= 21).sort((a, b) => a.days - b.days)[0];
  const ready = kept.find((r) => r.verdict === 'on')?.programme;
  const papers = card.papers ?? {};
  const have = ['cv', 'transcript', 'passport'].filter((k) => papers[k]).length + (papers.letters ? 1 : 0);
  return {
    papers, stages, next, ready, saved: entries.length, sent: stages.filter((s) => s !== 'papers').length, hidden: Object.values(mine).filter((m) => m.hidden).length,
    early: card.level === 'bachelor' && card.year <= 2 && (filters?.kinds ?? []).includes('masters') && !(filters?.kinds ?? []).includes('internship'), leaving: ['bachelor', 'master'].includes(card.level) && Boolean(card.finish) && Number(card.finish) <= today.getFullYear() + 1 && have < 2,
    noGrades: !card.gpa, noEnglish: Boolean(card.languages?.length) && !card.languages.includes('en'), away: since ? Math.floor((today - Date.parse(since)) / 86400e3) : 0,
  };
}

/** @returns { open, lines: [{ id, text, tip, to }], close } the same for the same turn, so a redraw never changes the joke */
export function roast({ card, mine = {}, results, filters, since, today = new Date(), lang, her, heat = 1, turn = 0 }) {
  const f = factsOf({ card, mine, results, filters, since, today });
  const say = (s) => { const one = s.replace(/\{([^|{}]*)\|([^{}]*)\}/g, her ? '$2' : '$1'); return lang === 'ar' && her ? forHer(one) : one; };
  const both = ([ar, en]) => say(lang === 'ar' ? ar : en);
  const fits = JOKES.filter((j) => j.when(f));
  const urgent = fits.filter((j) => ['deadline', 'rejected', 'accepted', 'ready'].includes(j.id));
  const rest = fits.filter((j) => !urgent.includes(j));
  const line = [...urgent, ...rest];
  const many = Math.min(3, line.length);
  const from = line.length > 3 ? (turn * 3) % line.length : 0;
  return {
    open: both(MAJOR[card.major] ?? MAJOR.other),
    lines: Array.from({ length: many }, (_, i) => line[(from + i) % line.length]).map((j) => ({ id: j.id, text: say(j[lang](f)[heat - 1]), tip: both(j.tip), to: j.to(f) })),
    close: both(CLOSE[heat - 1]),
  };
}
