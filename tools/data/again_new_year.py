# Pages that shut out reading programs on 25 December, opened again by hand in a browser on 1 January 2027.
# Every sentence below was copied from the organiser's own page. Where a page asks "are you human?", the owner answered it, never a program.
import sys
import ride
from ride import *

ride.D = "2027-01-01"
B = Book()
NEW = dict(added="2027-01-01")
LAST = T("إنت في السنة اللي قبل الأخيرة", "You're in your second-to-last year")
LASTWHY = T("للي هيبقى في آخر سنة في ٢٠٢٧/٢٠٢٨", "For students whose final year is 2027/28")
STEM = COMP + ENG + HARD + LIFE
FINAL = T("بكالوريوس، أو هتخلصه قبل ما تبدأ", "You'll have finished your bachelor's before you start")

MG = "https://mbzuai.ac.ae/academics/pathway-programs/mbzuai-global-research-internship-program"
stipend = "Program benefits and support"
B.add("mbzuai-mgrip", "research", T("أبوظبي", "Abu Dhabi"), T("٤ أسابيع بحث في الذكاء الاصطناعي، كله عليهم", "Four weeks of AI research, all expenses paid"),
      T("برنامج MGRIP في جامعة محمد بن زايد", "MBZUAI Global Research Internship (MGRIP)"), "MBZUAI", "AE", "abudhabi",
      "https://apply.mbzuai.ac.ae/ApplicantPortal/s/", {"main": MG},
      ("2027-02-28T17:00:00+04:00", q("Closes: 28 February, 2027 (5p.m. GST)")), T("٤ أسابيع", "4 weeks"),
      [level("offering undergraduate and master’s students from around the world hands-on experience in AI research", ["bachelor", "master"]),
       R("confirm", q("Students in the penultimate year of a STEM-related undergraduate or master’s degree who will be entering their final year of study in the 2027/2028 academic year"), id="before-last", text=LAST, why=LASTWHY),
       major("Students in the penultimate year of a STEM-related undergraduate or master’s degree", "علوم أو هندسة أو حاسبات", "Science, technology, engineering or maths", STEM, HEALTH + FARM + ["economics", "psychology"]),
       R("gpa", q("Minimum CGPA of 3.5 (on a 4.0 scale) or equivalent"), min=3.5, scale=4)],
      (THEM("السكن عليهم", "They house you", "Accommodation and health insurance"),
       THEM("الطيران والفيزا عليهم", "Flights and visa covered", "Visa, airfares, and airport transfers"),
       THEM("مكافأة منهم", "They pay a stipend", "Fully funded, four-week residency at our Abu Dhabi campus")),
      [P("enrolment", "Enrollment letter from university registrar showing admission date, program duration, and expected graduation date"),
       P("transcript", "Official academic transcript listing all courses, grades, and credit hours"),
       P("english", "A valid* proof of ELP must be submitted at the time of application.", note=T("أيلتس ٦٫٥، أو جواب من الجامعة إن دراستك بالإنجليزي", "IELTS 6.5, or a letter from your university saying you study in English")),
       P("passport", "Valid color passport copy (minimum one year validity)"),
       P("statement", "Statement of purpose essay"), P("cv", "Curriculum vitae")],
      opens="2027-01-01", start="2027-06-07", end="2027-07-02", blocked=True, **NEW)

MS = "https://mbzuai.ac.ae/admissions/graduate-masters-admissions"
B.add("mbzuai-msc", "masters", T("أبوظبي", "Abu Dhabi"), T("ماجستير ذكاء اصطناعي، بمرتب شهري وطيران", "AI master's with a monthly stipend and flights"),
      T("ماجستير جامعة محمد بن زايد", "MBZUAI master's degrees"), "MBZUAI", "AE", "abudhabi",
      "https://apply.mbzuai.ac.ae/ApplicantPortal/s/", {"main": MS},
      ("2027-02-28T17:00:00+04:00", q("MSc Human-Computer Interaction February 28, 2027 (5p.m. GST)")), T("سنتين", "Two years"),
      [R("degree", q("Senior-level students can apply initially with a copy of their transcript"), need="bachelor", text=FINAL),
       major("Applicants to MBZUAI’s graduate programs must hold a degree in a STEM field such as computer science, electrical engineering, computer engineering, mathematics, physics, or other relevant science or engineering majors", "حاسبات أو هندسة أو رياضة أو فيزيا", "Computing, engineering, maths or physics", STEM, HEALTH + FARM),
       R("gpa", q("with a minimum CGPA of 3.0 or 3.5 (on a scale of 4.0) depending on the program"), min=3, scale=4),
       R("note", q("MSc & PhD Computational Biology January 22, 2027 (5p.m. GST)"), id="two-left", text=T("الباقي دلوقتي: البيولوجيا الحاسوبية لحد ٢٢ يناير، والتفاعل مع الكمبيوتر (HCI) لحد ٢٨ فبراير", "Still open: Computational Biology until 22 January, and Human-Computer Interaction until 28 February"))],
      (SILENT(), THEM("تذكرة رايح جاي كل سنة", "One return flight home a year", "one return airfare each year to their home country"),
       THEM("١٥٥٠٠ درهم في الشهر", "AED 15,500 a month", "International students 15,500"), THEM("المصاريف عليهم", "No tuition fees", "free tuition fees;")),
      [P("form", "Complete online application form"), P("cv", "CV (with academic background, work experience, research publications, and programming/coding skills)"),
       P("transcript", "Official bachelor’s degree transcript and degree certificate or expected graduation letter"),
       LETTERS(2, "Referee recommendations (minimum of three for PhD applicants and two for MSc applicants)"), P("statement", "Statement of purpose")],
      blocked=True, **NEW)

GR = "https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships/"
B.add("great-egypt", "masters", T("بريطانيا", "United Kingdom"), T("١٠ آلاف إسترليني من مصاريف الماجستير، للمصريين", "£10,000 off a UK master's, for Egyptians"),
      T("منح GREAT لمصر", "GREAT Scholarships for Egypt"), "British Council", "GB", "london", GR + "egypt",
      {"main": GR + "egypt", "first": GR + "bournemouth-university", "last": GR + "robert-gordon-university"},
      ("2027-04-23T23:59:00+01:00", q("The deadline for applications is 23 April 2027.", "first")), T("سنة", "One year"),
      [R("country", q("be a passport holder and permanent resident of Egypt"), of="nationality", text=T("مصري وعايش في مصر", "Egyptian, and living in Egypt"), **{"in": ["EG"]}),
       R("degree", q("have an undergraduate degree that will enable entry onto a postgraduate programme at one of the UK universities taking part in the GREAT Scholarships campaign"), need="bachelor", text=FINAL),
       R("note", q("The deadline to apply for a GREAT Scholarship varies according to each institution."), id="by-uni", text=T("٩ جامعات، وكل واحدة بميعاد. أولهم بورنموث ٢٣ أبريل، وUCL بتقفل ٦ مايو، وآخرهم روبرت جوردون ١ يونيو", "Nine universities, each with its own date. Bournemouth closes first on 23 April, UCL on 6 May, and Robert Gordon last on 1 June"))],
      (SILENT(), SILENT(), SILENT(), PART("١٠ آلاف إسترليني على الأقل", "At least £10,000", "GREAT Scholarships offer students the opportunity to receive at least £10,000 towards their tuition fees")),
      [P("admission", "Apply for individual scholarships following the instructions given on each universities’ scholarship webpages.", note=T("بتقدّم على الماجستير عند الجامعة الأول", "Apply to the university for the master's first")),
       P("english", "meet the English language requirement and other academic requirements of the UK HEI")], noHour=True, **NEW)

IO = "https://www.iom.int/internships-iom"
MSA = "the majority of interns receive a monthly subsistence allowance (MSA), which is a monetary stipend to partially cover accommodation and living expenses"
B.add("iom-internship", "internship", T("القاهرة أو جنيف أو غيرهم", "Cairo, Geneva and more"), T("تدريب في منظمة الهجرة التابعة للأمم المتحدة", "Interning at the UN's migration agency"),
      T("تدريب المنظمة الدولية للهجرة", "IOM Internship"), "IOM", None, "hq", IO, {"main": IO},
      (None, q("Each year, IOM welcomes hundreds of interns to work within IOM offices globally.")), T("من شهرين لـ٩ شهور", "2 to 9 months"),
      [R("level", q("Have graduated with a university or graduate degree and, if selected, must commence the internship within one-year of graduation"), graduateMonths=12, **{"in": ["bachelor", "master", "phd"]}),
       R("confirm", q("Be enrolled in the final academic year of a university degree programme (minimum Bachelor’s level or equivalent)"), id="final-or-after", text=T("إنت في آخر سنة، أو في الماجستير، أو لسه متخرج", "You're in your final year, in a master's, or just graduated"), why=T("لطلبة آخر سنة أو الماجستير أو اللي لسه متخرجين", "For final-year students, master's students and new graduates")),
       R("age", q("All interns must be between 19 and 36 years of age"), min=19, max=36),
       R("language", q("interns should have a working knowledge (both oral and written) of at least one of IOM’s official languages (English, French or Spanish)"), anyOf=["en", "fr", "es"])],
      (PART("مساهمة شهرية، وفيه حالات من غيرها", "A monthly amount towards it, with a few exceptions", MSA),
       YOU("السفر عليك", "You pay for travel", "It is the responsibility of interns or their sponsoring institution to arrange for travel to and from the duty station"),
       PART("مساهمة شهرية، وفيه حالات من غيرها", "A monthly amount towards it, with a few exceptions", MSA)),
      [P("form", "To see a list of internship opportunities in IOM, please visit the Current Vacancies page", note=T("بتقدّم على تدريب معين من صفحة الوظايف", "You apply to a specific opening on their vacancies page"))], **NEW)

IF = "https://www.ifad.org/en/work-with-us/internship-programmes"
B.add("ifad-internship", "internship", T("روما وغيرها", "Rome and elsewhere"), T("٦ شهور تدريب في الأمم المتحدة، بمبلغ شهري", "Six paid months at the UN's farming fund"),
      T("تدريب الصندوق الدولي للتنمية الزراعية", "IFAD Internship"), "IFAD", "IT", "italy", IF, {"main": IF},
      (None, q("IFAD offers six-month internship opportunities to recent university graduates or current students")), T("٦ شهور", "6 months"),
      [R("level", q("or have completed university studies at an undergraduate or postgraduate level within the last 24 months"), graduateMonths=24, **{"in": ["bachelor", "master", "phd"]}),
       R("yearsDone", q("have completed at least two years of undergraduate studies"), min=2),
       R("age", q("Be 30 years of age or younger."), max=30), R("language", q("Be fluent in English."), anyOf=["en"])],
      (PART("مبلغ أعلى للي جاي من بلد نامي ومحتاج يسافر", "More for interns who travel from developing countries", "IFAD offers a higher monthly allowance (contributing to housing and travel expenses) to interns from developing countries who need to travel to their duty station"),
       PART("مساهمة في السفر للي جاي من بلد نامي", "A contribution for interns from developing countries", "IFAD offers a higher monthly allowance (contributing to housing and travel expenses) to interns from developing countries who need to travel to their duty station"),
       PART("مبلغ كل شهر", "A monthly allowance", "The internship programme provides a monthly allowance.")),
      [P("form", "Apply to the Internship Programme", note=T("التقديم من موقع الوظايف بتاعهم", "You apply on their jobs site"))], blocked=True, **NEW)

OE = "https://www.oecd.org/en/about/careers/internships.html"
B.add("oecd-internship", "internship", T("باريس", "Paris"), T("تدريب سياسات واقتصاد في الـOECD", "Policy and economics at the OECD"),
      T("تدريب منظمة التعاون الاقتصادي والتنمية", "OECD Internship"), "OECD", "FR", "paris", OE, {"main": OE},
      (None, q("can apply online throughout the year")), T("من شهر", "From 1 month"),
      [level("Students enrolled in a fully accredited degree programme, including bachelor’s and master’s degrees and PhDs", ["bachelor", "master", "phd"]),
       R("confirm", q("Internships are primarily allocated to OECD member country nationals, while also open to non-OECD Member country nationals for specific programmes and projects"), id="oecd-open", text=T("لقيت تدريب مفتوح للي مش من بلاد الـOECD", "You've found an opening for people from outside the OECD"), why=T("مصر مش عضو، فاسأل الأول التدريب ده مفتوح ليك ولا لأ", "Egypt isn't a member, so ask first whether the opening takes you")),
       R("language", q("Have an excellent command of one of the two official languages of the OECD (English and French)"), anyOf=["en", "fr"])],
      (SILENT(), SILENT(), SILENT()), [P("form", "can apply online throughout the year", note=T("التقديم أونلاين على موقعهم", "You apply on their site"))], blocked=True, **NEW)

IM = "https://www.imf.org/en/about/careers/internship-program"
B.add("imf-fip", "internship", T("واشنطن", "Washington, D.C."), T("بحث اقتصاد في صندوق النقد، للدراسات العليا", "A research project at the IMF, for graduate students"),
      T("تدريب صندوق النقد الدولي", "IMF Fund Internship Program"), "IMF", "US", "washington", "https://imf.wd5.myworkdayjobs.com/IMF", {"main": IM},
      (None, q("Ready to make an impact this summer?")), T("في الصيف", "Over the summer"),
      [level("Background: Graduate student (PhD for economic internships; Master’s for specialized internships)", ["master", "phd"]),
       major("Field of study: Economics, finance, public policy, law, technology, and other specialized fields", "اقتصاد أو قانون أو سياسة أو تكنولوجيا", "Economics, law, policy or technology", MONEY + COMP, ["statistics", "maths", "languages", "media"]),
       R("confirm", q("Status: Returning to academic studies after the internship"), id="returning", text=T("هترجع تكمّل دراستك بعد التدريب", "You'll go back to your studies afterwards"), why=T("لازم ترجع لدراستك بعده", "You have to return to your studies after it")),
       R("language", q("Languages: Excellent written and spoken English"), anyOf=["en"])],
      (SILENT(), SILENT(), SILENT()), [P("form", "Apply your skills. Expand your perspective.", note=T("بتقدّم من صفحة الوظايف بتاعتهم", "You apply on their jobs page"))], blocked=True, round="undated", window=T("الميعاد مش مكتوب على صفحتهم", "No date on their page"), **NEW)

AF = "https://www.afdb.org/en/about-us/careers/internship-programme/"
B.add("afdb-internship", "internship", T("أبيدجان أو من بيتك", "Abidjan or from home"), T("تدريب بنك التنمية الأفريقي، للماجستير", "Interning at the African Development Bank"),
      T("تدريب بنك التنمية الأفريقي", "African Development Bank Internship"), "African Development Bank", "CI", "hq", AF + "eligibility-requirements",
      {"main": AF + "eligibility-requirements", "terms": AF + "terms-and-conditions"},
      (None, q("Applications for this session have closed on 12 October 2026.")), T("من ٣ لـ٦ شهور", "3 to 6 months"),
      [level("Hold a bachelor’s degree and be enrolled in a master’s degree program in a recognized public or private institution of higher learning", ["master"]),
       R("age", q("Must be 30 years old or younger by 31 December 2026."), max=30), 
       R("language", q("Able to communicate effectively (in writing and orally) in English or French, with a working knowledge of the other language."), anyOf=["en", "fr"])],
      (SILENT("terms"), YOU("السفر عليك", "You pay for travel", "Interns will be responsible for their air travel (in case of on-site internship) to and from the Bank’s location and their upkeep.", "terms"),
       YOU("معيشتك عليك", "You cover your living costs", "Interns will be responsible for their air travel (in case of on-site internship) to and from the Bank’s location and their upkeep.", "terms")),
      [P("enrolment", "Proof of enrollment in a university / professional institution/ school."), P("form", "Applications for admission to the African Development Bank Group Internship Program are submitted online.", "terms")],
      blocked=True, round="shut", window=T("أول دور في ٢٠٢٧ قفل، واللي بعده لسه مانزلش", "The first 2027 round has closed, and the next isn't out yet"), **NEW)

KA = "https://www.kas.de/en/web/begabtenfoerderung-und-kultur/international-talent-development"
B.add("kas-germany", "masters", T("ألمانيا", "Germany"), T("ماجستير في ألمانيا، لحد ٩٩٢ يورو في الشهر", "Up to €992 a month for a master's in Germany"),
      T("منحة كونراد أديناور", "Konrad-Adenauer-Stiftung Scholarship"), "Konrad-Adenauer-Stiftung", "DE", "heidelberg", KA, {"main": KA},
      (None, q("The 2027 regional selection interviews will be held in cooperation with the KAS Country Office Korea and the KAS Country Office Türkiye. Further information will follow shortly.")), T("سنتين", "Two years"),
      [R("degree", q("Master’s applicants: Must intend to enroll in a four-semester MA program at a German university."), need="bachelor", text=FINAL),
       R("language", q("German language proficiency: Minimum B2 level, demonstrated for example by a Goethe-Institut certificate."), anyOf=["de"], text=T("ألماني B2", "German at B2"))],
      (SILENT(), SILENT(), PART("لحد ٩٩٢ يورو في الشهر", "Up to €992 a month", "For Bachelor's, Master's, or Postgraduate programs, recipients can receive up to €992 per month in scholarship funding."), SILENT()),
      [P("diploma", "Please do not submit inquiries or applications unless you meet all of the above requirements.", note=T("شهادة ألماني B2 على الأقل", "A German certificate, B2 or higher"))], round="undated", window=T("مقابلات ٢٠٢٧ لسه ميعادها مانزلش", "Dates for the 2027 interviews aren't out yet"), **NEW)

YE = "https://yenchingacademy.pku.edu.cn/"
fell = "All admitted students receive the Yenching Fellowship for the first academic year, which covers tuition, accommodation in the Yenching Academy House, a travel stipend for one round-trip journey between your base city and Beijing"
B.add("yenching", "masters", T("بكين", "Beijing"), T("ماجستير دراسات الصين في جامعة بكين، بمنحة كاملة", "Fully funded China Studies master's at Peking University"),
      T("أكاديمية ينتشينغ", "Yenching Academy of Peking University"), "Peking University", "CN", "beijing", "https://apply.yca.pku.edu.cn/",
      {"main": YE + "ADMISSIONS.htm", "faq": YE + "ADMISSIONS/Frequently_Asked_Questions.htm"},
      (None, q("Application deadline: November 30, 2026")), T("سنتين", "Two years"),
      [R("degree", q("applicants must hold a minimum of a Bachelor's degree in any field", "faq"), need="bachelor", text=FINAL)],
      (THEM("السكن عليهم أول سنة", "They house you in year one", fell, "faq"), THEM("تذكرة رايح جاي", "A return trip", fell, "faq"), SILENT("faq"), THEM("المصاريف عليهم أول سنة", "Tuition covered in year one", fell, "faq")),
      [P("form", "Completed online application form"), P("statement", "Personal statement (750 words or less)"), P("proposal", "Statement of Research Interest (maximum 1500 words, excluding citations)"),
       LETTERS(2, "Two academic letters of recommendation (Chinese or English)"), P("diploma", "Diploma(s) or Certificate(s) of Enrollment"), P("english", "IELTS (Academic): Overall 7.0", note=T("أيلتس ٧", "IELTS 7.0"))],
      round="shut", window=T("دور ٢٠٢٧ قفل في ٣٠ نوفمبر", "The 2027 round closed on 30 November"), **NEW)

GK = "https://www.mofa.go.kr/eg-ko/brd/m_11508/view.do?seq=1343967"
B.add("gks-undergrad", "bachelor", T("كوريا", "South Korea"), T("بكالوريوس في كوريا، ٣ أماكن لمصر", "A bachelor's in Korea, with three places for Egypt"),
      T("منحة الحكومة الكورية (GKS)", "Global Korea Scholarship (GKS-U)"), "NIIED", "KR", "seoul", "https://www.studyinkorea.go.kr/ko/plan/scholarship.do", {"main": GK},
      (None, q("2027학년도 GKS 정부초청 외국인 학부 장학생(GKS-U) 모집 공고")), T("سنة كوري وبعدها من ٤ لـ٦ سنين", "A year of Korean, then 4 to 6 years"),
      [R("note", q("세부 지원 자격과 지원 제한 사항은 반드시 2027 GKS-U Application Guidelines를 확인해야 합니다."), id="gks-file", text=T("الشروط كلها في الملف الإنجليزي المرفق في صفحة السفارة", "All the rules are in the English file on the embassy's page"))],
      (SILENT(), SILENT(), SILENT()), [P("form", "260914 2027 GKS-U Application Forms.docx")], round="shut", window=T("دور ٢٠٢٧ قفل", "The 2027 round has closed"), **NEW)

# Opened in the owner's own browser on 1 January 2027, after the owner had passed the site's check there.
SW = "https://www.stowers.org/gradschool/summer-scholars"
B.add("stowers-scholars", "research", T("كانساس سيتي", "Kansas City"), T("٨ أسابيع بحث في معمل أحياء، بمرتب وسكن وسفر", "Eight paid weeks in a biology lab, with housing and travel"),
      T("برنامج ستاورز الصيفي", "Stowers Summer Scholars"), "Stowers Institute", "US", "lab", SW, {"main": SW, "faq": SW + "-faq"},
      ("2027-01-16T23:59:00-05:00", q("The final deadline for all completed applications is 11:59 pm (Eastern Time) on January 16, 2027.")), T("٨ أسابيع", "8 weeks"),
      [level("Enrolled in or just graduated from a degree-granting undergraduate program", ["bachelor"], graduateMonths=8),
       R("yearsDone", q("Completed one year of undergraduate studies by the start of the program"), min=1),
       R("age", q("18 years of age or older prior to the program start date"), min=18),
       major("biology, biochemistry, molecular biology, genetics, chemistry, physics, computing, engineering, mathematics, or a related field", "علوم أو هندسة أو حاسبات", "Science, computing, engineering or maths", LIFE + HARD + ENG + COMP, HEALTH + FARM),
       R("country", q("Yes, international students are eligible to apply to our Summer Scholars Program.", "faq"), of="nationality", text=T("أي جنسية", "Any nationality"), out=[]),
       R("confirm", q("Students enrolled in or beginning a master's, medical, or Ph.D. program (in Fall 2027) are NOT eligible to apply"), id="not-medical", text=T("مش في كلية طب، ومش داخل ماجستير في خريف ٢٠٢٧", "You're not in medical school or starting a master's in fall 2027"), why=T("لطلبة البكالوريوس بس. لو إنت في طب بشري، اسألهم الأول", "For undergraduates only. If you study medicine in Egypt, ask them first"))],
      (THEM("السكن عليهم، جنب المعهد", "They house you near the institute", "Accommodations near the Stowers campus"),
       THEM("رايح جاي من جامعتك", "A return trip from your university", "Round-trip transportation between school and Kansas City"),
       THEM("مرتب ٥٠٠٠ دولار", "A $5,000 salary", "$5000 salary")),
      [P("transcript", "Unofficial transcript(s) uploaded to the application", note=T("نسخة غير رسمية تكفي", "An unofficial copy is fine")), LETTERS(2, "Two letters of recommendation", note=T("لازم تترفع قبل الميعاد نفسه", "They must be uploaded by the same deadline")),
       P("essays", "Previous laboratory experience essay (including school projects)"), P("statement", "Statement of interest in Stowers research laboratories")],
      start="2027-06-07", end="2027-07-30", blocked=True, **NEW)

UH = "https://www.unhcr.org/get-involved/work-us/careers-unhcr/types-contracts-and-appointments/internships"
B.add("unhcr-internship", "internship", T("جنيف أو عمّان أو غيرهم", "Geneva, Amman and more"), T("تدريب في مفوضية اللاجئين، والسفر عليهم", "Interning at the UN Refugee Agency, with travel paid"),
      T("تدريب مفوضية الأمم المتحدة لشؤون اللاجئين", "UNHCR Internship"), "UNHCR", None, "camp", UH, {"main": UH},
      (None, q("Internships can begin at any time during the year and normally last between two to six months")), T("من شهرين لـ٦ شهور", "2 to 6 months"),
      [level("be a recent graduate* or current student in a graduate/undergraduate school programme", ["bachelor", "master", "phd"], graduateMonths=24),
       R("yearsDone", q("have completed at least two years of undergraduate studies"), min=2),
       R("country", q("Internships are open to all nationalities."), of="nationality", text=T("أي جنسية", "Any nationality"), out=[]),
       R("language", q("be proficient in English at minimum B2 level."), anyOf=["en"]),
       R("note", q("candidates are responsible for arranging medical insurance"), id="insurance", text=T("التأمين الصحي عليك، ولازم تثبته قبل ما تبدأ", "You arrange your own health insurance and show proof before you start"))],
      (PART("مبلغ شهري بيساعد في المعيشة", "A monthly amount that helps with living costs", ALLOW := "will receive an allowance to partially help support costs related to food, local transportation and living expenses"),
       THEM("بيرجعولك تمن السفر، والفيزا عليك", "They refund your travel, and you pay for the visa", "UNHCR will also reimburse interns engaged from a location outside the country of the duty station for return travel costs to/from the duty station"),
       PART("مبلغ شهري بيساعد في الأكل والمواصلات", "A monthly amount towards food and transport", ALLOW)),
      [P("form", "Interested candidates should apply via the main UNHCR recruitment platform.", note=T("بتقدّم على تدريب معين من موقع الوظايف بتاعهم", "You apply to a specific opening on their jobs site"))], blocked=True, **NEW)

RO = "https://scholarships.studyinromania.gov.ro/"
ROS = {"main": RO + "scholarship-about", "faq": RO + "scholarship-faq", "travel": "https://studyinromania.gov.ro/scholarships"}
nomed = "scholarships are NOT awarded in the fields of MEDICINE, DENTAL MEDICINE and PHARMACY"
good = 'an average of the study years, for the last graduated school of at least 7 (seven) corresponding to the scoring system in Romania or the "Good" score'
abroad = R("country", q("Foreign citizens from all non-EU countries"), of="nationality", text=T("أي بلد برّه الاتحاد الأوروبي", "Any country outside the EU"), out=["RO"])
romanian = R("note", q("the beneficiaries of the scholarships granted by the Romanian state for undergraduate and master`s studies study only in Romanian"), id="romanian", text=T("الدراسة بالروماني، ومعاها سنة لغة مجانية الأول", "You study in Romanian, after a free language year"))
def romania(id, kind, what, name, length, rules, diploma):
    B.add(id, kind, T("رومانيا", "Romania"), what, name, "Romanian Ministry of Foreign Affairs", "RO", "europe", RO, ROS,
          (None, q("Applications can be submitted only via the online platform, between 16 February 2026 and 31 March 2026")), length, rules,
          (PART("في سكن الجامعة لو فيه مكان", "In a university dorm if there's room", "financing the accommodation expenses in the student dormitories"),
           YOU("السفر عليك", "You pay for travel", "scholarships do not cover personal expenses and international transport", "travel"),
           PART("مبلغ شهري، ومش كاتبين كام", "A monthly amount, but they don't say how much", "granting a monthly scholarship, for students enrolled in bachelor's, master's or doctoral studies"),
           THEM("المصاريف عليهم", "Tuition covered", "financing the tuition expenses for the actual studies")),
          [P(diploma, "Copies of the diplomas obtained"), P("transcript", "Copies of transcripts of the completed studies"), P("birth", "Copy of the birth certificate (or equivalent document)"),
           P("passport", "Copy of the first three pages of the valid passport."), P("cv", "Curriculum Vitae in English, French or Romanian.")],
          round="shut", window=T("دور ٢٠٢٦ كان من ١٦ فبراير لـ٣١ مارس. ٢٠٢٧ لسه ما اتعلنش", "The 2026 round ran from 16 February to 31 March. 2027 hasn't been announced yet"), **NEW)
romania("romania-bachelor", "bachelor", T("بكالوريوس ببلاش في رومانيا، ومعاه سنة لغة", "A free degree in Romania, plus a year of Romanian"),
        T("منحة الحكومة الرومانية للبكالوريوس", "Romanian Government Scholarship (bachelor's)"), T("سنة لغة وبعدها من ٣ لـ٦ سنين", "A language year, then 3 to 6 years"),
        [level("bachelor’s degree programmes are addressed to graduates of high school studies", ["school"]), R("gpa", q(good), min=70, scale=100), abroad,
         R("note", q(nomed), id="not-medicine", text=T("كل المجالات ما عدا الطب والأسنان والصيدلة", "Any subject except medicine, dentistry and pharmacy")), romanian], "school-cert")
romania("romania-masters", "masters", T("ماجستير ببلاش في رومانيا، ومعاه سنة لغة", "A free master's in Romania, plus a year of Romanian"),
        T("منحة الحكومة الرومانية للماجستير", "Romanian Government Scholarship (master's)"), T("سنة لغة وبعدها لحد سنتين", "A language year, then up to 2 years"),
        [R("degree", q("master’s degree programmes are addressed to undergraduates"), need="bachelor", text=FINAL), abroad,
         R("note", q(good), id="good-average", text=T("متوسط ٧ من ١٠، أو تقدير جيد على الأقل", "An average of 7 out of 10, or at least a \"Good\" grade")),
         R("note", q(nomed), id="not-medicine", text=T("كل المجالات ما عدا الطب والأسنان والصيدلة", "Any subject except medicine, dentistry and pharmacy")), romanian], "diploma")

if __name__ == "__main__":
    B.save(sys.argv[1] if len(sys.argv) > 1 else "public/data/programmes.json")
