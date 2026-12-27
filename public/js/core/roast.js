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
  medicine: ['بتحفظ ٢٠٦ عضمة، وناسي تطلب جواب توصية واحد.', 'You memorised 206 bones but forgot one recommendation letter.'],
  dentistry: ['بتقول للناس افتحوا بقكم، وإنت مش عارف تفتح ملف الـPDF.', 'You tell people to open wide all day. Now try it with the PDF.'],
  pharmacy: ['بتقرا خط الدكاترة كله، وشروط مكتوبة كمبيوتر وقفت معاك؟', "You can read doctors' handwriting, but typed instructions are where you draw the line?"],
  nursing: ['نبطشية ١٢ ساعة عادي، وصفحة CV واحدة تقول {تعبان|تعبانة}؟', "Twelve-hour shift? No problem. One-page CV? Suddenly you're exhausted."],
  physiotherapy: ['بتعدل ضهر الناس كلها، وإنت {قاعد|قاعدة} على اللاب زي الجمبري.', "You fix everyone's posture while sitting at your laptop like a shrimp."],
  'medical-lab': ['نتيجة التحليل بتطلع في ساعة، ونتيجة قرارك بقالها سنة.', 'Blood results in an hour. This decision? Still pending after a year.'],
  'public-health': ['عندك خطة لوباء عالمي، وماعندكش خطة ليوم الحد.', 'You have a plan for the next pandemic but not for this Sunday.'],
  vet: ['القطط بتفهمك من أول نظرة. لجنة القبول محتاجة CV.', 'Cats get you instantly. Admissions still needs a CV.'],
  biology: ['الخلية بتنقسم في يوم، وإنت في نفس الصفحة من أسبوع.', "A cell divides in a day. You've been on this page for a week."],
  biochemistry: ['حافظ دورة كريبس كلها، ودورة الـCV بتاعك واقفة في أول خطوة.', 'You know the whole Krebs cycle by heart, yet your CV is stuck at step one.'],
  biotech: ['بتعدّل جينات، ومش عايز تعدّل تاريخ في الـCV.', 'You can edit genes, but updating one date on your CV is too much.'],
  chemistry: ['كل تفاعل ليه عامل حفّاز. الظاهر إن بتاعك هو آخر يوم.', 'Every reaction needs a catalyst. Yours is apparently panic.'],
  physics: ['بتشرح الزمن عند أينشتاين، والديدلاين لسه بيفاجئك.', 'You understand spacetime, and deadlines still catch you by surprise.'],
  maths: ['بتثبت نظرية في ٣ صفحات، والخطاب الشخصي سطر واحد: أنا {شاطر|شاطرة}.', 'Three pages to prove a theorem. One line in your personal statement: "I\'m good at maths."'],
  statistics: ['إنت بالذات عارف احتمال القبول من غير تقديم: صفر.', 'You of all people should know the odds of getting in without applying.'],
  geology: ['متعود تستنى مليون سنة. التقديم بيقفل يوم الحد.', 'You think in millions of years. Applications close on Sunday.'],
  environment: ['بتنقذ الكوكب، وفولدر التنزيلات عندك كارثة بيئية.', "You're out here saving the planet while your downloads folder is a natural disaster."],
  'electrical-eng': ['بتوصّل كهربا لمدينة، ومش عارف توصّل ورقة لشؤون الطلبة.', "You could power a whole city, but you can't get one form to student affairs."],
  'mechanical-eng': ['بتصمم مواتير، وموتورك إنت مابيقومش قبل الساعة ٢.', "You design engines. Yours doesn't start before 2 pm."],
  'computer-eng': ['بتبني معالج، ومش عارف تعالج فورم من ٣ صفحات.', "You build processors but can't process a three-page form."],
  'civil-eng': ['الكوبري في ميعاده، والـCV لسه على المحارة.', 'Your bridges are on schedule. Your CV is still under construction.'],
  architecture: ['٣ أيام من غير نوم عشان ماكيت، ومفيش ساعة للتقديم.', "Three all-nighters for a model, and you can't spare an hour for a form."],
  'chemical-eng': ['بتقطّر البترول، والتقديم بتاعك لسه خام.', 'You refine crude oil. Your application is still pretty crude.'],
  'biomedical-eng': ['بتعمل قلب صناعي، وقلبك بيقف قدام زرار Submit.', 'You build artificial hearts, and yours stops the second you see a submit button.'],
  'industrial-eng': ['شغلتك تقليل وقت الإنتاج، وبقالك أسبوع بتسمّي ملف.', 'Your whole degree is about saving time. You spent a week naming a file.'],
  'materials-eng': ['بتقيس الحديد يستحمل قد إيه. ليلة الديدلاين هتقيسك إنت.', 'You test how much stress steel can take. Deadline night is about to test you.'],
  cs: ['عندك ٤٧ مشروع على GitHub، و٤٦ منهم اسمهم test.', 'You\'ve got 47 projects on GitHub, and 46 of them are called "test".'],
  'ai-data': ['علّمت موديل يعرف القطة من الكلب، وإنت لسه مش عارف عايز إيه.', "You taught a model to tell cats from dogs, but you still can't tell what you want."],
  'information-systems': ['بتنظّم بيانات شركة، وورقك إنت في New Folder (3).', 'You organise data for whole companies. Your own documents live in New Folder (3).'],
  bioinformatics: ['نص بيولوجي ونص كود، وكل نص سايبها على التاني.', 'Half biologist, half coder, and each half is waiting for the other to apply.'],
  agriculture: ['اللي يزرع يحصد، واللي مايقدّمش يتفرّج على صور صحابه.', "You reap what you sow. So far, you've sown nothing."],
  'food-science': ['عارف تاريخ صلاحية كل حاجة، إلا جوازك.', 'You know the expiry date of everything except your own passport.'],
  business: ['عندك خطة خمسية، ومفيش خطة للأسبوع الجاي.', "You've got a five-year plan and absolutely nothing for next week."],
  accounting: ['الميزانية مظبوطة بالمليم، ومواعيدك عاملة عجز.', 'Your books always balance. Your deadlines are deep in the red.'],
  economics: ['حافظ تكلفة الفرصة البديلة، وسايب الأصلية تعدّي.', 'You can define opportunity cost while the opportunity drives away.'],
  law: ['بتلاقي ثغرة في أي قانون، وماشفتش الشرط اللي بالخط العريض.', 'You can find a loophole in any law, but you missed the rule in bold.'],
  politics: ['بتتفاوض باسم دول في نموذج المحاكاة، وبتخاف من شباك الشؤون.', 'You negotiate for entire countries at Model UN, but the student affairs window scares you.'],
  languages: ['بتترجم شكسبير، ومش {لاقي|لاقية} كلمة تبدأ بيها الـCV.', "You can translate Shakespeare but can't find the first word of your CV."],
  media: ['الخبر بيطلع منك في دقيقة، وتقديمك «عاجل» من شهر.', 'You break news in a minute. Your application has been "breaking" for a month.'],
  psychology: ['بتحلل الناس كلها، إلا سبب التأجيل بتاعك.', 'You can analyse anyone except the person who keeps putting this off.'],
  sociology: ['فاهم المجتمع كله، إلا طابور شؤون الطلبة.', 'You understand all of society except the queue at student affairs.'],
  education: ['بتصحّح ٤٠ كراسة في ليلة، ومحدش صحّح الـCV بتاعك.', "You mark forty assignments a night, and nobody's ever checked your CV."],
  archaeology: ['بتلاقي حاجات تايهة من ٤٠٠٠ سنة، ومش {لاقي|لاقية} بيان الدرجات.', 'You find things that have been lost for 4,000 years. Your transcript is still missing.'],
  'arts-design': ['غيّرت الفونت ٣٠ مرة، والملف لسه اسمه final_final_2.', 'Thirty fonts later, the file is still called final_final_2.'],
  tourism: ['بتسفّر الناس كلها، وإنت لسه {واقف|واقفة} في الموقف.', "You plan trips for everyone else, and you're still standing at the station."],
  other: ['تخصصك مش في القايمة. حتى إحنا مش عارفين نحفّل على إيه.', "Your major isn't even on our list. We don't know where to begin with you."],
};

const ago = (n, lang) => (lang === 'en' ? `${n} days` : n <= 10 ? `${digits(n)} أيام` : `${digits(n)} يوم`);
const digits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const left = (n, lang) => (n <= 0 ? (lang === 'ar' ? 'ساعات' : 'Hours') : n === 1 ? (lang === 'ar' ? 'يوم' : 'One day') : n === 2 && lang === 'ar' ? 'يومين' : ago(n, lang));

/** Each: when it fits, then what to say in three heats per language, the way out, and where it leads. Most pressing first. */
const JOKES = [
  { id: 'deadline', when: (f) => f.next,
    ar: (f) => [`فاضل ${left(f.next.days, 'ar')} على ${f.next.city.ar}، وإنت هنا بيتحفّل عليك.`, `${f.next.city.ar} فاضلها ${left(f.next.days, 'ar')}. والورق؟ «بكرة أكيد».`, `فاضل ${left(f.next.days, 'ar')} على ${f.next.city.ar}. التأجيل عندك موهبة، ياريت كان عليه منحة.`],
    en: (f) => [`${left(f.next.days, 'en')} left for ${f.next.city.en}, and you're here getting roasted.`, `${f.next.city.en} closes in ${left(f.next.days, 'en').toLowerCase()}. And your documents? "I'll do it tomorrow."`, `${left(f.next.days, 'en')} left for ${f.next.city.en}. If procrastinating came with a scholarship, you'd be fully funded.`],
    tip: ['اقفل الحفلة دي وافتح الورقة الناقصة. دلوقتي.', "Close this and sort out the document you're missing. Yes, now."], to: (f) => `#/check/${f.next.id}` },
  { id: 'rejected', when: (f) => f.stages.includes('rejected'),
    ar: () => Array(3).fill('رفضوك مرة؟ أنا اترفضت من ٣ خطوط قبل ما أمسك الخط ده. سلامتك.'), en: () => Array(3).fill("One rejection? Three bus lines turned me down before I got this one. You'll be fine."),
    tip: ['ابعت للي بعدها النهارده، وإنت لسه {متغاظ|متغاظة}.', "Send the next one today, while you're still annoyed."], to: () => '#/station' },
  { id: 'accepted', when: (f) => f.stages.includes('accepted'),
    ar: () => ['اتقبلت ولسه بتدخل هنا؟ روح جهّز الشنطة.', 'اتقبلت وجاي يتحفّل عليك؟ ده تواضع ولا فراغ؟', 'اتقبلت! خلاص مش لاقي حاجة أقولها، وده بيضايقني.'], en: () => ["You got in and you're still here? Go pack.", "You got in and came back for a roast? Humble, or just bored?", "You got in. I've got nothing on you, and I hate it."],
    tip: ['ابدأ بالفيزا النهارده، دي أطول ورقة.', 'Start your visa today. Nothing takes longer.'], to: () => '#/trips' },
  { id: 'ready', when: (f) => f.ready,
    ar: (f) => [`ورق «${f.ready.city.ar}» كامل. مستني إيه؟ زفّة؟`, 'الورق كله تمام وماقدّمتش. خايف يقبلوك؟', 'ورقك كامل، وإنت اللي {ناقص|ناقصة}.'], en: (f) => [`Everything's ready for ${f.ready.city.en}. What are you waiting for, a parade?`, "Everything's ready and you still haven't applied. Scared they'll say yes?", "You've got every document they want. The only thing missing is you."],
    tip: ['الزرار اسمه «قدّم». دوسة واحدة.', "The button says Apply. It's one tap."], to: (f) => `#/check/${f.ready.id}` },
  { id: 'cv', when: (f) => !f.papers.cv,
    ar: () => ['الـCV بتاعك فين؟ نسيته في البيت؟', 'من غير CV؟ يعني الخطة «اسألوا عليّا في المنطقة»؟', 'من غير CV إنت إشاعة.'], en: () => ["Where's your CV? Did the dog eat it?", 'No CV? So the plan is just "trust me, bro"?', "Without a CV, you're basically a rumour."],
    tip: ['صفحة واحدة تكفي: دراستك، و٣ حاجات عملتها، ولغاتك.', "One page is plenty: your degree, three things you've done and your languages."], to: () => '#/card' },
  { id: 'passport', when: (f) => !f.papers.passport,
    ar: () => ['عايز تسافر من غير جواز؟ التبّاع نفسه معاه جواز.', 'بتدوّر على رحلة لليابان، ومعاك كارنيه الكلية بس.', 'من غير جواز، أبعد محطة ليك هي آخر خط المترو.'], en: () => ['Travelling without a passport? Even I have one, and my bus goes in circles.', "You're planning a trip to Japan with a student ID.", "Without a passport, the furthest you're going is the last metro stop."],
    tip: ['ابدأ في الجواز النهارده. لو التقديم مش عايزه، السفر عايزه.', 'Apply for your passport today. The form might not ask for it, but the airport will.'], to: () => '#/card' },
  { id: 'letters', when: (f) => !f.papers.letters,
    ar: () => ['ولا جواب توصية؟ ابدأ بصباح الخير لدكتور واحد.', 'لو طلبت التوصية النهارده، الدكتور هيقول: مين؟', 'الدكتور يعرف الكرسي الفاضي بتاعك أكتر ما يعرفك.'], en: () => ['No recommendation letters? Start by saying hi to one professor.', 'Ask for a letter today and your professor will say, "Sorry, who?"', 'Your professor knows your empty chair better than they know you.'],
    tip: ['اطلبه قبل الميعاد بشهر، وابعت معاه الـCV ودرجتك في المادة.', 'Ask a month ahead, and send your CV and the grade you got in their class.'], to: () => '#/trips' },
  { id: 'unsent', when: (f) => f.saved >= 2 && !f.sent,
    ar: (f) => [`حافظ ${digits(f.saved)} رحلات ومابعتش ولا واحدة. دي رحلات ولا طوابع؟`, `${digits(f.saved)} محفوظين وصفر مبعوتين. إنت فاتح موقف لحسابك.`, 'العربيات اللي حفظتها راحت وجت، وإنت لسه بتفكّر.'], en: (f) => [`${f.saved} saved, none sent. Are you applying or collecting them?`, `${f.saved} saved, zero sent. At this point you're running your own station.`, "The buses you saved have left, done the whole route and come back. You're still thinking."],
    tip: ['اختار واحدة بس وابعتها الأسبوع ده. الباقي يستنى.', 'Pick one and apply this week. The rest can wait.'], to: () => '#/trips' },
  { id: 'watching', when: (f) => !f.saved,
    ar: () => ['بقالك شوية في الموقف ومابتركبش.', 'ولا رحلة محفوظة. ده موقف، مش معرض عربيات.', 'إنت مش {راكب|راكبة}، إنت {مفتش|مفتشة} مواقف.'], en: () => ["You've been standing here a while. You know the buses move, right?", 'Not a single ride saved. This is a station, not a car show.', "You're not a passenger. You're a bus inspector."],
    tip: ['احفظ اتنين بس: واحدة مضمونة وواحدة حلم.', 'Save just two: one safe bet and one dream.'], to: () => '#/station' },
  { id: 'early', when: (f) => f.early,
    ar: () => ['لسه في أول الكلية وبتدوّر على ماجستير؟ طب خلّص السكشن.', 'عايز ماجستير برّه، وإنت لسه بتسأل المدرج فين.', 'بتدوّر على ماجستير، ولسه بتكتب للمعيد Dear Sir.'], en: () => ["You just got here and you're already looking at master's degrees? Finish the tutorial first.", "You want a master's abroad, and you still can't find the lecture hall.", "Looking at master's degrees while still emailing your TA \"Dear Sir\"."],
    tip: ['التدريب الصيفي هو أول الطريق ده. ابدأ بيه.', 'Start with a summer internship. It leads the same way.'], to: () => '#/station' },
  { id: 'leaving', when: (f) => f.leaving,
    ar: () => ['هتتخرج قريب، وورقك لسه في الحضانة.', 'فاضل على التخرج شهور، وعلى أول ورقة سنين.', 'حفلة التخرج ليها ميعاد، وورقك مالوش.'], en: () => ["You're about to graduate. Your paperwork is still in kindergarten.", 'Graduation is months away. Your first document, at this rate, is years away.', "Your graduation party has a date, a venue and a playlist. Your documents have nothing."],
    tip: ['اطلب بيان الدرجات وإنت لسه جوه الكلية. بعدها المشوار أطول.', "Get your transcript while you're still a student. It's a much longer trip afterwards."], to: () => '#/trips' },
  { id: 'grades', when: (f) => f.noGrades,
    ar: () => ['درجاتك مش مكتوبة. مفاجأة يعني؟', 'كتبت كل حاجة إلا المعدل. قلنا يمكن زعلان منك.', 'خانة الدرجات فاضية، وساكتة سكوت مريب.'], en: () => ['No grades on your profile. Saving it as a surprise?', 'You filled in everything except your GPA. Are you two not speaking?', 'The grades box is empty. Suspiciously empty.'],
    tip: ['اكتبه زي ما هو. فيه برامج مابتسألش عليه أصلًا.', 'Just put it in. Some programmes never even ask.'], to: () => '#/card/gpa' },
  { id: 'english', when: (f) => f.noEnglish,
    ar: () => ['لغة واحدة؟ أنا بعدّ الأجرة بتلاتة.', 'هتلف العالم بـ«تمام» و«ماشي»؟', 'الإنجليزي عندك وقف عند The boy is eating the apple.'], en: () => ['One language? I collect fares in three.', 'Planning to travel the world on "okay" and a thumbs up?', 'Your English retired at "the boy is eating the apple".'],
    tip: ['لو بتفهم إنجليزي ضيفه في الكارنيه، هيفتحلك رحلات.', "If you can get by in English, add it to your profile. You'll see more rides."], to: () => '#/card/languages' },
  { id: 'away', when: (f) => f.away >= 14,
    ar: (f) => [`غايب بقالك ${ago(f.away, 'ar')}. قلنا سافرت.`, `غبت ${ago(f.away, 'ar')} ورجعت بنفس الورق.`, `غبت ${ago(f.away, 'ar')}. فيه عربيات اتصنعت واتباعت في الوقت ده.`], en: (f) => [`Gone for ${f.away} days. We thought you'd made it out.`, `${f.away} days later, and you're back with the exact same documents.`, `${f.away} days. People have built entire buses in less time.`],
    tip: ['شوف اللي وصل وإنت غايب.', 'See what you missed.'], to: () => '#/arrivals' },
  { id: 'picky', when: (f) => f.hidden >= 5,
    ar: (f) => [`خبّيت ${digits(f.hidden)} رحلات. مفيش حاجة عاجباك؟`, `خبّيت ${digits(f.hidden)}. بتنقّي منحة ولا بطيخة؟`, `خبّيت ${digits(f.hidden)}. شوية كمان وتخبّي الموقف كله.`], en: (f) => [`${f.hidden} rides hidden. Nothing good enough for you?`, `${f.hidden} hidden. Are you choosing a scholarship or a wedding venue?`, `${f.hidden} hidden. A few more and there won't be a station left.`],
    tip: ['ارجع لواحدة خبّيتها واقرا شروطها تاني.', 'Go back to one you hid and give it a proper read.'], to: () => '#/station' },
  { id: 'clean', when: (f) => f.saved === 1 || f.sent > 0,
    ar: () => ['{ماشي|ماشية} صح ومش {سايبلي|سايبالي} حاجة أقولها. ده تعسّف.', 'مش لاقي عليك غلطة. قلقتني.', 'أنا بدوّرلك على عيب من ساعة. كمّل كده وهقعد من غير شغل.'], en: () => ["You're doing everything right and I have no material. Rude.", "I can't find anything wrong. I don't like it.", "I've been looking for a flaw for an hour. Keep this up and I'm out of a job."],
    tip: ['ابعت لصاحبك اللي لسه مأجّل. الحفلة دي ليه هو.', 'Send this to the friend who keeps putting it off. They need it more than you.'], to: () => '#/trips' },
];
const CLOSE = [
  ['بهزّر معاك. إنت وصلت الموقف، وناس كتير لسه مستنية بكرة.', 'Just kidding. You showed up. Plenty of people are still "starting tomorrow".'],
  ['تقّلنا عليك شوية. اشرب شاي، وكمّل ورقك.', 'Okay, that was a bit much. Have some tea, then finish your documents.'],
  ['زعلت؟ قدّم، وابعتلنا صورة من هناك.', 'Offended? Good. Apply, get in and send us a photo.'],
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
