# What we looked at and left out, with the reason: python tools/data/checked.py public/data/checked.json
import json, sys
DAY = "2026-12-25"
WHY = {
 "eu": ("not-egypt", "لأهل الاتحاد الأوروبي والبلاد اللي داخلاه قريب بس", "Only for the EU and countries about to join it"),
 "list": ("not-egypt", "مصر مش في قايمة البلاد بتاعتهم", "Egypt is not on their list of countries"),
 "shut": ("closed", "الدور ده قفل ومفيش ميعاد جديد مكتوب", "This round is closed and no new date is written"),
 "end": ("closed", "البرنامج وقف", "The programme has stopped"),
 "wall": ("no-answer", "صفحتهم مش بتفتح للبرامج اللي بتقرا. افتحها بنفسك", "Their page does not open for our reader. Open it yourself"),
 "empty": ("no-answer", "صفحتهم مش كاتبة شروط ولا مواعيد", "Their page has no rules or dates written"),
 "gone": ("no-answer", "الصفحة الرسمية مش شغالة دلوقتي", "The official page is not working now"),
}
ROWS = []
def add(kind, why, *pairs, ar=None, en=None):
    result, a, e = WHY[why] if why in WHY else (why, ar, en)
    for name, page in pairs: ROWS.append(dict(name=name, kind=kind, result=result, why=dict(ar=ar or a, en=en or e), page=page, read=DAY))

add("research", "list", ("Mitacs Globalink (Canada)", "https://www.mitacs.ca/our-programs/globalink-research-internship-students/"))
add("research", "wall", ("MBZUAI UGRIP (Abu Dhabi)", "https://mbzuai.ac.ae/ugrip/"), ("Stowers Summer Scholars (USA)", "https://www.stowers.org/education/summer-scholars"))
add("research", "gone", ("EMBL Scholars", "https://www.embl.org/about/info/scholars-programme/"))
add("research", "no-answer", ("DAAD RISE (Germany)", "https://www.daad-interim.de/de/"), ar="أنظمة DAAD واقفة من مشكلة في ديسمبر. هنرجع لها", en="DAAD's systems are down since December. We will come back to it")
add("internship", "eu", ("EU Blue Book Traineeship", "https://traineeships.ec.europa.eu/about/programme-essentials_en"))
add("internship", "not-egypt", ("Schuman Traineeship, European Parliament", "https://ep-stages.gestmax.eu/website/homepage"), ar="معمول لأهل الاتحاد الأوروبي", en="Made for citizens of the European Union")
add("internship", "wall", ("OECD Internship", "https://www.oecd.org/en/about/careers/internship-programme.html"), ("IMF Fund Internship", "https://www.imf.org/en/About/Recruitment/working-at-the-imf/fund-internship-program"), ("African Development Bank Internship", "https://www.afdb.org/en/about-us/careers/internship-program"), ("IFAD Internship", "https://www.ifad.org/en/careers/internship"), ("UNHCR Internship", "https://www.unhcr.org/about-unhcr/careers-unhcr/internships"), ("IOM Internship", "https://www.iom.int/internships-iom"))
add("internship", "shut", ("Udacity / Egypt FWD", "https://egfwd.com/"))
add("internship", "empty", ("NTI summer training", "https://www.nti.sci.eg/"), ("Sprints", "https://sprints.ai/en-eg"))
add("masters", "end", ("Utrecht Excellence Scholarship", "https://www.uu.nl/en/masters/utrecht-excellence-scholarships"))
add("masters", "list", ("VLIR-UOS (Belgium)", "https://www.vliruos.be/get-funded/study-scholarships"))
add("masters", "not-egypt", ("Commonwealth Master's Scholarships", "https://cscuk.fcdo.gov.uk/scholarships/commonwealth-masters-scholarships/"), ar="لبلاد الكومنولث، ومصر مش منهم", en="For Commonwealth countries, and Egypt is not one")
add("masters", "not-egypt", ("IsDB M.Sc. Scholarship", "https://www.isdb.org/scholarships"), ar="منحة الماجستير بتاعتهم للبلاد الأقل نموًا، ومصر مش منهم", en="Their M.Sc. grant is for the least developed member countries, and Egypt is not one")
add("masters", "not-students", ("Swiss Government Excellence", "https://www.sbfi.admin.ch/en/swiss-government-excellence-scholarships"), ar="للباحثين بعد الماجستير", en="For researchers who already have a master's")
add("masters", "not-students", ("Lester B. Pearson (Toronto)", "https://future.utoronto.ca/pearson-scholarships"), ar="لطلبة المدارس، والمدرسة هي اللي بترشّح", en="For school pupils, put forward by their school")
add("masters", "shut", ("Rhodes Scholarship (Oxford)", "https://www.rhodeshouse.ox.ac.uk/scholarships/applications/"))
add("masters", "wall", ("MBZUAI graduate places", "https://mbzuai.ac.ae/study/graduate-admission-process/"), ("GREAT Scholarships Egypt", "https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships/egypt"), ("KAS (Germany)", "https://www.kas.de/en/web/begabtenfoerderung-und-kultur"))
add("masters", "gone", ("Stipendium Hungaricum", "https://stipendiumhungaricum.hu/apply/"), ("Korean Government Scholarship (GKS)", "https://www.studyinkorea.go.kr/ko/plan/gksNotice.do"), ("Yenching Academy (Beijing)", "https://yenchingacademy.pku.edu.cn/ADMISSIONS/Eligibility.htm"))
add("masters", "empty", ("Romanian Government Scholarship", "https://studyinromania.gov.ro/"), ("Fulbright Egypt", "https://fulbright-egypt.org/"), ("Aga Khan Foundation", "https://the.akdn/en/how-we-work/our-agencies/aga-khan-foundation/international-scholarship-programme"))
add("masters", "no-answer", ("DAAD scholarships", "https://www.daad-interim.de/de/"), ar="أنظمة DAAD واقفة من مشكلة في ديسمبر. هنرجع لها", en="DAAD's systems are down since December. We will come back to it")
add("fellowship", "not-egypt", ("Mandela Washington Fellowship", "https://www.mandelawashingtonfellowship.org/"), ar="لبلاد جنوب الصحراء بس", en="Only for countries south of the Sahara")
add("fellowship", "not-students", ("Echoing Green", "https://echoinggreen.org/fellowship/"), ar="لأصحاب المشاريع الشغالة فعلًا", en="For people already running a venture")
add("fellowship", "not-students", ("Rotary Peace Fellowship", "https://www.rotary.org/en/our-programs/peace-fellowships"), ar="للي اشتغلوا في السلام والتنمية قبل كده", en="For people with work behind them in peace and development")
add("fellowship", "wall", ("Study of the U.S. Institutes (SUSI)", "https://exchanges.state.gov/non-us/program/study-us-institutes-student-leaders"))
add("fellowship", "empty", ("UN Reham Al-Farra Journalism Fellowship", "https://www.un.org/en/raf"), ("Global Shapers", "https://www.globalshapers.org/"), ("Watson Institute", "https://watson.is/"))
if __name__ == "__main__":
    names = [r["name"] for r in ROWS]; assert len(names) == len(set(names)), "twice"
    json.dump(dict(read=DAY, rows=ROWS), open(sys.argv[1], "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1); print(len(ROWS), "left out")
