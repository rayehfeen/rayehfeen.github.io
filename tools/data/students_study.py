# Master's scholarships and fellowships for students: python tools/data/students_study.py public/data/programmes.json
import sys
from ride import *
b = Book()
HAS = lambda s, src="main", by="2027-09-01", **k: R("degree", q(s, src), need="bachelor", by=by, text=T("بكالوريوس، أو هتخلصه قبل ما تبدأ", "You'll have finished your bachelor's before you start"), **k)
NOT_EU = lambda s, src="main": R("country", q(s, src), of="nationality", text=T("جنسيتك من برّه الاتحاد الأوروبي", "You're from outside the EU"), out="AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO IS LI CH".split())
ANY = lambda s, src="main": R("note", q(s, src), id="any-major", text=T("مفتوح لأي تخصص", "Open to any major"))
TOP = lambda s, src="main": R("note", q(s, src), id="top", text=T("بيدوّروا على أول ١٠٪ في الدفعة", "They're looking for the top 10% of the class"))
ADMIT = lambda s, src="main", ar="قدّم على القبول في الجامعة الأول", en="Apply for a place at the university first": P("admission", s, src, note=T(ar, en))
FEES = lambda ar, en, s, src="main", who="them": dict(who=who, text=T(ar, en), **q(s, src))

CH = "https://www.chevening.org/"
b.add("chevening", "masters", T("بريطانيا", "United Kingdom"), T("ماجستير سنة في أي جامعة بريطانية، كله عليهم", "A fully funded one-year master's anywhere in the UK"), T("منحة تشيفنينج", "Chevening Scholarship"), "UK Government", "GB", "un",
    CH + "scholarship/egypt/", {"main": CH + "resource-hub/guidance/eligibility/", "egypt": CH + "scholarship/egypt/"}, (None, q("Applications for 2027-2028 Chevening Scholarships are now closed.", "egypt")), T("سنة", "One year"),
    [R("work", q("Have at least two years’ work experience, acquired after completing your undergraduate degree, equivalent to 2,800 hours."), min=2),
     R("degree", q("Hold an undergraduate degree that qualifies you for a UK master’s programme."), need="bachelor", text=T("بكالوريوس خلصان من سنتين", "You finished your bachelor's at least two years ago")),
     R("note", q("Commit to returning to your home country (country of award) for at least two years after your scholarship ends."), id="return", text=T("بترجع بلدك سنتين على الأقل بعدها", "You'll go home for at least two years afterwards"))],
    [SILENT("egypt"), SILENT("egypt"), SILENT("egypt"), dict(who="unknown", text=T("صفحة مصر مش كاتبة التفاصيل", "The page for Egypt doesn't give details"), **q(None, "egypt"))],
    [ADMIT("Apply to three different and eligible UK university courses.", ar="٣ كورسات في ٣ جامعات", en="Three courses at UK universities")],
    opens="2027-08-01", calls=[["2027-08-01", None]], window=T("بيفتح في أغسطس كل سنة", "Opens every August"), blocked=True, wants=[WANT("leadership", "we offer exceptional future leaders the opportunity to further their education in the UK", "egypt")])

EF = "https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program"
b.add("eiffel", "masters", T("فرنسا", "France"), T("ماجستير في فرنسا، والمدرسة هي اللي بترشّحك", "A master's in France, where your school nominates you"), T("منحة إيفل", "Eiffel Scholarship"), "Campus France", "FR", "europe",
    EF, {"main": EF}, ("2027-01-06T23:59:00+01:00", q("Deadline for the reception of applications by Campus France: January 6, 2027 included")), T("من سنة لـ٣ سنين", "One to three years"),
    [R("age", q("encourages applicants from foreign countries up to 29 years old at master’s level"), max=29),
     HAS("to enable French higher education institutions to attract top foreign students to enroll in their masters and PhD programs"),
     R("confirm", q("Only applications submitted by French higher education institutions are accepted."), id="school", text=T("مدرسة فرنسية قبلتك ووافقت ترشّحك", "A French school has accepted you and agreed to nominate you"), why=T("المدرسة هي اللي بتقدّم، وميعادها أبدر من ده", "The school applies for you, and its own deadline is earlier"))],
    [SILENT(), SILENT(), SILENT(), dict(who="unknown", text=T("صفحتهم مش كاتبة", "Their page doesn't say"), **q(None))], noHour=True)

JJ = "https://www.worldbank.org/en/programs/scholarships/jj-wbgsp"
b.add("jj-wbgsp", "masters", T("جامعات حوالين العالم", "Universities around the world"), T("ماجستير تنمية كامل للي اشتغل شوية", "A fully funded development master's for people with work experience"), T("منحة البنك الدولي واليابان", "World Bank Japan Scholarship"), "World Bank", None, "washington",
    JJ, {"main": JJ}, (None, q("Application Window #1 from January 18 to February 26, 2027")), T("سنة أو اتنين", "One or two years"),
    [HAS("who are applying to a master's degree program in a development-related topic"),
     R("confirm", q("citizens of certain developing countries with relevant professional experience"), id="listed", text=T("بلدك في قايمتهم، وعندك خبرة شغل في التنمية", "Your country is on their list, and you've worked in development"), why=T("لازم الاتنين. القايمة على صفحتهم", "You need both. The list is on their page")),
     R("confirm", q("if you are not admitted to one of these 44 Participating Master’s Programs, you are not eligible"), id="admitted", text=T("معاك قبول في واحد من الـ٤٤ برنامج بتوعهم", "You've been admitted to one of their 44 master's programmes"), why=T("القبول لازم الأول", "You need a place at the university first"))],
    [SILENT(), THEM("تذكرة رايح جاي", "A return flight", "a monthly living stipend, round-trip airfare, health insurance, and travel allowance"), THEM("مرتب شهري", "A monthly stipend", "a monthly living stipend, round-trip airfare, health insurance, and travel allowance"), FEES("المصاريف عليهم", "Tuition is covered", "A JJ/WBGSP scholarship provides tuition")],
    [ADMIT("The link to the JJ/WBGSP application form will only be communicated to candidates admitted unconditionally")],
    calls=[["2027-01-18", "2027-02-26"], ["2027-03-29", "2027-05-21"]], window=T("دورين: من ١٨ يناير، ومن ٢٩ مارس", "Two rounds: from 18 January and from 29 March"))

ET = "https://ethz.ch/students/en/studies/financial/scholarships/excellencescholarship.html"
b.add("eth-esop", "masters", T("زيورخ", "Zurich"), T("ماجستير ETH، المصاريف والمعيشة عليهم", "An ETH master's, with tuition and living costs covered"), T("منحة التميز ETH", "ETH Excellence Scholarship"), "ETH Zurich", "CH", "alps",
    ET, {"main": ET}, (None, q("The next application window is open Nov, 1 - Nov, 30 2026")), T("سنة ونص أو اتنين", "Three or four semesters"),
    [HAS("Very good result in Bachelor’s degree programme (top 10% of Bachelor’s degree programme", by="2028-09-01"), TOP("top 10% of Bachelor’s degree programme = grade A"),
     level("If you are already enrolled in a Master's degree programme, or hold a Master degree, you are not eligible for ESOP.", ["bachelor", "graduate"])],
    [PAY("من المنحة", "Paid out of your grant"), SILENT(), THEM("١٣٥٠٠ فرنك كل ترم", "CHF 13,500 a semester", "The Excellence Scholarship/ESOP consists of a scholarship covering living and study expenses"), FEES("من غير مصاريف", "Fees are waived", "as well as a tuition fee waiver")],
    [ADMIT("ESOP applications are supplied via eApply (online Master application)."), LETTERS(2, "you must name two reference persons (full professors) for your ESOP application")],
    opens="2027-11-01", calls=[["2027-11-01", "2027-11-30"]], window=T("نوفمبر كل سنة", "Every November"), wants=[WANT("research", "Very good result in Bachelor’s degree programme")])

GC = "https://www.gatescambridge.org/apply/"
b.add("gates-cambridge", "masters", T("كامبريدج", "Cambridge"), T("ماجستير كامبريدج، منحة كاملة لأي بلد", "A Cambridge degree for any country outside the UK"), T("منحة جيتس كامبريدج", "Gates Cambridge"), "University of Cambridge", "GB", "un",
    GC, {"main": GC + "eligibility/", "dates": GC + "timeline/"}, (None, q("There are two possible application deadlines and these are based on the course to which you are applying.", "dates")), T("سنة للماجستير", "One year for a master's"),
    [R("country", q("a citizen of any country outside the United Kingdom"), of="nationality", out=["GB"], text=T("مش بريطاني", "You're not a UK citizen")),
     HAS("one-year postgraduate course (full-time), with some exceptions"), ANY("applying to pursue one of the following courses at the University of Cambridge")],
    [SILENT(), SILENT(), SILENT(), dict(who="unknown", text=T("صفحة الشروط مش كاتبة", "The rules page doesn't say"), **q(None))],
    [ADMIT("Please apply by the Course Funding Deadline referenced in the University Course Directory", "dates")],
    opens="2026-09-11", calls=[["2026-09-11", "2027-01-05"], ["2027-09-10", None]], window=T("ديسمبر أو أول يناير، حسب الكورس", "December or early January, depending on the course"), wants=[WANT("leadership", "You can apply for a Gates Cambridge Scholarship if you are")])

WH = "https://www.ox.ac.uk/admissions/graduate/fees-and-funding/fees-funding-and-scholarship-search/weidenfeld-hoffmann-scholarships-and-leadership-programme"
b.add("weidenfeld", "masters", T("أكسفورد", "Oxford"), T("ماجستير أكسفورد كامل، ومصر في القايمة", "A full Oxford degree, and Egypt is on the list"), T("منحة فايدنفيلد هوفمان", "Weidenfeld-Hoffmann Scholarship"), "University of Oxford", "GB", "un",
    WH, {"main": WH}, (None, q("submit your application for graduate study by the relevant December or January deadline for your course")), T("مدة الكورس", "For as long as the course lasts"),
    [HAS("The scholarships aim to support outstanding university graduates and professionals, mainly from developing and emerging economies"),
     R("confirm", q("You must also be offered a place to study on a eligible course, as well as being ordinarily resident in one of the eligible countries."), id="course", text=T("الكورس بتاعك في قايمتهم، وبلدك كمان", "Your course and your country are both on their lists"), why=T("القوايم على صفحتهم. مصر فيها", "The lists are on their page, and Egypt is on them")),
     R("note", q("You should be intending to return to your country of ordinary residence once your course is completed."), id="return", text=T("ناوي ترجع بلدك بعدها", "You plan to go home afterwards"))],
    [PAY("من المصروف", "Paid out of your grant"), SILENT(), THEM("٢١٨٠٥ جنيه إسترليني على الأقل", "At least £21,805", "a grant for living costs (of at least £21,805)"), FEES("المصاريف كلها", "All course fees", "The scholarship will cover 100% of course fees")],
    [P("statement", "You must also complete a Weidenfeld-Hoffmann Scholarships Statement"), ADMIT("submit your application for graduate study by the relevant December or January deadline")],
    calls=[["2026-09-01", "2027-01-28"], ["2027-09-01", None]], window=T("ديسمبر أو يناير، حسب الكورس", "December or January, depending on the course"), blocked=True, wants=[WANT("leadership", "a comprehensive programme of leadership development, long-term mentoring and networking"), WANT("volunteering", "explaining how you see your professional work contributing to the improvement of public life")])

LU = "https://www.lunduniversity.lu.se/study/admission-degree-studies/scholarships-and-awards/lund-university-global-scholarship"
b.add("lund-global", "masters", T("لوند", "Lund"), T("خصم من المصاريف لحد ١٠٠٪", "Up to all of the tuition fee"), T("منحة لوند العالمية", "Lund Global Scholarship"), "Lund University", "SE", "stockholm",
    LU, {"main": LU}, (None, q("The application usually opens in early February every year.")), T("سنة أو اتنين", "One or two years"),
    [NOT_EU("You must be a citizen of a country from outside the EU/EEA (and Switzerland) and be required to pay tuition fees."), HAS("You are applying in a regular application round to Master's level studies leading to a degree at Lund University"),
     R("note", q("should be your first choice in your application at universityadmissions.se"), id="first-choice", text=T("لوند لازم تبقى أول اختيار ليك", "Lund must be your first choice"))],
    [YOU("عليك", "You pay", "living costs are not included"), SILENT(), YOU("عليك", "You pay", "living costs are not included"), FEES("جزء أو كل المصاريف", "Part or all of the fee", "Grants may cover part or all of the tuition fees.", who="part")],
    [ADMIT("You are applying in a regular application round to Master's level studies", ar="قدّم على universityadmissions.se قبل نص يناير", en="Apply on universityadmissions.se by mid-January")],
    opens="2027-02-01", calls=[["2027-02-01", None]], window=T("بيفتح أول فبراير كل سنة", "Opens in early February every year"))

CM = "https://www.chalmers.se/en/education/application-and-admission/scholarships-for-fee-paying-students/"
b.add("chalmers", "masters", T("جوتنبرج", "Gothenburg"), T("منح مصاريف لماجستير هندسة وتكنولوجيا", "Tuition grants for engineering and technology"), T("منح تشالمرز", "Chalmers Scholarships"), "Chalmers University", "SE", "stockholm",
    CM, {"main": CM}, ("2027-02-01T23:59:00+01:00", q("The application period is open from mid December until 1 February.")), T("سنتين", "Two years"),
    [HAS("All applicants to Chalmers Master programmes will receive a message on their account at universityadmissions.se when the portal is open."),
     R("note", dict(OURS), id="fields", text=T("برامجهم هندسة وعمارة وحاسبات وعلوم", "Their programmes are engineering, architecture, computing and science"))],
    [SILENT(), SILENT(), SILENT(), FEES("خصم من المصاريف، والنسبة حسب المنحة", "A discount on tuition. How much depends on the grant", "Scholarship offers are valid for two years of study under certain conditions.", who="part")],
    [ADMIT("You can only apply once you have submitted your programme application", ar="قدّم على universityadmissions.se قبل نص يناير", en="Apply on universityadmissions.se by mid-January")], noHour=True)

LE = "https://www.universiteitleiden.nl/en/scholarships/sea/leiden-university-excellence-scholarship-lexs"
b.add("leiden-lexs", "masters", T("ليدن", "Leiden"), T("من ١٠ آلاف يورو لحد المصاريف كلها", "From €10,000 up to the whole fee"), T("منحة ليدن للتميز", "Leiden Excellence Scholarship"), "Leiden University", "NL", "holland",
    LE, {"main": LE}, (None, q("Submit your scholarship application before the LExS deadline.")), T("سنة أو اتنين", "One or two years"),
    [NOT_EU("Applicants must have a non-EEA/non-EFTA"), HAS("For excellent students joining a full-time Leiden University Master's degree programme", by="2028-09-01"), TOP("the student is amongst the top 10% of graduates in their previous study programme")],
    [SILENT(), SILENT(), SILENT(), FEES("من ١٠ آلاف يورو وانت طالع", "From €10,000 upwards", "There are five available levels of awards", who="part")],
    [P("motivation", "upload your LExS motivation letter", note=T("٥٠٠ كلمة بالكتير", "500 words max")), ADMIT("start your application well before the LExS deadline")],
    opens="2027-10-01", calls=[["2027-10-01", "2027-12-01"]], window=T("لأول ديسمبر كل سنة", "Until 1 December each year"))

UM = "https://www.maastrichtuniversity.nl/studeren/toelating-inschrijving/financing-your-studies/scholarships/maastricht-university-nl-high"
b.add("maastricht-high", "masters", T("ماستريخت", "Maastricht"), T("١٨ منحة كاملة ومعاها مرتب", "18 full scholarships with a stipend"), T("منحة ماستريخت", "Maastricht NL-High Potential"), "Maastricht University", "NL", "holland",
    UM, {"main": UM}, (None, q("For participating programmes for academic year 2028-2029 you can apply from 1 October 2027 onwards.")), T("سنة أو اتنين", "One or two years"),
    [NOT_EU("You hold a nationality in a country outside the EU/EEA, Switzerland or Surinam"), HAS("who have been admitted to a master’s programme at UM", by="2028-09-01")],
    [PAY("من المرتب", "You cover it from your stipend"), SILENT(), THEM("مرتب شهري", "A monthly stipend", "offers 18 full scholarships, including tuition fee waiver and monthly stipend"), FEES("المصاريف عليهم", "The fee is waived", "offers 18 full scholarships, including tuition fee waiver and monthly stipend")],
    [ADMIT("You have applied for admission to a participating full-time master's programme")], opens="2027-10-01", calls=[["2027-10-01", "2027-12-10"]], window=T("من أول أكتوبر", "From 1 October"))

SA = "https://www.universite-paris-saclay.fr/en/admission/bourses-et-aides-financieres/international-masters-scholarships-program"
b.add("paris-saclay", "masters", T("باريس", "Paris"), T("١٠ آلاف يورو في السنة، لأي تخصص", "€10,000 a year, for any field"), T("منحة باريس ساكليه", "Paris-Saclay Master's Scholarship"), "Université Paris-Saclay", "FR", "europe",
    SA, {"main": SA}, (None, q("only students who have applied and have been admitted before the set deadline for the international master’s scholarship program can be selected")), T("سنة أو اتنين", "One or two years"),
    [R("age", q("Under 30 years of age during the year of application"), max=29), HAS("Admission in a master’s degree of Université Paris-Saclay"), ANY("All academic fields are eligible."),
     R("confirm", q("First-time enrolment in France"), id="first-france", text=T("عمرك ما اتقيّدت في جامعة فرنسية", "You've never enrolled at a French university"), why=T("لأول مرة في فرنسا بس", "Only for first-time students in France"))],
    [PAY("من المنحة", "Paid out of your grant"), PART("لحد ٩٠٠ يورو للسفر والتأشيرة", "Up to €900 for travel and visa", "A yearly flat fee of up to 900 euros supporting travel and visa costs"), THEM("١٠ آلاف يورو في السنة", "€10,000 a year", "The international master’s scholarship is 10 000 euros per year."), dict(who="unknown", text=T("صفحتهم مش كاتبة", "Their page doesn't say"), **q(None))],
    [ADMIT("Step 1 : Application to a master’s degree"), LETTERS(1, "inviting them to complete their recommendation online before the set deadline")],
    calls=[["2027-01-15", None]], opens="2027-01-15", window=T("مع التقديم على الماجستير، من يناير", "With the master's application, from January"))

EN = "https://www.ens.psl.eu/en/une-formation-d-exception/admissions/international/international-selection"
b.add("ens-psl", "masters", T("باريس", "Paris"), T("١٠٠٠ يورو في الشهر ٣ سنين في مدرسة العباقرة", "€1,000 a month for three years at ENS"), T("اختيار ENS الدولي", "ENS-PSL International Selection"), "ENS-PSL", "FR", "europe",
    EN, {"main": EN}, (None, q("From 16 October 2026 (14.00, Paris time) to 15 December 2026 (14.00, Paris time)")), T("٣ سنين", "Three years"),
    [level("students to be enrolled in the 3rd year of bachelor (licence 3) or 1st year of master (master 1)", ["bachelor"], ask=["graduate"]),
     R("yearsDone", q("students to be enrolled in the 3rd year of bachelor (licence 3) or 1st year of master (master 1)"), min=2, by="2028-09-01"), ANY("coming from all over the world and from all disciplines"),
     R("note", q("then oral and written tests remotely for shortlisted candidates"), id="exam", text=T("فيه امتحان تحريري وشفوي عن بعد", "You take written and spoken tests from home"))],
    [THEM("أوضة في سكنهم", "A room on their campus", "and from a room on one of the ENS-PSL campuses"), SILENT(), THEM("١٠٠٠ يورو في الشهر", "€1,000 a month", "benefiting from a 1000 euros grant for 3 years"), dict(who="unknown", text=T("صفحتهم مش كاتبة", "Their page doesn't say"), **q(None))],
    opens="2027-10-15", calls=[["2027-10-15", "2027-12-15"]], window=T("من نص أكتوبر لنص ديسمبر", "Mid-October to mid-December"), wants=[WANT("research", "in a privileged training and research environment")])

SP = "https://www.sciencespo.fr/students/en/fees-funding/bursaries-financial-aid/emile-boutmy-scholarship/"
b.add("sciencespo-boutmy", "masters", T("باريس", "Paris"), T("سياسة وقانون وإعلام بمصاريف أقل", "Politics, law and policy with reduced tuition"), T("منحة إميل بوتمي", "Émile Boutmy Scholarship"), "Sciences Po", "FR", "europe",
    SP, {"main": SP}, (None, q("Deadline for master programme: 18 October (1st committee, results before January 20) or 29 November (2nd committee, results before March 2).")), T("سنتين", "Two years"),
    [NOT_EU("from a non-European Union state, whose household does not file taxes within the European Union"), HAS("who have been admitted to the Undergraduate or Master's programme", by="2028-09-01")],
    [SILENT(), SILENT(), SILENT(), FEES("كل المصاريف أو جزء منها", "All or part of the fee", "either a total exemption or an exemption of", who="part")],
    [ADMIT("you must apply for one of our Bachelor")], opens="2027-09-15", calls=[["2027-09-15", "2027-11-29"]], window=T("١٨ أكتوبر أو ٢٩ نوفمبر", "18 October or 29 November"))

BO = "https://www.boell.de/en/scholarships"
b.add("boell", "masters", T("ألمانيا", "Germany"), T("منحة ماجستير ألمانيا للي برّه أوروبا", "Funding for a master's in Germany, for students from outside Europe"), T("منحة هاينريش بول", "Heinrich Böll Scholarship"), "Heinrich Böll Foundation", "DE", "heidelberg",
    BO, {"main": BO}, ("2027-03-01T23:59:00+01:00", q("The online application portal opens on January 15, 2027, and closes on March 1, 2027.")), T("مدة الماجستير", "For as long as the master's lasts"),
    [HAS("International students who have completed their first degree abroad can apply prior to starting a Master's degree program in Germany.", by="2027-10-01"),
     R("confirm", q("we support graduate students and PhD students from DAC countries who intend to pursue a Master's degree or PhD in Germany"), id="dac", text=T("بلدك في قايمة الدول النامية بتاعتهم. مصر فيها", "Your country is on the development-aid list, which includes Egypt"), why=T("للدول اللي في القايمة", "Only for listed countries")),
     R("note", dict(OURS), id="german", text=T("اسأل عن مستوى الألماني المطلوب قبل ما تبدأ", "Ask which level of German they need before you start"))],
    [SILENT(), SILENT(), SILENT(), dict(who="unknown", text=T("صفحتهم مش كاتبة", "Their page doesn't say"), **q(None))],
    opens="2027-01-15", noHour=True, wants=[WANT("volunteering", "we support graduate students and PhD students from DAC countries")])

PD = "https://www.unipd.it/en/padua-international-excellence-scholarship-programme"
b.add("padua-excellence", "masters", T("بادوفا", "Padua"), T("٨٠٠٠ يورو في السنة ومن غير مصاريف", "€8,000 a year, with no tuition fees"), T("منحة بادوفا للتميز", "Padua Excellence Scholarship"), "University of Padua", "IT", "italy",
    PD, {"main": PD, "dates": "https://www.unipd.it/en/ammissione-studenti-internazionali"}, ("2027-03-01T23:59:00+01:00", q("The second application window closes on 1 March 2027", "dates")), T("سنتين", "Two years"),
    [R("country", q("not hold Italian citizenship (unless they have dual citizenship)"), of="nationality", out=["IT"], text=T("مش إيطالي", "You're not an Italian citizen")), HAS("a foreign university degree (for applicants to Master's Degree Programmes)"),
     R("note", q("It is therefore not necessary to submit a specific application"), id="automatic", text=T("بتدخل المنحة لوحدك أول ما تقدّم على الكورس", "When you apply for the course, you're automatically considered for the scholarship"))],
    [PAY("من المنحة", "Paid out of your grant"), SILENT(), THEM("٨٠٠٠ يورو في السنة قبل الضريبة", "€8,000 a year before tax", "€8.000,00 (gross) + exemption from student fees for each academic year"), FEES("من غير مصاريف", "No fees", "exemption from student fees for each academic year")],
    [ADMIT("apply for a Degree Programme taught in English at the University of Padua within the stated deadlines")], noHour=True)

PM = "https://www.polimi.it/en/prospective-students/how-much-does-it-cost/scholarships"
b.add("polimi-merit", "masters", T("ميلانو", "Milan"), T("هندسة وتصميم وعمارة من غير مصاريف", "Engineering, design and architecture with no tuition fees"), T("منح بوليتكنيكو ميلانو", "Politecnico di Milano Merit Scholarships"), "Politecnico di Milano", "IT", "italy",
    PM, {"main": PM}, (None, q("paying the application fee between October 1st 2026 and December 1st 2026, are eligible to participate in this Call")), T("سنتين", "Two years"),
    [HAS("the most talented international candidates admitted to a Master of Science programme", by="2028-09-01"),
     R("note", dict(OURS), id="fields", text=T("برامجهم هندسة وعمارة وتصميم", "Their programmes are engineering, architecture and design"))],
    [SILENT(), SILENT(), PART("بعض المنح معاها فلوس", "Some include a stipend", "All scholarships include a full tuition-fee waiver"), FEES("المصاريف عليهم إلا ١٧٠ يورو", "Tuition waived, except for about €170", "Students obtaining a scholarship will have to pay only a non-refundable administrative fee")],
    [P("english-proof", "A valid certificate of English language proficiency must be submitted")], opens="2027-10-01", calls=[["2027-10-01", "2027-12-01"]], window=T("من أول أكتوبر لأول ديسمبر", "1 October to 1 December"))

MA = "https://www.esteri.it/en/servizi-opportunita/opportunita/borse-di-studio/per-cittadini-stranieri/borsestudio_stranieri/"
b.add("maeci-italy", "masters", T("إيطاليا", "Italy"), T("منحة من الحكومة الإيطالية نفسها", "The Italian government's own grants"), T("منح الخارجية الإيطالية", "Italian Government Scholarships"), "MAECI", "IT", "italy",
    MA, {"main": MA}, (None, q("Online applications must be received at the latest by 2 p.m. (C.E.T.) on 26th March 2026.")), T("من ٦ لـ٩ شهور، وبتتجدد", "Six to nine months, renewable"),
    [HAS("offers scholarships in favour of foreign students and Italian citizens living abroad"),
     R("confirm", q("The Call and the List of eligible countries and other territories can be found at the following link"), id="listed", text=T("بلدك في قايمة السنة الجديدة", "Your country is on the new year's list"), why=T("القايمة بتنزل مع كل دور", "The list comes out with each call"))],
    [SILENT(), SILENT(), SILENT(), dict(who="unknown", text=T("صفحتهم مش كاتبة", "Their page doesn't say"), **q(None))],
    opens="2027-02-15", calls=[["2027-02-15", None]], window=T("آخر الشتا كل سنة. آخر دور قفل ٢٦ مارس", "Late every winter. The last one closed on 26 March"))

HB = "https://www.hbku.edu.qa/en/scholarship"
b.add("hbku", "masters", T("الدوحة", "Doha"), T("ماجستير في قطر، والمصاريف أقل بكتير", "A master's in Qatar at a big discount"), T("منحة حمد بن خليفة", "HBKU Graduate Scholarship"), "Hamad Bin Khalifa University", "QA", "redsea",
    HB, {"main": HB, "cis": "https://www.hbku.edu.qa/en/cis/admission-requirements"}, (None, q("This page outlines the financial support provided to graduate students at HBKU.")), T("سنتين", "Two years"),
    [HAS("Graduate student scholarships may include a tuition waiver applied to reduce the tuition costs for the students and a stipend"),
     R("note", dict(OURS), id="not-sure", text=T("المنحة مش مضمونة مع القبول. اسألهم قبل ما تدفع حاجة", "Getting a place doesn't guarantee the grant. Ask before you pay anything"))],
    [SILENT(), SILENT(), PART("٧٠٠٠ ريال في الشهر للي بيتقبل فيها", "QAR 7,000 a month if you're selected", "Stipends are awarded to full-time graduate students who are serving at the university as RA and/or TA"), FEES("خصم ٦٠٪ أو ٧٥٪ حسب البرنامج", "60% or 75% off, depending on the programme", "The table below outlines the various tuition waiver rates for HBKU-sponsored graduate students.", who="part")])

CE = "https://www.ceu.edu/admissions/financial-aid"
b.add("ceu-aid", "masters", T("فيينا", "Vienna"), T("سياسة واقتصاد واجتماع بخصم ومصروف", "Politics, economics and society, with financial aid"), T("دعم جامعة CEU", "CEU Master's Aid"), "Central European University", "AT", "vienna",
    CE, {"main": CE}, (None, q("Applicants who want to be considered for these awards must apply by the appropriate deadline.")), T("سنة أو اتنين", "One or two years"),
    [HAS("Financial aid is granted on the basis of academic merit and is available for most of our programs"), R("note", q("Candidates from any country can apply for CEU financial aid."), id="any-country", text=T("مفتوح لأي جنسية", "Open to any nationality"))],
    [SILENT(), SILENT(), PART("من ٣٠٠ لـ٧٥٠ يورو في الشهر", "€300 to €750 a month", "Master’s Stipend Award (300 EUR/month up to 750 EUR/month)"), FEES("خصم من ٥٠٪ لـ٨٠٪", "50% to 80% off", "Master’s Tuition Award (may cover 50% - up to 80% of the tuition fee)", who="part")],
    [ADMIT("indicate your interest for financial aid in the CEU Application Form", ar="علّم على طلب الدعم في استمارة القبول", en="Tick the financial aid box in the application form")], blocked=True)

IC = "https://www.ictp.it/opportunity/ictp-postgraduate-diploma-programme"
b.add("ictp-diploma", "masters", T("تريستي", "Trieste"), T("سنة فيزيا أو رياضة مجانية بعد التخرج", "A free year of physics or maths after your degree"), T("دبلوم ICTP", "ICTP Postgraduate Diploma"), "ICTP", "IT", "italy",
    IC, {"main": IC}, ("2027-02-28T23:59:00+01:00", q("Deadline 28 Feb 2027")), T("سنة من سبتمبر", "One year from September"),
    [R("age", q("open to young (generally below 28 years of age), qualified graduates from all countries that are members of the United Nations"), max=27, ask=[28, 29, 30]),
     HAS("a degree equivalent to an MSc (or an exceptionally good BSc) in physics, mathematics"),
     major("in physics, mathematics or in a field related to the topics listed below", "فيزيا أو رياضة أو قريب منهم", "Physics, maths or a related field", ["physics", "maths"], ["statistics", "geology", "environment", "electrical-eng", "cs", "ai-data", "biology", "bioinformatics"])],
    [SILENT(), THEM("منحة سفر", "A travel grant", "10 yearly scholarships plus travel grant for applicants from developing countries"), THEM("منحة لعشرة في كل تخصص", "Scholarships for about ten in each field", "to cover travel and living expenses during their stay at ICTP"), FEES("من غير مصاريف", "No fees", "Tuition-free; 10 yearly scholarships")], noHour=True)

KH = "https://knight-hennessy.stanford.edu/admission/"
b.add("knight-hennessy", "masters", T("ستانفورد", "Stanford"), T("أي دراسات عليا في ستانفورد، لأي بلد وأي سن", "Any Stanford graduate degree, any country, any age"), T("زمالة نايت هينيسي", "Knight-Hennessy Scholars"), "Stanford University", "US", "washington",
    KH, {"main": KH + "before-you-apply/eligibility", "dates": KH + "preparing-your-applications/application-deadlines"}, (None, q("The KHS application to join the 2028 cohort will open in summer 2027.", "dates")), T("لحد ٣ سنين", "Up to three years"),
    [HAS("you must apply to, be accepted by, and enroll in a full-time Stanford graduate degree program", by="2028-09-01"), ANY("Knight-Hennessy Scholars has no restrictions based on age, college or university, field of study, or career aspiration.")],
    [SILENT(), SILENT(), SILENT(), dict(who="unknown", text=T("صفحة الشروط مش كاتبة", "The rules page doesn't say"), **q(None))],
    [ADMIT("You must submit separate but concurrent applications", "dates", ar="بتقدّم على ستانفورد وعلى الزمالة سوا", en="You apply to Stanford and to the scholars programme at the same time")], opens="2027-07-01", calls=[["2027-07-01", "2027-10-06"]], window=T("من الصيف لأول أكتوبر", "From summer to early October"), wants=[WANT("leadership", "Knight-Hennessy Scholars has no restrictions")])

GO = "https://hea.ie/policy/internationalisation/goi-ies/"
b.add("ireland-goi", "masters", T("أيرلندا", "Ireland"), T("سنة ماجستير في أيرلندا للمتفوقين", "A one-year master's in Ireland for strong students"), T("منحة حكومة أيرلندا", "Government of Ireland Scholarship"), "HEA", "IE", "europe",
    GO, {"main": GO}, (None, q("Information on the 2027 call will be published on this webpage in due course.")), T("سنة", "One year"),
    [HAS("supports high-calibre international students who wish to study at National Framework of Qualifications (NFQ) levels 9 or 10")],
    [SILENT(), SILENT(), SILENT(), dict(who="unknown", text=T("تفاصيل ٢٠٢٧ لسه ما نزلتش", "The 2027 details aren't out yet"), **q(None))],
    opens="2027-01-20", calls=[["2027-01-20", None]], window=T("إعلان ٢٠٢٧ لسه ما نزلش. تابع صفحتهم", "The 2027 call isn't out yet. Keep an eye on their page"), wants=[WANT("leadership", "exceptional international students with the potential to become future leaders")])

# ---- Fellowships
MF = "https://www.millenniumfellows.org/apply"
b.add("millennium", "fellowship", T("من جامعتك", "At your own university"), T("ترم كامل تقود فيه مشروع لبلدك", "Spend a term leading a project for your community"), T("زمالة الألفية", "Millennium Fellowship"), "UN Academic Impact and MCN", None, "un",
    MF, {"main": MF, "home": "https://www.millenniumfellows.org/"}, ("2026-12-30T23:59:00-05:00", q("Apply by the next priority deadline on Wednesday, December 30, 2026.")), T("من أغسطس لنوفمبر", "August to November"),
    [level("Be an enrolled undergraduate student", ["bachelor"]), R("age", q("Be at least 18 years of age"), min=18),
     R("note", q("Each campus cohort must have at least 8 Millennium Fellows."), id="eight", text=T("لازم ٨ على الأقل من جامعتك. لمّ صحابك", "You need at least eight people from your university, so bring friends"))],
    [NONE(), NONE(), NONE()], [P("form", "Round 1 is to get to know you and hear about your motivation")], noHour=True, wants=[WANT("volunteering", "Have interest in social impact work"), WANT("leadership", "a semester-long leadership development program", "home")])

HN = "https://hansenleadershipinstitute.org/"
b.add("hansen", "fellowship", T("سان دييجو", "San Diego"), T("٣ أسابيع قيادة في كاليفورنيا، كله عليهم", "Three weeks of leadership training in California, fully funded"), T("معهد هانسن للقيادة", "Hansen Leadership Institute"), "University of San Diego", "US", "barcelona",
    HN + "apply-now/", {"main": HN + "faq/", "apply": HN + "apply-now/"}, ("2027-01-15T23:55:00-08:00", q("are due by 11:55 PM Pacific Time on January 15th, 2027", "apply")), T("٣ أسابيع في يوليو", "Three weeks around July"),
    [R("age", q("You must be 20-25 years old on July 1, 2027"), min=20, max=25, ask=[19]),
     R("yearsDone", q("You must have completed at least one year of college or university at the time of application."), min=1),
     level("If you are not currently enrolled in college or university, you must be a recent graduate (2025 or 2026 to apply)", ["bachelor", "master", "phd"], graduateMonths=24),
     R("language", q("How do I verify my English proficiency?"), anyOf=["en"])],
    [THEM("السكن والأكل عليهم", "Room and board", "This includes international airfare, room and board, and all programmatic costs."), THEM("التذكرة عليهم", "Your flight is covered", "This includes international airfare, room and board, and all programmatic costs."), THEM("الأكل عليهم", "Food is covered", "This includes international airfare, room and board, and all programmatic costs.")],
    [LETTERS(1, "When you submit a name and email address for your academic referee", note=T("الدكتور كمان بيأكد مستوى الإنجليزي", "Your professor also confirms your English"))], wants=[WANT("leadership", "Hansen Leadership Institute"), WANT("volunteering", "Hansen Leadership Institute")])

HL = "https://www.heidelberg-laureate-forum.org/young-researchers/"
b.add("heidelberg-forum", "fellowship", T("هايدلبرج", "Heidelberg"), T("أسبوع مع أكبر علماء الرياضة والحاسبات", "A week with some of the biggest names in maths and computing"), T("منتدى هايدلبرج", "Heidelberg Laureate Forum"), "HLFF", "DE", "heidelberg",
    "https://application.heidelberg-laureate-forum.org/", {"main": HL + "faq/", "who": HL}, ("2027-02-11T23:59:00+01:00", q("November 11, 2026, until February 11, 2027 at 11:59 p.m. Berlin time")), T("من ١٢ لـ١٧ سبتمبر", "12 to 17 September"),
    [level("If you are enrolled in your studies (i.e. Bachelor’s or Master’s) and do not yet hold a Master’s degree.", ["bachelor", "master", "phd"], ask=["graduate"]),
     major("outstanding young researchers in mathematics and computer science (or closely related fields)", "رياضة أو حاسبات أو قريب منهم", "Maths, computing or a related field", ["maths", "statistics"] + COMP + ["computer-eng"], ["physics", "bioinformatics", "electrical-eng", "biomedical-eng", "industrial-eng"], src="who")],
    [THEM("فندق وفطار", "Hotel and breakfast", "will book and cover the costs of hotel accommodation (including breakfast)"), PART("فيه منحة سفر لو جامعتك مش هتدفع", "A travel grant if your university won't pay", "you can apply for an HLFF travel grant to cover your travel costs"), SILENT()],
    [P("cv", "CV Motivational statement Letter of recommendation"), P("statement", "CV Motivational statement Letter of recommendation"), LETTERS(1, "the letter must be written by a professor or supervisor", note=T("الدكتور بيرفعه بنفسه", "The professor uploads it"))],
    start="2027-09-12", end="2027-09-17", wants=[WANT("research", "Awards or other scientific achievements (if any)."), WANT("awards", "Awards or other scientific achievements (if any).")])

FW = "https://falling-walls.com/lab/"
b.add("falling-walls", "fellowship", T("بلدك وبعدها برلين", "Your country, then Berlin"), T("٣ دقايق تشرح فيهم فكرتك، والفايز يروح برلين", "Three minutes to pitch your idea. The winner goes to Berlin"), T("معمل فولينج وولز", "Falling Walls Lab"), "Falling Walls", None, "un",
    FW + "apply", {"main": FW + "apply", "home": "https://falling-walls.com/lab"}, (None, q("The Falling Walls Lab season runs from 1 February until 15 September 2027!")), T("يوم في بلدك", "One day in your country"),
    [level("You are currently enrolled at university as a student", ["bachelor", "master", "phd", "graduate", "mastered"]),
     R("confirm", q("Apply to the Falling Walls Lab that is closest to you."), id="near", text=T("لقيت معمل قريب منك على خريطتهم", "You've found a Lab near you on their map"), why=T("كل بلد ليها ميعادها", "Each location has its own date"))],
    [SILENT(), YOU("عليك لحد المكان", "You pay your own way to the Lab", "Falling Walls does NOT cover travel costs to/from Labs."), SILENT()],
    opens="2027-02-01", calls=[["2027-02-01", "2027-09-15"]], window=T("من فبراير لنص سبتمبر", "February to mid-September"), wants=[WANT("projects", "Join researchers, innovators and entrepreneurs from around the world", "home"), WANT("research", "Join researchers, innovators and entrepreneurs from around the world", "home")])

HU = "https://www.hultprize.org/register"
b.add("hult-prize", "fellowship", T("جامعتك وبعدها العالم", "Your university, then the world"), T("فريق صغير وفكرة مشروع بتحل مشكلة", "Build a small team and a business that solves a real problem"), T("جايزة هالت", "Hult Prize"), "Hult Prize Foundation", None, "un",
    HU, {"main": HU}, (None, q("Welcome to the world's largest student startup competition!")), T("كام شهر", "Several months"),
    [level("All team members must either be currently enrolled in a degree-seeking program at a university or college.", ["bachelor", "master", "phd"]), R("age", q("All members of the team must be at least 18 years of age"), min=18),
     R("confirm", q("Teams must be between 2-4 members."), id="team", text=T("معاك فريق من ٢ لـ٤", "You have a team of two to four"), why=T("مفيش تقديم لوحدك", "You can't enter alone"))],
    [NONE(), SILENT(), SILENT()], wants=[WANT("projects", "bringing your idea to the global stage"), WANT("leadership", "bringing your idea to the global stage")])

OY = "https://www.oneyoungworld.com/scholarships"
b.add("one-young-world", "fellowship", T("مدينة جديدة كل سنة", "A new city every year"), T("قمة شباب العالم، والسفر والفندق عليهم", "The young leaders' summit, with travel and hotel covered"), T("منح One Young World", "One Young World Scholarships"), "One Young World", None, "un",
    OY, {"main": OY}, ("2027-02-24T23:59:00+00:00", q("Application deadline: 24 February 2027")), T("٤ أيام", "Four days"),
    [R("confirm", q("Each scholarship programme has its own set of eligibility criteria. Please check these before applying."), id="which", text=T("قريت شروط المنحة اللي فاتحة ولقيتها عليك", "You've read the rules of a scholarship that's open now, and you qualify"), why=T("كل منحة ليها شروطها", "Each scholarship has its own rules"))],
    [THEM("الفندق عليهم", "Your hotel is covered", "Hotel accommodation on a shared basis for the duration of the Summit."), THEM("السفر عليهم", "Travel is covered", "The cost of travel to and from the Summit location."), THEM("الأكل عليهم", "Meals are covered", "These fully funded leadership scholarships cover travel, accommodation, and meals")], noHour=True,
    wants=[WANT("volunteering", "scholarships for social impact leaders working on today’s most urgent challenges"), WANT("leadership", "Our scholars demonstrate proven leadership ability")])

LZ = "https://business.aucegypt.edu/research/centers/gerhart/programs/civic-engagement/lazord-fellowship-program"
b.add("lazord", "fellowship", T("القاهرة", "Cairo"), T("سنة شغل بمرتب في مؤسسة مجتمع", "A paid year of work in a civic organisation"), T("زمالة لازورد", "Lazord Fellowship"), "AUC Gerhart Center", "EG", "heritage",
    LZ, {"main": LZ}, (None, q("All interested candidates should apply through the link posted on Gerhart Center’s social media platforms.")), T("سنة كاملة من سبتمبر", "A full year from September"),
    [level("Having graduated in 2024 or after", ["graduate"], ask=["bachelor", "mastered"]), R("confirm", q("Ready to commit to a one-year full-time fellowship"), id="fulltime", text=T("تقدر تتفرغ لها سنة كاملة", "You can commit for a full year"), why=T("الزمالة تفرغ كامل", "The fellowship is full-time")),
     R("note", q("All Egyptian male applicants must identify their military service status"), id="service", text=T("الولاد بيوضحوا موقفهم من التجنيد", "Men need to state their military service status"))],
    [PART("بدل سكن للي من برّه القاهرة", "A housing allowance if you're from outside Cairo", "Receive a monthly housing allowance or accommodation for fellows not based in Cairo"), SILENT(), THEM("مرتب معيشة", "A living stipend", "Receive a living stipend (based on local living costs)")],
    opens="2027-05-01", calls=[["2027-05-01", None]], window=T("بيفتح في مايو تقريبًا", "Opens around May"), wants=[WANT("volunteering", "Ready to commit to a one-year full-time fellowship")])

OB = "https://www.obama.org/programs/leaders/africa/"
b.add("obama-africa", "fellowship", T("أفريقيا وأونلاين", "Africa and online"), T("٦ شهور قيادة لشباب أفريقيا الشغالين", "Six months of leadership training for young African professionals"), T("قادة أوباما أفريقيا", "Obama Leaders Africa"), "Obama Foundation", None, "un",
    OB, {"main": OB}, (None, q("Applications for the 2027-2028 Leaders Africa cohort are now closed.")), T("٦ شهور", "Six months"),
    [R("confirm", q("Sign up to learn more about Leaders Africa including upcoming program opportunities."), id="working", text=T("متخرج وبتشتغل على حاجة تفيد الناس", "You've graduated and you work on something that helps people"), why=T("شروط الدور الجديد لسه ما نزلتش", "The next round's rules aren't out yet"))],
    [SILENT(), SILENT(), SILENT()], opens="2027-09-01", calls=[["2027-09-01", None]], window=T("الدور ده قفل. الجديد في الخريف", "This round has closed. The next one is in autumn"), wants=[WANT("leadership", "Sign up to learn more about Leaders Africa")])

if __name__ == "__main__":
    b.save(sys.argv[1])
