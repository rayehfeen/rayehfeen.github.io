# What we looked at and left out, with the reason: python tools/data/checked.py public/data/checked.json
import json, sys
DAY = "2026-12-25"
WHY = {
 "eu": ("not-egypt", "لأهل الاتحاد الأوروبي والبلاد اللي داخلاه قريب بس", "Only for the EU and countries about to join"),
 "list": ("not-egypt", "مصر مش في قايمة البلاد بتاعتهم", "Egypt isn't on their list of countries"),
 "shut": ("closed", "الدور ده قفل ومفيش ميعاد جديد مكتوب", "This round has closed, and there's no new date yet"),
 "end": ("closed", "البرنامج وقف", "The programme has ended"),
 "wall": ("no-answer", "صفحتهم مش بتفتح للبرامج اللي بتقرا. افتحها بنفسك", "We couldn't open their page, so check it yourself"),
 "empty": ("no-answer", "صفحتهم مش كاتبة شروط ولا مواعيد", "Their page doesn't list any rules or dates"),
 "gone": ("no-answer", "الصفحة الرسمية مش شغالة دلوقتي", "The official page isn't working right now"),
}
ROWS = []
def add(kind, why, *pairs, ar=None, en=None):
    result, a, e = WHY[why] if why in WHY else (why, ar, en)
    for name, page in pairs: ROWS.append(dict(name=name, kind=kind, result=result, why=dict(ar=ar or a, en=en or e), page=page, read=DAY))

add("research", "list", ("Mitacs Globalink (Canada)", "https://www.mitacs.ca/our-programs/globalink-research-internship-students/"))
add("research", "wall", ("MBZUAI UGRIP (Abu Dhabi)", "https://mbzuai.ac.ae/ugrip/"), ("Stowers Summer Scholars (USA)", "https://www.stowers.org/education/summer-scholars"))
add("research", "gone", ("EMBL Scholars", "https://www.embl.org/about/info/scholars-programme/"))
add("research", "no-answer", ("DAAD RISE (Germany)", "https://www.daad-interim.de/de/"), ar="أنظمة DAAD واقفة من مشكلة في ديسمبر. هنرجع لها", en="DAAD's systems have been down since December. We'll check again later")
add("internship", "eu", ("EU Blue Book Traineeship", "https://traineeships.ec.europa.eu/about/programme-essentials_en"))
add("internship", "not-egypt", ("Schuman Traineeship, European Parliament", "https://ep-stages.gestmax.eu/website/homepage"), ar="معمول لأهل الاتحاد الأوروبي", en="Only for EU citizens")
add("internship", "wall", ("OECD Internship", "https://www.oecd.org/en/about/careers/internship-programme.html"), ("IMF Fund Internship", "https://www.imf.org/en/About/Recruitment/working-at-the-imf/fund-internship-program"), ("African Development Bank Internship", "https://www.afdb.org/en/about-us/careers/internship-program"), ("IFAD Internship", "https://www.ifad.org/en/careers/internship"), ("UNHCR Internship", "https://www.unhcr.org/about-unhcr/careers-unhcr/internships"), ("IOM Internship", "https://www.iom.int/internships-iom"))
add("internship", "shut", ("Udacity / Egypt FWD", "https://egfwd.com/"))
add("internship", "empty", ("Sprints", "https://sprints.ai/en-eg"))
add("masters", "end", ("Utrecht Excellence Scholarship", "https://www.uu.nl/en/masters/utrecht-excellence-scholarships"))
add("masters", "list", ("VLIR-UOS (Belgium)", "https://www.vliruos.be/get-funded/study-scholarships"))
add("masters", "not-egypt", ("Commonwealth Master's Scholarships", "https://cscuk.fcdo.gov.uk/scholarships/commonwealth-masters-scholarships/"), ar="لبلاد الكومنولث، ومصر مش منهم", en="Only for Commonwealth countries, and Egypt isn't one")
add("masters", "not-egypt", ("IsDB M.Sc. Scholarship", "https://www.isdb.org/scholarships"), ar="منحة الماجستير بتاعتهم للبلاد الأقل نموًا، ومصر مش منهم", en="Their M.Sc. grant is for the least developed member countries, and Egypt isn't one")
add("masters", "not-students", ("Swiss Government Excellence", "https://www.sbfi.admin.ch/en/swiss-government-excellence-scholarships"), ar="للباحثين بعد الماجستير", en="For researchers who already have a master's")
add("masters", "shut", ("Rhodes Scholarship (Oxford)", "https://www.rhodeshouse.ox.ac.uk/scholarships/applications/"))
add("masters", "wall", ("MBZUAI graduate places", "https://mbzuai.ac.ae/study/graduate-admission-process/"), ("GREAT Scholarships Egypt", "https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships/egypt"), ("KAS (Germany)", "https://www.kas.de/en/web/begabtenfoerderung-und-kultur"))
add("masters", "gone", ("Korean Government Scholarship (GKS)", "https://www.studyinkorea.go.kr/ko/plan/gksNotice.do"), ("Yenching Academy (Beijing)", "https://yenchingacademy.pku.edu.cn/ADMISSIONS/Eligibility.htm"))
add("masters", "empty", ("Romanian Government Scholarship", "https://studyinromania.gov.ro/"), ("Aga Khan Foundation", "https://the.akdn/en/how-we-work/our-agencies/aga-khan-foundation/international-scholarship-programme"))
add("masters", "no-answer", ("DAAD scholarships", "https://www.daad-interim.de/de/"), ar="أنظمة DAAD واقفة من مشكلة في ديسمبر. هنرجع لها", en="DAAD's systems have been down since December. We'll check again later")
add("fellowship", "not-egypt", ("Mandela Washington Fellowship", "https://www.mandelawashingtonfellowship.org/"), ar="لبلاد جنوب الصحراء بس", en="Only for sub-Saharan African countries")
add("fellowship", "not-students", ("Echoing Green", "https://echoinggreen.org/fellowship/"), ar="لأصحاب المشاريع الشغالة فعلًا", en="For people who already run a venture")
add("fellowship", "not-students", ("Rotary Peace Fellowship", "https://www.rotary.org/en/our-programs/peace-fellowships"), ar="للي اشتغلوا في السلام والتنمية قبل كده", en="For people with work experience in peace and development")
add("fellowship", "wall", ("Study of the U.S. Institutes (SUSI)", "https://exchanges.state.gov/non-us/program/study-us-institutes-student-leaders"))
add("fellowship", "empty", ("UN Reham Al-Farra Journalism Fellowship", "https://www.un.org/en/raf"), ("Global Shapers", "https://www.globalshapers.org/"), ("Watson Institute", "https://watson.is/"))
DAY = "2026-12-31"
add("masters", "list", ("Eric Bleumink Fellowship (Groningen)", "https://www.rug.nl/education/scholarships/eric-bleumink-fellowship"))
add("masters", "no-answer", ("E-JUST (Egypt-Japan University)", "https://www.ejust.edu.eg/ug-admission"), ar="صفحات الشروط والمواعيد عندهم مش شغالة. هنرجع لها", en="Their pages for rules and dates aren't working. We'll check again later")
add("fellowship", "not-students", ("Eisenhower Fellowships", "https://www.efworld.org/apply-now/"), ar="للي عندهم من ٣٢ لـ٤٥ سنة", en="For people aged 32 to 45")
add("fellowship", "not-students", ("EUI Policy Leader Fellowship", "https://www.eui.eu/en/academic-units/school-of-transnational-governance/stg-fellowships/stg-policy-leader-fellowship/about-the-policy-leader-fellowship"), ar="للي اشتغلوا سنين في السياسات العامة", en="For people with years of work in public policy")
add("fellowship", "not-students", ("Mohamed Ali Foundation Fellowship", "https://opportunitydesk.org/2026/08/20/mohamed-ali-foundation-fellowship-programme-2027/"), ar="للي خلصوا الدكتوراه", en="For people who have finished a PhD")
add("internship", "shut", ("VOIS Explore (Vodafone Egypt)", "https://opportunities.vodafone.com/job/Cairo-VOIS-EG-Explore-Program-Technology/1411530733/"))
add("research", "not-egypt", ("Stanford Cancer Institute internship", "https://oncodaily.com/grant/stanford-cancer-institute-658814"), ar="لطلبة ستانفورد نفسها بس", en="Only for Stanford's own students")
add("internship", "empty", ("P&G Egypt internships", "https://www.pgcareers.com/mea/en/internships"), ("Unilever Egypt internship (ULIP)", "https://careers.unilever.com/en/egypt-early-careers-unilever-leadership-internship-programme"))
add("research", "end", ("ISTernship (ISTA, Austria)", "https://phd.pages.ist.ac.at/isternship/"), ar="واقف في ٢٠٢٦ و٢٠٢٧", en="Paused for 2026 and 2027")
add("research", "shut", ("Max Planck Physics of Complex Systems internship", "https://www.pks.mpg.de/de/biophys-internship"))
add("contest", "end", ("Goi Peace Essay Contest", "https://www.goipeace.or.jp/en/work/essay-contest/"))
add("contest", "shut", ("Wege Prize", "https://www.wegeprize.org/"), ar="دور ٢٠٢٧ قفل، واللي بعده بيفتح في خريف ٢٠٢٧", en="The 2027 round has closed. The next one opens in autumn 2027")
add("exchange", "no-answer", ("Sakura Science (Japan)", "https://ssp.jst.go.jp/en/"), ar="مش بتقدّم بنفسك. مدرسة أو جامعة يابانية هي اللي بترشحك", en="You can't apply yourself. A school or university in Japan has to invite you")
if __name__ == "__main__":
    names = [r["name"] for r in ROWS]; assert len(names) == len(set(names)), "twice"
    json.dump(dict(read=DAY, rows=ROWS), open(sys.argv[1], "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1); print(len(ROWS), "left out")
