# Internships, exchanges, Egyptian training grants, paid work from home, and volunteering.
# python tools/data/students_work.py public/data/programmes.json
import sys
from ride import *
b = Book()
ANY = lambda s, src="main": R("note", q(s, src), id="any-major", text=T("مفتوح لأي تخصص", "Open to any major"))
YEAR = lambda s: T("على طول السنة", "All year")
EGYPTIAN = lambda s, src="main": R("country", q(s, src), of="nationality", text=T("جنسيتك مصرية", "You're an Egyptian citizen"), **{"in": ["EG"]})
FULLTIME = lambda s, src="main": R("confirm", q(s, src), id="fulltime", text=T("تقدر تتفرغ لها بالكامل", "You can do it full-time"), why=T("التدريب محتاج تفرغ كامل", "The training is full-time"))

# ---- Exchanges between students' unions
F = "https://www.ifmsa-egypt.org.eg/exchange/"
b.add("ifmsa-exchange", "internship", T("مستشفيات حوالين العالم", "Hospitals around the world"), T("٤ أسابيع في مستشفى برّه لطلبة الطب", "Four weeks in a hospital abroad, for medical students"), T("تبادل طلبة الطب", "IFMSA-Egypt Exchange"), "IFMSA-Egypt", None, "health",
    F, {"main": F}, (None, q("All exchanges last for four weeks, and are handled on a bilateral basis.")), T("٤ أسابيع", "Four weeks"),
    [R("country", q("Any medical student studying at a Faculty of Medicine in Egypt"), of="study", text=T("بتدرس طب في مصر", "You're studying medicine in Egypt"), why=T("لطلبة كليات الطب في مصر بس", "Only for faculties of medicine in Egypt"), **{"in": ["EG"]}),
     level("Any medical student studying at a Faculty of Medicine in Egypt", ["bachelor"]),
     major("Any medical student studying at a Faculty of Medicine in Egypt", "طب بشري", "Medicine", ["medicine"]),
     R("note", q("It constitutes 60% of the total score"), id="exam", text=T("فيه امتحان إنجليزي ومعلومات طبية، ومقابلة", "There is an exam in English and medicine, then an interview"))],
    [THEM("السكن عليهم", "Lodging is included", "as well as lodging, accommodation and often a social program"), SILENT(), SILENT()],
    how=T("كل كلية ليها لجنة تبادل، والميعاد بيتعلن عندها.", "Every faculty has an exchange committee that announces its own dates."), wants=[WANT("volunteering", "Have participated in extracurricular or teamwork activities."), WANT("languages", "English language skills.")])

SE = "https://www.ipsf.org/about-sep"
b.add("ipsf-sep", "internship", T("صيدليات ومعامل حوالين العالم", "Pharmacies and labs around the world"), T("تدريب صيدلة برّه مع طلبة زيك", "A pharmacy placement abroad, run by students"), T("تبادل طلبة الصيدلة", "IPSF Student Exchange"), "IPSF", None, "health",
    SE, {"main": SE, "faq": "https://www.ipsf.org/faq"}, (None, q("Most of the associations have different deadlines set", "faq")), T("حسب المكان", "Depends on the placement"),
    [level("Pharmacy students and recent graduates who belong to an IPSF Member Organisation", ["bachelor"], graduateMonths=48),
     major("Pharmacy students and recent graduates", "صيدلة", "Pharmacy", ["pharmacy"]),
     R("confirm", q("Pharmacy students and recent graduates who belong to an IPSF Member Organisation can apply for SEP through their association."), id="member", text=T("عضو في اتحاد طلبة صيدلة تابع ليهم", "You're a member of one of their pharmacy students' associations"), why=T("التقديم عن طريق الاتحاد", "You apply through the association"), who=T("مسؤول التبادل في الاتحاد", "The association's exchange officer"))],
    [PART("ساعات المضيف بيوفره", "Sometimes from the host", "The host may also provide room, board and/or pocket money"), SILENT(), PART("ساعات أكل أو مصروف جيب", "Sometimes food or pocket money", "The host may also provide room, board and/or pocket money")])

I = "https://www.iads-web.org/exchange-board"
b.add("iads-exchange", "internship", T("عيادات حوالين العالم", "Clinics around the world"), T("تبادل عيادات لطلبة الأسنان", "Clinic exchanges for dental students"), T("تبادل طلبة الأسنان", "IADS Clinical Exchange"), "IADS", None, "health",
    I, {"main": I}, (None, q("International Clinical Exchange Programs (ICEP)")), T("حسب المكان", "Depends on the placement"),
    [level("designed to offer students and young dentists hands-on experience in diverse healthcare environments", ["bachelor"], ask=["graduate", "master"]),
     major("a stellar opportunity for Dental Students to broaden their horizons", "طب أسنان", "Dentistry", ["dentistry"])],
    [SILENT(), SILENT(), SILENT()])

V = "https://ivsa.org/our-events/ivsa-exchange-program"
b.add("ivsa-exchange", "internship", T("عيادات ومزارع حوالين العالم", "Clinics and farms around the world"), T("تبادل لطلبة الطب البيطري", "Exchanges for veterinary students"), T("تبادل طلبة البيطري", "IVSA Exchange"), "IVSA", None, "farm",
    V, {"main": V}, (None, q("exchange programs that span several weeks")), T("كام أسبوع", "Several weeks"),
    [level("Every year, veterinary students from all corners of the globe", ["bachelor"]),
     major("Every year, veterinary students from all corners of the globe", "طب بيطري", "Veterinary medicine", ["vet"])],
    [SILENT(), SILENT(), SILENT()])

A = "https://iaeste.org/"
b.add("iaeste", "internship", T("مصانع ومعامل في ٨٠ بلد", "Factories and labs around the world"), T("تدريب بمرتب برّه، وفيه مكتب في مصر", "Paid placements abroad, with an office in Egypt"), T("تدريب أياستي", "IAESTE Internships"), "IAESTE", None, "un",
    A + "students", {"main": A + "how-it-works", "students": A + "students", "where": A + "countries"}, (None, q("On the map below select the country of your studies and get in touch with the IAESTE committee there", "where")), T("من شهر ونص لسنة", "From six weeks to a year"),
    [level("You must be currently enrolled or a recent graduate (up to one year) on a Bachelor's, Master's degree or PhD at the time of application.", ["bachelor", "master", "phd"], graduateMonths=12),
     R("note", dict(OURS), id="technical", text=T("أغلب الأماكن هندسة وعلوم وحاسبات", "Most placements are in engineering, science and computing"))],
    [SILENT("students"), SILENT("students"), THEM("تدريب بمرتب", "The placements are paid", "Paid on-site internships enable students to gain valuable professional experience", "students")],
    how=T("كلّم مكتب مصر من صفحة البلاد، هو اللي بيرشّحك.", "Find the Egypt committee on their countries page and get in touch. They nominate you."), wants=[WANT("skills", "IAESTE interns solve business and research challenges in real work environments", "students")])

# ---- International bodies
W = "https://www.wipo.int/en/web/working-at-wipo/internship-program"
b.add("wipo-internship", "internship", T("جنيف", "Geneva"), T("تدريب الملكية الفكرية، ومعاه مرتب وتذكرة", "Intellectual property, with a salary and a flight"), T("تدريب الويبو", "WIPO Internship"), "WIPO", "CH", "un",
    W, {"main": W}, (None, q("WIPO offers internship opportunities between 2 and 12 months to students")), T("من شهرين لسنة", "2 to 12 months"),
    [level("Holders of a first-level degree (bachelor's degree) obtained within the last two years prior to the internship application date", ["bachelor", "master"], graduateMonths=24),
     R("year", q("Undergraduate students in their third or fourth year of study"), min=3),
     R("language", q("Professional (written and spoken) knowledge of English and/or French."), anyOf=["en", "fr"])],
    [PAY("من المرتب", "You cover it from your stipend"), PART("لحد ١٥٠٠ فرنك لأهل البلاد النامية", "Up to CHF 1,500 for nationals of developing countries", "Reimbursement of travel expenses (roundtrip) of up to 1,500 Swiss francs"), THEM("من ١٦٤٥ فرنك في الشهر", "From CHF 1,645 a month", "A monthly stipend intended to contribute towards the cost of lodging, board and local transportation of 1,645 Swiss francs.")])

E = "https://www.iaea.org/about/employment/internships"
b.add("iaea-internship", "internship", T("فيينا", "Vienna"), T("تدريب الطاقة الذرية بمرتب", "The atomic energy agency, with a stipend"), T("تدريب وكالة الطاقة الذرية", "IAEA Internship"), "IAEA", "AT", "vienna",
    E, {"main": E}, (None, q("Applicants must complete an online job application form for a specific internship opportunity")), T("من ٣ شهور لسنة", "3 months to a year"),
    [R("age", q("Be at least 20 years of age"), min=20),
     R("yearsDone", q("Have completed at least three years of full-time studies at a university"), min=3),
     level("May apply up to one year after the completion of a bachelor's, master's, or doctorate degree.", ["bachelor", "master", "phd"], graduateMonths=12),
     R("language", q("A working (oral and written) knowledge of English is essential."), anyOf=["en"]),
     R("confirm", q("an online job application form for a specific internship opportunity"), id="vacancy", text=T("لقيت إعلان تدريب مناسب عندهم", "You've found an internship notice that fits you"), why=T("كل تدريب ليه إعلان", "Each internship has its own notice"))],
    [PAY("من المصروف", "You cover it from your stipend"), YOU("عليك", "You pay", "The interns are responsible for their own travel expenses"), THEM("١٤٥٠ يورو في الشهر", "€1,450 a month", "The IAEA provides a stipend to interns working full-time at a rate of €1450 per month.")],
    [P("form", "Applicants must complete an online job application form"), LETTERS(2, "They must also include two signed letters of recommendation.", note=T("موقّعة", "Signed"))], blocked=True)

U = "https://jobs.itu.int/content/Internships/?locale=en_GB"
b.add("itu-internship", "internship", T("جنيف", "Geneva"), T("تدريب الاتصالات في الأمم المتحدة", "The UN's telecoms agency"), T("تدريب اتحاد الاتصالات", "ITU Internship"), "ITU", "CH", "un",
    U, {"main": U}, (None, q("The ITU is always looking for talented, motivated, and enthusiastic interns")), T("حسب المكان", "Depends on the placement"),
    [R("age", q("Under 30 years of age"), max=29),
     level("Enrolled in an undergraduate, graduate, or post-graduate programme; or a recent graduate (within six months of the internship)", ["bachelor", "master", "phd"], graduateMonths=6),
     R("note", q("A citizen of a Member State of ITU"), id="member-state", text=T("لمواطني الدول الأعضاء، ومصر منهم", "For citizens of member states, and Egypt is one"))],
    [SILENT(), SILENT(), SILENT()], [P("cv", "Able to provide your CV"), P("enrolment", "Able to provide a copy of your university enrolment or graduate certificate")])

N = "https://careers.unesco.org/content/Internship-Programme/?locale=en_GB"
b.add("unesco-internship", "internship", T("باريس ومكاتب تانية", "Paris and other offices"), T("تدريب ثقافة وتعليم وعلوم، من غير مرتب", "Culture, education and science (unpaid)"), T("تدريب اليونسكو", "UNESCO Internship"), "UNESCO", None, "heritage",
    N, {"main": N}, (None, q("Please note that you are applying to become part of the pool of intern candidates")), T("حسب المكان", "Depends on the placement"),
    [R("age", q("You must be at least 20 years old to apply."), min=20),
     level("You should have finished your Bachelor’s, Master's or PhD degree within the last 12 months", ["bachelor", "master", "phd"], graduateMonths=12),
     R("year", q("You should be currently enrolled AND on the 3rd (third) year or final year of your Bachelor's degree"), min=3),
     R("language", q("You should have an excellent command, both written and spoken, of English or French."), anyOf=["en", "fr"])],
    [YOU("عليك", "You pay", "You must arrange and finance your travel"), YOU("عليك", "You pay", "You must arrange and finance your travel"), YOU("من غير مرتب", "Unpaid", "UNESCO does not remunerate interns.")])

O = "https://www.fao.org/employment/young-talent-programme/"
b.add("fao-internship", "internship", T("روما والقاهرة وغيرهم", "Rome, Cairo and more"), T("تدريب الأغذية والزراعة، والعربي بيتحسب", "Food and farming, where Arabic is a plus"), T("تدريب الفاو", "FAO Internship"), "FAO", None, "food",
    O + "internship-programme/en", {"main": O + "internship-programme/en"}, (None, q("The duration of an internship assignment is between 3 and 11 months.")), T("من ٣ لـ١١ شهر", "3 to 11 months"),
    [R("age", q("candidates should be aged between 21 and 30 at the start of their internship"), min=21, max=30),
     level("candidates must be students enrolled in an under-graduate or graduate degree programme", ["bachelor", "master", "phd"], ask=["graduate", "mastered"]),
     R("language", q("working knowledge of at least one FAO official language (English, French, Spanish, Arabic, Chinese or Russian)"), anyOf=["ar", "en", "fr", "es"]),
     R("confirm", q("candidates should have appropriate residence or immigration status in the country of assignment"), id="residence", text=T("ليك إقامة في بلد التدريب", "You have the right to live in the country where the placement is"), why=T("محتاج إقامة هناك. مكتب القاهرة أسهل", "You need the right to live there. Cairo is easier"))],
    [SILENT(), SILENT(), SILENT()], [P("motivation", "enclosing a motivation letter")])

L = "https://jobs.ilo.org/content/Internships/?locale=en_GB"
b.add("ilo-internship", "internship", T("جنيف والقاهرة وغيرهم", "Geneva, Cairo and more"), T("تدريب العمل الدولي لآخر سنة ماجستير", "The labour agency, for final-year master's students"), T("تدريب منظمة العمل", "ILO Internship"), "ILO", None, "un",
    L, {"main": L}, (None, q("twice a year, normally in April and October")), T("من ٣ لـ٦ شهور", "Three to six months"),
    [level("you must be enrolled in the last year of a graduate degree (Master or equivalent)", ["master", "phd"], ask=["mastered"]),
     R("language", q("a working knowledge of at least one of the ILO's working languages (English, French or Spanish)"), anyOf=["en", "fr", "es"])],
    [YOU("عليك", "You pay", "are the sole responsibility of the intern or his/her sponsoring institution"), YOU("عليك", "You pay", "are the sole responsibility of the intern or his/her sponsoring institution"), THEM("مصروف لو مفيش جهة بتدعمك", "A stipend if nobody else supports you", "a stipend to cover basic subsistence costs is paid by the ILO")],
    opens="2027-04-01", calls=[["2027-04-01", None]], window=T("مرتين في السنة: أبريل وأكتوبر", "Twice a year: April and October"))

G = "https://www.wto.org/english/thewto_e/vacan_e/iypp_e.htm"
b.add("wto-internship", "internship", T("جنيف", "Geneva"), T("تدريب التجارة العالمية بمصروف يومي", "World trade, with a daily allowance"), T("تدريب التجارة العالمية", "WTO Internship"), "WTO", "CH", "un",
    G, {"main": G}, (None, q("A roster of suitable candidates is maintained from which interns are selected.")), T("لحد ٦ شهور", "Up to six months"),
    [level("The WTO Internship Programme provides an opportunity for post-graduate students and recent graduates", ["master", "phd"], ask=["mastered"]),
     R("confirm", q("have completed his/her undergraduate studies in a relevant discipline"), id="one-year", text=T("خلّصت سنة على الأقل من الماجستير", "You've finished at least one year of your master's"), why=T("محتاجين سنة ماجستير خلصانة", "You need to have finished one year of a master's")),
     major("have completed his/her undergraduate studies in a relevant discipline", "اقتصاد أو قانون أو سياسة أو قريب منهم", "Economics, law, politics or a related field", ["economics", "law", "politics"], ["business", "accounting", "media", "statistics", "languages", "agriculture"], other="ask")],
    [SILENT(), YOU("عليك", "You pay", "Travel expenses to and from Geneva cannot be paid by the WTO"), THEM("٦٠ فرنك في اليوم", "CHF 60 a day", "Interns receive a daily allowance of CHF 60")])

# ---- Training grants inside Egypt
DG = "https://www.digilians.gov.eg/"
b.add("digilians", "internship", T("العاصمة الجديدة", "Egypt's new capital"), T("منحة تكنولوجيا مجانية، والسكن عليهم", "Free tech training with housing"), T("الرواد الرقميون", "Digilians"), "MCIT", "EG", "home",
    DG, {"main": DG + "trainingSystem", "home": DG}, (None, q("تم فتح باب التسجيل فى الدورة الثالثة للرواد الرقميون", "home")), T("من ٤ شهور لسنة، حسب البرنامج", "Four months to a year, depending on the programme"),
    [EGYPTIAN("أن يكون المتقدم مصري الجنسية."),
     R("age", q("أن تتراوح سنوات عمره بين 18 و32 عاماً."), min=18, max=32),
     R("degree", q("التقديم في هذه المرحلة من المبادرة قاصر فقط على الخريجين وطلاب السنة النهائية بالمعاهد والجامعات."), need="bachelor", by="2027-09-30", text=T("خريج، أو في آخر سنة", "You've graduated, or you're in your final year")),
     FULLTIME("يلتزم المقبولون بالمبادرة بالتفرغ الكامل للدراسة والإقامة الكاملة"),
     R("note", q("اجتياز المتقدم الكشف الطبي والكشف الرياضي والمقابلة الشخصية"), id="tests", text=T("فيه امتحان إنجليزي وذكاء وتخصص، وكشف طبي ورياضي", "Tests in English, IQ and your field, then a medical and fitness check")),
     R("note", q("يشترط على حميع المتقدمين من الذكور، تقديم شهادة التجنيد"), id="service", text=T("الولاد محتاجين ورقة موقفهم من التجنيد", "Men need proof of their military service status"))],
    [THEM("سكن كامل مدة البرنامج", "Full housing for the whole programme", "والإقامة الكاملة بالأكاديمية العسكرية المصرية"), SILENT(), SILENT()],
    [P("diploma", "أصل شهادة التخرج وآخر مؤهل حصل عليه المتقدم"), P("english-proof", "أصل شهادة TOEFL أوIELTS إن وجد", optional=True)], blocked=True, added="2026-12-25",
    how=T("التسجيل على موقعهم بس، ومجاني.", "Only register on their official site. It's free."), wants=[WANT("skills", "اجتياز المتقدم اختبارات القبول (English, IQ, Technical)")])

IT = "https://ititic.zohodesk.com/portal/en/kb/articles/9monthtraining"
b.add("iti-nine", "internship", T("القرية الذكية وفروع المحافظات", "Smart Village and branches"), T("٩ شهور برمجة وتصميم، منحة كاملة", "Nine months of tech training, completely free"), T("منحة ITI", "ITI 9-Month Scholarship"), "ITI", "EG", "home",
    "https://iti.gov.eg/iti/programs/details/9M", {"main": IT}, (None, q("يبدا التقديم للمنحة في النصف الثاني من شهر يوليو من كل عام")), T("٩ شهور", "Nine months"),
    [level("لخريجي الجامعات المصرية المختارة في غضون خمس سنوات تقويمية من تخرجهم", ["mastered"], ask=["master"], graduateMonths=60),
     R("confirm", q("ان يكون من خريجي الجامعات المصرية او ما يعادلها"), id="egypt-degree", text=T("شهادتك من جامعة مصرية أو معادلة ليها", "Your degree is Egyptian or recognised as equivalent"), why=T("لخريجي الجامعات المصرية", "For graduates of Egyptian universities")),
     R("confirm", q("ان يكون حاصلا علي تقدير عام جيد علي الأقل"), id="grade-good", text=T("تقديرك العام جيد أو أعلى، أو هتدخل رسم وألعاب", "Your overall grade is \"Good\" or higher, or you're choosing art and games"), why=T("محتاجين تقدير جيد", "You need an overall grade of \"Good\""))],
    [SILENT(), SILENT(), SILENT(), dict(who="them", text=T("منحة كاملة", "A full scholarship"), **q("كمنحة كاملة من قبل وزارة الاتصالات وتكنولوجيا المعلومات"))],
    [P("diploma", "صورة المؤهل"), P("photo", "الصورة الشخصية")], opens="2027-07-16", calls=[["2027-07-16", None]], window=T("النص التاني من يوليو كل سنة", "The second half of July, every year"), blocked=True)

DP = "https://depi.gov.eg/content/home"
b.add("depi", "internship", T("مصر وأونلاين", "Egypt and online"), T("تدريب رقمي مجاني جنب الدراسة", "Free digital training alongside your studies"), T("رواد مصر الرقمية", "Digital Egypt Pioneers"), "MCIT", "EG", "home",
    DP, {"main": DP, "guide": "https://depi.gov.eg/StaticContent/Guidance"}, (None, q("ترقبوا فتح باب التسجيل لمبادرة رواد مصر الرقمية الدورة السادسة")), T("حسب المسار", "By track"),
    [R("confirm", q("لتدريب الشباب المصري مجاناً على المهارات الرقمية"), id="rules", text=T("شروط الدورة الجديدة نزلت وماشية عليك", "The new round's rules are out, and you meet them"), why=T("شروط الدورة السادسة لسه ما اتكتبتش", "The rules for round six aren't out yet")),
     R("note", q("يمكنك اختيار مسار وظيفي واحد فقط في مرحلة التسجيل", "guide"), id="one-track", text=T("بتختار مسار واحد، والامتحان ٤٥ دقيقة مرة واحدة", "You choose one track, and you only get one go at the 45-minute test"))],
    [SILENT(), SILENT(), SILENT(), dict(who="them", text=T("مجاني", "Free"), **q("لتدريب الشباب المصري مجاناً على المهارات الرقمية"))],
    opens="2027-01-15", calls=[["2027-01-15", None]], window=T("الدورة السادسة قربت تفتح. تابع موقعهم", "Round six opens soon. Keep an eye on their site"), blocked=True)

# ---- Paid work on open source, from home
S = "https://developers.google.com/open-source/gsoc/"
b.add("gsoc", "internship", T("من بيتك", "From home"), T("صيف برمجة مع مشاريع مفتوحة، وبفلوس", "A paid summer of coding for open-source projects"), T("صيف جوجل للكود", "Google Summer of Code"), "Google", None, "home",
    "https://summerofcode.withgoogle.com/", {"main": S + "faq?hl=en", "money": S + "help/student-stipends?hl=en", "dates": S + "timeline?hl=en"},
    ("2027-03-30T18:00:00+00:00", q("GSoC contributor application deadline", "dates")), T("١٢ أسبوع أو أكتر، من البيت", "12 weeks or more, from home"),
    [R("age", q("18+ years old at registration"), min=18),
     R("note", q("Student or Open source beginner"), id="beginner", text=T("طالب، أو لسه بادئ في المشاريع المفتوحة", "A student, or new to open source")),
     R("confirm", q("Eligible to work in your country of residence"), id="coding", text=T("بتعرف تبرمج وتقدر تقرا كود ناس تانية", "You can code and read other people's code"), why=T("الشغل كله كود", "All of the work is code"))],
    [NONE(), NONE(), THEM("من ٧٥٠ لـ٦٦٠٠ دولار، حسب البلد والمشروع", "USD 750 to 6,600, by country and project", "There is a minimum (750 USD) and maximum (1650 USD) stipend amount.", "money")],
    [P("proposal", "Submitting PRs without prior communication will likely result in automatic rejection", note=T("كلّم المشروع الأول، وبعدين اكتب الخطة", "Talk to the project first, then write the plan"))],
    opens="2027-03-15", wants=[WANT("coding", "receive a stipend for completing a coding project"), WANT("projects", "Personal or class projects")])

OR = "https://www.outreachy.org/"
b.add("outreachy", "internship", T("من بيتك", "From home"), T("٣ شهور شغل مفتوح بـ٧٠٠٠ دولار", "Three months of open source for $7,000"), T("أوتريتشي", "Outreachy"), "Outreachy", None, "home",
    OR + "apply/", {"main": OR + "apply/eligibility/", "home": OR, "guide": OR + "docs/applicant/"}, (None, q("Intern applications are accepted from early August to mid August", "home")), T("٣ شهور، ٣٠ ساعة في الأسبوع", "Three months, 30 hours a week"),
    [R("age", q("You must be 18 years of age or older"), min=18),
     R("confirm", q("We invite anyone from any background who faces under-representation, systemic bias, or discrimination in the technology industry of their country to apply."), id="under", text=T("أنت من فئة قليلة أو مظلومة في شغل التكنولوجيا في بلدك", "You belong to a group that's underrepresented or treated unfairly in your country's tech industry"), why=T("المنحة معمولة للناس دي", "The programme is made for them")),
     FULLTIME("You must be available for a full-time internship.")],
    [NONE(), NONE(), THEM("٧٠٠٠ دولار في المدة كلها", "USD 7,000 in all", "Interns are paid a stipend of $7,000 USD for the three month internship.", "guide")],
    opens="2027-02-01", calls=[["2027-02-01", "2027-02-20"], ["2027-08-01", "2027-08-20"]], window=T("مرتين في السنة: فبراير وأغسطس", "Twice a year: February and August"), wants=[WANT("coding", "Outreachy provides internships to work open source.", "guide")])

ML = "https://fellowship.mlh.com/"
b.add("mlh-fellowship", "internship", T("من بيتك", "From home"), T("١٢ أسبوع برمجة مع فريق، ومصروف", "Twelve weeks of team coding, with a stipend"), T("زمالة MLH", "MLH Fellowship"), "Major League Hacking", None, "home",
    ML, {"main": ML}, (None, q("Apply today to be considered for our upcoming start dates.")), T("١٢ أسبوع", "12 weeks"),
    [R("confirm", q("learn to collaborate on real open source projects with peers and engineers from top companies"), id="coding", text=T("بتعرف تبرمج ومعاك كود يتشاف", "You can code, and you have work to show for it"), why=T("بيختاروا على الكود اللي بتوريه", "They choose people based on their code"))],
    [NONE(), NONE(), THEM("مصروف، والمبلغ مش مكتوب", "A stipend, but they don't say how much", "We offer fellows an educational stipend")], wants=[WANT("coding", "Contribute to projects that people depend on"), WANT("projects", "Contribute to projects that people depend on")])

# ---- Volunteering
RC = "https://www.egyptianrc.org/en/volunteer"
b.add("egyptian-red-crescent", "volunteer", T("كل محافظات مصر", "Every governorate in Egypt"), T("إسعاف وإغاثة، وشهادة معترف بيها برّه", "First aid and relief work, with an internationally recognised certificate"), T("الهلال الأحمر المصري", "Egyptian Red Crescent"), "Egyptian Red Crescent", "EG", "health",
    "https://ercvolunteers.org/", {"main": RC}, (None, q("You can apply to become a volunteer by registering on the ERC electronic Volunteer Management System.")), T("على قد وقتك", "As much time as you can give"),
    [R("age", q("Volunteers must be older than 16 years"), min=17), ANY("Anyone can volunteer at the ERC, regardless of academic degree or specialization.")],
    [NONE(), SILENT(), SILENT()], [P("form", "Volunteer Form"), P("photo", "A personal photo (4X6)")],
    how=T("قريب من بيتك أو عن طريق جامعتك.", "Near your home, or through your university."))

RS = "https://resala.org/volunteering"
b.add("resala", "volunteer", T("فروع في كل المحافظات", "Branches across Egypt"), T("إطعام ومحو أمية ودروس تقوية", "Food aid, literacy classes and lessons for children"), T("جمعية رسالة", "Resala"), "Resala", "EG", "children",
    RS, {"main": RS}, (None, q("قم بتعبئة بيناتك فى الحقول التالية وسوف يتم الاتصال بك في اقرب وقت")), T("على قد وقتك", "As much time as you can give"),
    [R("note", dict(OURS), id="branch", text=T("اختار الفرع القريب منك والنشاط اللي تحبه", "Choose a branch near you and the work you'd like to do"))],
    [NONE(), SILENT(), SILENT()], [P("form", "طلب التطوع في جمعية رسالة")])

LM = "https://www.lifemakers.org/vol-become"
b.add("life-makers", "volunteer", T("مصر", "Egypt"), T("تعليم وصحة وتمكين شباب", "Education, health and youth work"), T("صناع الحياة", "Life Makers Egypt"), "Life Makers", "EG", "children",
    LM, {"main": LM}, (None, q("لو حابب تبدأ رحلتك التطوعية وتكون جزءًا من التغيير")), T("على قد وقتك", "As much time as you can give"),
    [R("note", dict(OURS), id="certificate", text=T("اسأل عن شهادة بعدد ساعات التطوع. هتنفعك في ورقك", "Ask for a certificate of your hours. It'll help your applications"))],
    [NONE(), SILENT(), SILENT()], [P("form", "ملئ الاستمارة")])

b.add("fao-volunteer", "volunteer", T("القاهرة وروما وغيرهم", "Cairo, Rome and more"), T("تطوّع مع الأغذية والزراعة من ١٨ سنة", "Volunteer with the UN's food agency from age 18"), T("متطوعين الفاو", "FAO Volunteer Programme"), "FAO", None, "farm",
    O + "volunteer-programme/en", {"main": O + "volunteer-programme/en"}, (None, q("Interested candidates should apply on-line through the career portal enclosing a motivation letter")), T("حسب المكان", "Depends on the placement"),
    [R("age", q("candidates must be aged 18 or older"), min=18),
     R("language", q("candidates must have working knowledge of at least one FAO official language"), anyOf=["ar", "en", "fr", "es"]),
     R("confirm", q("candidates should have appropriate residence or immigration status in the country of assignment"), id="residence", text=T("ليك إقامة في بلد المكان", "You have the right to live in the country where the role is"), why=T("محتاج إقامة هناك. القاهرة أسهل", "You need the right to live there. Cairo is easier"))],
    [SILENT(), SILENT(), SILENT()], [P("motivation", "enclosing a motivation letter")])

if __name__ == "__main__":
    b.save(sys.argv[1])
