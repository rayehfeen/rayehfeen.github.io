# Research places for students: python tools/data/students_research.py public/data/programmes.json
import sys
from ride import *
b = Book()

O = "https://openlab.cern/"
b.add("cern-openlab", "research", T("جنيف", "Geneva"), T("٩ أسابيع حاسبات وذكاء اصطناعي في سيرن", "Nine weeks of computing and AI at CERN"), T("صيف سيرن للحاسبات", "CERN openlab Summer Students"), "CERN", "CH", "alps",
    O + "cern-openlab-summer-student-programme", {"main": O + "cern-openlab-summer-student-programme", "faq": O + "faqs-summer-student-programme/", "jobs": "https://careers.cern/jobs/cern-openlab-summer-student-programme-2027/"},
    ("2027-01-21T23:59:00+01:00", q("Before 21/01/2027 at 23:59 (Geneva Time)", "jobs")), T("٩ أسابيع، من ٢١ أو ٢٨ يونيو", "Nine weeks, from 21 or 28 June"),
    [level("You are a Bachelor’s or Master’s student (not a PhD candidate)", ["bachelor", "master"], "jobs"),
     R("yearsDone", q("you have completed at least 6 semesters (3 academic years) of full-time university studies", "jobs"), min=3, by="2027-06-21"),
     major("Are you a B.Sc. or M.Sc. student in computer science, mathematics, engineering, or physics?", "حاسبات أو رياضة أو هندسة أو فيزيا", "Computing, maths, engineering or physics", COMP + ENG + ["maths", "physics"], ["statistics", "bioinformatics"]),
     R("language", q("You have a good knowledge of English.", "jobs"), anyOf=["en"]),
     R("note", q("You remain enrolled as a full-time student for the full duration", "jobs"), id="enrolled", text=T("تفضل مقيّد في جامعتك طول الصيف", "Stay enrolled at your university all summer"))],
    [YOU("بيساعدوك تلاقي سكن", "They help you find a room", "Assistance to find accommodation"), THEM("مبلغ ثابت للسفر", "A fixed travel allowance", "Travel allowance on a lump sum basis at the end of your stay"), THEM("٩٤ فرنك في اليوم", "CHF 94 a day", "94 CHF per calendar day")],
    [P("cv", "CV in English"), P("transcript", "A copy of your most recent official academic transcript"), LETTERS(1, "An academic reference letter (dated less than 12 months).", note=T("تاريخه أقل من سنة", "Less than a year old")), P("motivation", "Motivation letter with an indication of the preferred area of work.")],
    wants=[WANT("coding", "Do you have a strong computing profile?"), WANT("projects", "These students work on cutting-edge projects with our collaborators")])

C = "https://www.cshl.edu/education/undergraduate-research-program/"
b.add("cshl-urp", "research", T("نيويورك", "New York"), T("٩ أسابيع في معمل بيولوجي، والسكن والأكل عليهم", "Nine weeks in a biology lab, room and food covered"), T("صيف معمل كولد سبرنج هاربور", "Cold Spring Harbor Summer Research"), "Cold Spring Harbor Laboratory", "US", "lab",
    C, {"main": C}, ("2027-01-15T23:59:00-08:00", q("is January 15 at 11:59 pm (23:59) Pacific Standard Time")), T("من ٧ يونيو لـ٧ أغسطس", "7 June to 7 August"),
    [level("Current sophomores and juniors are eligible.", ["bachelor"]),
     R("confirm", q("Current sophomores and juniors are eligible."), id="middle-years", text=T("لسه قدامك سنة دراسة على الأقل بعد الصيف", "You'll still have at least a year of study left after the summer"), why=T("بياخدوا سنة تانية وتالتة في نظام الأربع سنين", "They take second and third-year students on four-year degrees"), who=T("شؤون الطلبة", "Student affairs")),
     major("provides an opportunity for undergraduate scientists from around the world", "بيولوجي وعلوم قريبة منها", "Biology and related sciences", LIFE + ["ai-data", "cs", "statistics", "maths", "chemistry"], HEALTH + ["physics", "biomedical-eng", "agriculture", "psychology"])],
    [THEM("كبائن جوه المعمل", "Cabins on campus", "Room and board expenses are covered."), SILENT(), THEM("٧٠٠٠ دولار", "USD 7,000", "Students receive a stipend of $7,000.")],
    [P("form", "complete an URP application form with a personal statement online"), P("statement", "complete an URP application form with a personal statement online"), LETTERS(2, "including letters of recommendation", note=T("بيوصل من الدكتور قبل الميعاد", "Sent by your professor before the deadline"))],
    start="2027-06-07", end="2027-08-07", wants=[WANT("research", "conduct first-rate research"), WANT("coding", "train students to analyze and visualize biological data in Python")])

H = "https://www.hzdr.de/db/Cms?"
b.add("hzdr-summer", "research", T("دريسدن", "Dresden"), T("٨ أسابيع بحث، والسكن ومعظم التذكرة عليهم", "Eight weeks of research, with a room and money towards your flight"), T("صيف مركز دريسدن للأبحاث", "HZDR Summer Student Program"), "HZDR", "DE", "lab",
    H + "pNid=2519&pOid=34387", {"main": H + "pNid=2519&pOid=34387", "faq": H + "pOid=70775&pNid=2519"},
    (None, q("Registration opens in November and closes in the final weeks of January.", "faq")), T("٨ أسابيع بين يوليو وسبتمبر", "Eight weeks between July and September"),
    [level("You must have valid university enrollment or official admission to continue your studies", ["bachelor", "master"], "faq"),
     R("yearsDone", q("by 30 September 2027, you must have completed at least three years of university study in total", "faq"), min=3, by="2027-09-30"),
     major("enrolled to study natural sciences, life sciences, medicine, engineering, or related fields", "علوم أو طب أو هندسة أو حاسبات", "Science, medicine, engineering or computing", HARD + LIFE + ENG + COMP + HEALTH, FARM + ["architecture"]),
     R("gpa", q("grades below 2 do not meet the requirements of the HZDR", "faq"), min=2, scale=4),
     R("language", q("You must be able to communicate effectively in English for scientific purposes.", "faq"), anyOf=["en"])],
    [THEM("أوضة لوحدك في بيت الضيوف", "A single room in the guesthouse", "including booking and paying for a single room at TU Dresden’s International Guesthouse", "faq"), PART("بيرجعوا لحد ٦٠٠ يورو من التذكرة", "They refund up to €600 of your ticket", "The reimbursement is limited to €200 for round trips within the EU and €600 for round trips from countries outside the EU.", "faq"), THEM("حوالي ١٤٤٠ يورو في المدة كلها", "About €1,440 for the whole stay", "For the full eight-week internship (+/- 56 days), you will receive approximately €1,440.", "faq")],
    [P("cv", "Please put a note in the CV before upload", "faq"), P("transcript", "yes, please include as much information as possible", "faq"), LETTERS(1, "Without a valid letter of recommendation we will not consider your application.", "faq", note=T("جديد، ومبعوت قبل الميعاد", "A recent one, sent before the deadline")), P("enrolment", "either a certificate of enrollment covering the required period", "faq")],
    calls=[["2026-11-20", "2027-01-24"]], window=T("لآخر يناير. اليوم مكتوب عندهم", "Until late January. The exact date is on their page"), wants=[WANT("research", "join our research teams and contribute to their projects")])

W = "https://www.whoi.edu/what-we-do/educate/undergraduate-programs/summer-student-fellowship/"
b.add("whoi-summer", "research", T("وودز هول", "Woods Hole"), T("صيف كامل في أبحاث البحر", "A whole summer of ocean research"), T("زمالة صيف وودز هول", "Woods Hole Summer Student Fellowship"), "WHOI", "US", "redsea",
    W, {"main": W, "faq": W + "ssf-faqs/"}, ("2027-02-01T23:59:00-05:00", q("February 1, 2027 (11:59 PM EST).", "faq")), T("من ١٠ لـ١٢ أسبوع في الصيف", "Ten to twelve weeks in summer"),
    [level("must have completed their Junior undergraduate coursework by the start of the program", ["bachelor"], "faq"),
     R("yearsDone", q("must have completed their Junior undergraduate coursework by the start of the program", "faq"), min=3, by="2027-06-01"),
     R("confirm", q("Students who will graduate before the fellowship begins are not eligible to apply.", "faq"), id="not-graduating", text=T("مش هتتخرج قبل الصيف ده", "You won't graduate before this summer"), why=T("اللي يتخرج قبلها مش مقبول", "You can't take part if you graduate before it starts"), who=T("شؤون الطلبة", "Student affairs")),
     major("getting hands-on oceanographic research experience and working with world-class scientists and engineers", "علوم أو هندسة ليها علاقة بالبحر", "Science or engineering related to the ocean", HARD + LIFE + ["mechanical-eng", "electrical-eng", "computer-eng", "civil-eng"] + COMP, ["agriculture", "chemical-eng", "materials-eng", "vet"])],
    [SILENT("faq"), PART("لحد ٧٤٠ دولار، والتذكرة من مصر أغلى", "Up to USD 740, which won't cover a flight from Egypt", "A travel allowance of up to $740 is also provided.", "faq"), THEM("٧٤٣ دولار في الأسبوع، وبيتخصم منهم ضريبة ١٤٪", "USD 743 a week, minus 14% tax", "The stipend for the summer of 2027 is $743 per week.", "faq")],
    [P("cv", "submit a resume/CV, unofficial transcripts, and two references", "faq"), P("transcript", "submit a resume/CV, unofficial transcripts, and two references", "faq"), LETTERS(2, "submit a resume/CV, unofficial transcripts, and two references", "faq"), P("essay", "answer short essay questions regarding research interests and goals", "faq")],
    wants=[WANT("research", "should therefore mention specific research interests whenever possible", "faq")])

S = "https://www.psi.ch/en/summerstudents"
b.add("psi-summer", "research", T("فيليجن", "Villigen"), T("صيف في معمل سويسري كبير", "A summer in a big Swiss lab"), T("صيف معهد بول شيرر", "PSI Summer Students"), "Paul Scherrer Institut", "CH", "alps",
    S, {"main": S}, ("2027-01-31T23:59:00+01:00", q("with a deadline of 31st January 2027")), T("من ٨ لـ١٢ أسبوع", "8 to 12 weeks"),
    [R("degree", q("students who are about to finish their bachelor's degree and those enrolled in a master's programme"), need="bachelor", by="2027-12-31", text=T("قربت تخلّص البكالوريوس، أو في ماجستير", "About to finish a bachelor's, or in a master's")),
     level("those enrolled in a master's programme at a university", ["bachelor", "master"]),
     major("Summer students are working on research projects within their respective PSI groups.", "علوم أو هندسة أو حاسبات", "Science, engineering or computing", ["physics", "chemistry", "maths", "environment", "geology"] + LIFE + ENG + COMP, ["medicine", "pharmacy", "medical-lab", "statistics"])],
    [SILENT(), SILENT(), THEM("فلوس تكفّي المعيشة هناك", "An allowance to cover living costs", "Financial support is provided to cover the cost of living in the area.")],
    noHour=True, start="2027-07-05", end="2027-08-27", wants=[WANT("research", "Summer students are working on research projects")])

U = "https://perimeterinstitute.ca/undergraduate-summer-programs"
b.add("perimeter-summer", "research", T("واترلو", "Waterloo"), T("أسبوعين فيزيا نظرية، والسفر والسكن عليهم", "Two weeks of theoretical physics, travel and room covered"), T("مدرسة بيريميتر الصيفية", "Perimeter Summer School"), "Perimeter Institute", "CA", "lab",
    U, {"main": U}, ("2027-01-17T23:59:00-05:00", q("Deadline: Jan 17, 2027")), T("من ١٤ لـ٢٥ يونيو، وممكن تدريب بفلوس بعدها", "14 to 25 June, possibly followed by a paid internship"),
    [R("degree", q("must plan to apply to a graduate program in physics that starts in 2028 or later"), need="bachelor", by="2028-12-31", text=T("ناوي على دراسات عليا في الفيزيا من ٢٠٢٨", "You're planning to start graduate study in physics from 2028")),
     level("Undergraduate Summer Programs", ["bachelor"]),
     major("must have some knowledge of classical mechanics and quantum mechanics before the start", "فيزيا، أو رياضة ومعاها ميكانيكا كم", "Physics, or maths with quantum mechanics", ["physics"], ["maths", "electrical-eng", "materials-eng"])],
    [THEM("سكن وأكل", "Room and food covered", "Travel support, accommodation, and food are provided"), THEM("بيساعدوا في السفر", "Travel support", "Travel support, accommodation, and food are provided"), THEM("الأكل عليهم", "Food is covered", "Travel support, accommodation, and food are provided"), dict(who="none", text=T("من غير رسوم", "No fee"), **q("There is no fee for the summer school."))],
    noHour=True, start="2027-06-14", end="2027-06-25", wants=[WANT("research", "participate in groundbreaking research")])

I = "https://tigpsip.apps.sinica.edu.tw/"
N = "https://as-dia.notion.site/TIIP-2027-Eligibility-Criteria-41d660c36c1980639903e2ead827bfff"
b.add("taiwan-tiip", "research", T("تايبيه", "Taipei"), T("صيف بحث في أكاديمية تايوان", "A summer of research at Taiwan's national academy"), T("تدريب تايوان الدولي", "Taiwan International Internship Program"), "Academia Sinica", "TW", "lab",
    I, {"main": I, "who": N}, ("2027-01-15T23:59:00+08:00", q("December 28, 2026 (00:00) – January 15, 2027 (23:59) (Taiwan Time, UTC+8)")), T("الصيف", "The summer"),
    [R("country", q("Applicants must hold non-Taiwanese citizenship", "who"), of="nationality", out=["TW"]),
     level("Students currently enrolled in a standalone Master's program", ["bachelor", "master"], "who"),
     R("degree", q("will be conferred your Bachelor's degree in 2027 or 2028", "who"), need="bachelor", by="2028-12-31", text=T("هتتخرج في ٢٠٢٧ أو ٢٠٢٨، أو في ماجستير", "Graduating in 2027 or 2028, or in a master's")),
     major("Regardless of whether your university follows a 3-year, 4-year, 5-year, 6-year, or 7-year degree system (including Medicine, Pharmacy, Dentistry, or Engineering)", "علوم أو هندسة أو طب، وفيه كمان علوم إنسانية", "Science, engineering or medicine, and some humanities", HARD + LIFE + ENG + COMP + ["medicine", "pharmacy", "dentistry"], ["nursing", "physiotherapy", "medical-lab", "public-health", "vet"] + FARM + ["economics", "politics", "sociology", "psychology", "archaeology", "languages", "law"], src="who")],
    [SILENT(), SILENT(), SILENT()], [LETTERS(2, "contact referees in advance", note=T("كلّم الدكاترة من دلوقتي", "Ask your professors now"))],
    opens="2026-12-28", wants=[WANT("research", "prepare required documents and contact referees in advance")])

T_ = "https://www.s.u-tokyo.ac.jp/en/utrip/"
b.add("utokyo-utrip", "research", T("طوكيو", "Tokyo"), T("٦ أسابيع علوم في جامعة طوكيو", "Six weeks of science at the University of Tokyo"), T("صيف علوم طوكيو", "UTRIP, University of Tokyo"), "The University of Tokyo", "JP", "tokyo",
    T_ + "apply-now/", {"main": T_ + "program/eligibility.html", "home": T_}, (None, q("The application period for UTRIP 2027 has been announced.", "home")), T("٦ أسابيع في الصيف", "Six weeks in summer"),
    [level("in a Bachelor's degree program", ["bachelor"]),
     R("yearsDone", q("in a Bachelor's degree program"), min=1, by="2027-12-20"),
     R("confirm", q("be expected to return to, at least another semester"), id="return", text=T("هترجع تكمّل ترم على الأقل بعد البرنامج", "You'll go back to university for at least one more term afterwards"), why=T("اللي خلّص دراسته مش مقبول", "They don't take people who've already graduated"), who=T("شؤون الطلبة", "Student affairs")),
     major("Be enrolled in a natural science or related field.", "علوم طبيعية أو قريب منها", "Natural science or a related field", HARD + LIFE + COMP, ENG + ["pharmacy", "agriculture", "medical-lab"])],
    [SILENT(), SILENT(), SILENT()], [P("english", "test scores of TOEFL or an equivalent English proficiency test (such as IELTS) are required")],
    opens="2027-11-20", calls=[["2027-11-20", None]], window=T("بيفتح في الشتا. دور ٢٠٢٧ قفل في ديسمبر", "Opens each winter. The 2027 round closed in December"), wants=[WANT("research", "Be enrolled in a natural science or related field.")])

E = "https://eee.epfl.ch/"
b.add("epfl-e3", "research", T("لوزان", "Lausanne"), T("شهرين أو تلاتة في معمل، ومرتب", "Two or three months in a lab, with pay"), T("صيف EPFL للهندسة والعلوم", "EPFL E3 Summer Internship"), "EPFL", "CH", "alps",
    E, {"main": E, "who": E + "selection-criteria/", "faq": E + "faq/", "money": E + "program-at-a-glance/"}, (None, q("The E3 application portal for summer 2027 is closed!")), T("من شهرين لـ٣ شهور في الصيف", "Two to three months in summer"),
    [level("You must be enrolled in a Bachelor or Master program at the time of application", ["bachelor", "master"], "who"),
     R("yearsDone", q("you must have completed at least your first two years of Bachelor at the time of the application", "faq"), min=2, by="2027-11-01"),
     major("in any field of engineering, science and technology", "هندسة أو علوم أو تكنولوجيا", "Engineering, science or technology", HARD + LIFE + ENG + COMP, ["architecture", "medicine", "pharmacy"] + FARM, src="who"),
     R("note", q("You are among the top 10% of your class with a high GPA.", "who"), id="top", text=T("بيدوّروا على أول ١٠٪ في الدفعة", "They're looking for the top 10% of the class"))],
    [PAY("من المصروف", "You cover it from your allowance", "to cover their housing and living expenses", "faq"), THEM("تذكرة اقتصادي", "An economy ticket", "Travel costs will also be covered (2nd class train ticket and low cost/economy airfare).", "money"), THEM("من ١٨٠٠ لـ٢٥٠٠ فرنك في الشهر", "CHF 1,800 to 2,500 a month", "Accepted students will receive a monthly living allowance of 1800 CHF per month", "faq")],
    [P("transcript", "you have to provide the transcripts and GPA of your two years of Bachelor", "faq"), P("statement", "Your statement of purpose reflects your ambition, career goals", "who")],
    opens="2027-09-15", calls=[["2027-09-15", None]], window=T("بيفتح في الخريف لصيف ٢٠٢٨", "Opens in autumn for summer 2028"), wants=[WANT("research", "Your application package should convince the selection committee of your excellence and passion for science.", "who")])

G = "https://summer.epfl.ch/"
b.add("epfl-cs", "research", T("لوزان", "Lausanne"), T("صيف برمجة وبحث، ومرتب وتذكرة", "A summer of coding and research, paid"), T("صيف EPFL للحاسبات", "Summer@EPFL"), "EPFL", "CH", "alps",
    G, {"main": G}, ("2027-11-28T23:59:00+01:00", q("Next Deadline: 28th November 2027")), T("شهرين أو تلاتة في الصيف", "Two or three months in summer"),
    [level("students enrolled in BSc, BTech, MSc, MTech, or equivalent programmes", ["bachelor", "master"]),
     R("yearsDone", q("applicants must be enrolled in the 2nd year Bachelor or above"), min=1, by="2027-11-28"),
     major("Computer Science, Computer Engineering, Telecommunications, or Electrical Engineering", "حاسبات أو اتصالات أو كهربا", "Computing, telecoms or electrical engineering", COMP + ["computer-eng", "electrical-eng"], ["maths", "statistics", "bioinformatics"])],
    [PAY("من المصروف", "You cover it from your allowance", "Accepted students will receive a living allowance of CHF 1,800.- per month"), THEM("بيرجعوا تمن السفر", "Travel is reimbursed", "a refund of travelling costs"), THEM("١٨٠٠ فرنك في الشهر", "CHF 1,800 a month", "Accepted students will receive a living allowance of CHF 1,800.- per month")],
    noHour=True, opens="2027-11-13", wants=[WANT("coding", "this will lead to performing challenging programming or design tasks")])

L = "https://www.epfl.ch/schools/sv/education/summer-research-program/"
b.add("epfl-life", "research", T("لوزان", "Lausanne"), T("٨ أسابيع في معامل علوم الحياة", "Eight weeks in life science labs"), T("صيف EPFL لعلوم الحياة", "EPFL Life Sciences Summer"), "EPFL", "CH", "alps",
    L, {"main": L}, (None, q("The SRP application portal for summer 2027 is closed!")), T("٨ أسابيع، يوليو وأغسطس", "Eight weeks, July and August"),
    [level("international bachelor or first year master students in life sciences", ["bachelor", "master"]),
     major("students in biology, biophysics, chemistry, bio-engineering, bioinformatics, quantitative biology and related fields", "بيولوجي وكيميا وحاجات قريبة", "Biology, chemistry and related fields", LIFE + ["chemistry", "biomedical-eng"], ["pharmacy", "medicine", "medical-lab", "physics", "vet", "dentistry", "agriculture", "food-science", "chemical-eng", "ai-data", "cs"])],
    [SILENT(), SILENT(), SILENT()], opens="2027-09-15", calls=[["2027-09-15", None]], window=T("بيفتح في الخريف لصيف ٢٠٢٨", "Opens in autumn for summer 2028"), wants=[WANT("lab", "eight weeks of lab-immersion during the summer")])

Z = "https://inf.ethz.ch/studies/summer-research-fellowship"
b.add("eth-ssrf", "research", T("زيورخ", "Zurich"), T("شهرين بحث حاسبات في زيورخ", "Two months of computing research"), T("زمالة صيف ETH للحاسبات", "ETH Summer Research Fellowship"), "ETH Zurich", "CH", "alps",
    Z + "/how-to-apply.html", {"main": Z + "/how-to-apply.html", "about": Z + ".html"}, (None, q("takes place during two summer months and is open to all students worldwide", "about")), T("شهرين في الصيف", "Two months in summer"),
    [level("You are enrolled in a study programme (bachelor or master)", ["bachelor", "master"]),
     R("yearsDone", q("You will have completed two years of study by start of the programme"), min=2, by="2028-06-30"),
     major("in computer science or a closely related field (e.g., electrical engineering, mathematics, physics)", "حاسبات أو كهربا أو رياضة أو فيزيا", "Computing, electrical engineering, maths or physics", COMP + ["computer-eng", "electrical-eng", "maths", "physics"], ["statistics", "bioinformatics", "biomedical-eng"]),
     R("language", q("the fellowship requires a good working knowledge of English"), anyOf=["en"])],
    [SILENT("about"), SILENT("about"), SILENT("about")],
    [P("cv", "Your CV in English.", note=T("على شكل يوروباس", "In the Europass format")), P("transcript", "Official academic transcript from your home university"), P("motivation", "Letter of motivation/personal statement (max 1 page) in English.")],
    opens="2027-11-01", calls=[["2027-11-01", None]], window=T("بيفتح في نوفمبر لصيف ٢٠٢٨", "Opens in November for summer 2028"), wants=[WANT("research", "Describe in your own words why you have chosen your proposed scientific area of research.")])

M = "https://www.cis.mpg.de/internships/"
b.add("mpi-cs", "research", T("ألمانيا", "Germany"), T("تدريب بحثي في الحاسبات، كله عليهم", "A fully funded computing research internship"), T("تدريب ماكس بلانك للحاسبات", "Max Planck Computer Science Internships"), "Max Planck", "DE", "tubingen",
    M, {"main": M}, (None, q("we do not have a fixed deadline and applications are examined based on the availability of projects")), T("من ١٢ لـ١٤ أسبوع", "12 to 14 weeks"),
    [level("open to exceptional Bachelors, Masters, and Doctoral students worldwide", ["bachelor", "master", "phd"]),
     major("with a basic background in Computer Science", "حاسبات", "Computing", COMP + ["computer-eng"], ["electrical-eng", "maths", "statistics", "bioinformatics", "physics"]),
     R("yearsDone", q("roughly, the first three years of a standard Computer Science Bachelors program by the start of the internship"), min=3, by="2027-09-01")],
    [THEM("السكن عليهم", "Housing is covered", "their housing cost and the cost of travel from their habitual residence to the hosting institute and back are covered"), THEM("رايح جاي", "Return travel covered", "their housing cost and the cost of travel from their habitual residence to the hosting institute and back are covered"), THEM("مرتب شهري", "A stipend", "All admitted interns receive a stipend")],
    how=T("لتدريب الصيف قدّم قبل أول نوفمبر. لباقي السنة قدّم قبلها بـ٥ شهور.", "For the summer, apply by 1 November. For the rest of the year, apply five months ahead."), wants=[WANT("research", "an interest in CS research"), WANT("coding", "with a basic background in Computer Science")])

A = "https://amgenscholars.com/"
EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE CH GB NO IS TR".split()
b.add("amgen-europe", "research", T("كامبريدج وزيورخ وغيرهم", "Cambridge, Zurich and more"), T("للي بيدرس في أوروبا: صيف في معمل كبير", "For students in Europe: a summer in a top lab"), T("أمجن سكولارز", "Amgen Scholars"), "Amgen Foundation", None, "lab",
    A, {"main": A, "eth": "https://studies.helsinki.fi/instructions/node/5821"}, ("2027-02-01T23:59:00+01:00", q("The application deadline for these regions is February 1, 2027.")), T("شهرين في الصيف", "Two months in summer"),
    [level("Each summer hundreds of undergraduates step into some of the world’s premier research universities", ["bachelor"]),
     R("country", q("studying for a Bachelor's degree at a European university", "eth"), of="study", **{"in": EU}, text=T("بتدرس في جامعة في أوروبا", "You study at a European university"), why=T("للي بيدرس في أوروبا بس", "Only for students at European universities")),
     major("An Undergraduate Summer Research Program in Science and Biotechnology", "علوم وبيوتكنولوجي وطب", "Science, biotechnology and medicine", LIFE + ["chemistry", "medicine", "pharmacy", "biomedical-eng"], HARD + HEALTH + COMP + ["chemical-eng"])],
    [SILENT(), SILENT(), SILENT()], region="europe", noHour=True, wants=[WANT("lab", "Students conduct hands-on research in the lab alongside top faculty")])

if __name__ == "__main__":
    b.save(sys.argv[1])
