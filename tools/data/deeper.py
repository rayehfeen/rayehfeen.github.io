# Rules and documents that sit on a second page ("how to apply", "FAQ", "requirements") and that the first reading missed:
# python tools/data/deeper.py public/data/programmes.json
# Safe to run again: a rule with the same name is replaced, never doubled.
import json, sys
from wide import *

DAY = "2026-12-31"
FIX = {}


def fix(id, src=None, rules=(), papers=None, drop=(), **k):
    FIX[id] = dict(src=src or {}, rules=list(rules), papers=papers, drop=set(drop), more=k)


FORM = lambda s, src="main": q(s, src)
PSI = "https://www.psi.ch/en/summerstudents/how-to-apply"
fix("psi-summer", {"how": PSI}, [
    CONF("compulsory", "لو مش أوروبي: التدريب إجباري في كليتك، ومعاك ما يثبت", "If you're not from the EU: your degree requires an internship, and you can prove it", "شرط قانون الهجرة على أي حد من برّه أوروبا", "Swiss migration rules ask this of anyone from outside the EU", "you must prove that the internship is compulsory", "how"),
    NOTE("no-masters", "ماينفعش لو معاك ماجستير، أو هتاخده قبل صيف ٢٠٢٧", "Not open to you if you'll already have a master's by summer 2027", "applicants who already obtained a Masters degree or will obtain one by summer 2027 are not accepted", "how"),
    NOTE("one-center", "قدّم على مركز واحد بس من مراكزهم", "Apply to only one of their centres", "Applications to more than once center will be rejected.", "how")],
    [P("cv", "Please provide a tabular CV (max. 2 pages of A4).", "how", note=T("جدول، وصفحتين بالكتير", "Laid out as a table, two pages at most")), P("letter", "Reference letters can be included but are not mandatory.", "how", n=1, optional=True)])
fix("boell", {"how": "https://www.boell.de/en/application"}, [
    CONF("german", "ألماني B2 على الأقل", "Your German is at B2 or higher", "لازم تثبت مستوى الألماني", "You have to prove your German level", "Good or very good knowledge of the German language is required (at least B2 Level or DSH1).", "how"),
    NOTE("no-bachelor", "للماجستير والدكتوراه بس، مش للبكالوريوس", "For master's and PhDs only, not a bachelor's", "An application for a scholarship for an undergraduate degree is not possible.", "how")],
    [P("form", "We only accept online applications.", "how", note=T("البوابة بتفتح قبل الميعاد بـ٦ أسابيع تقريبًا", "The portal opens about six weeks before the deadline")), P("letter", "Form Expert report A1-3b (PDF)", "how", n=1, note=T("تقرير من دكتور على النموذج بتاعهم", "A professor's report, on their form")), P("letter", "Form Reference on Social Commitment A1-4b (Ref)", "how", n=2, note=T("تزكية عن شغلك التطوعي، على النموذج بتاعهم", "A reference about your community work, on their form"))],
    drop=[("note", "german")])
fix("epfl-life", {"how": "https://www.epfl.ch/schools/sv/education/summer-research-program/how-to-apply/", "faq": "https://www.epfl.ch/schools/sv/education/summer-research-program/faqs/"}, [
    CONF("top", "تقديرك 3.75 من 4 أو أكتر، أو إنت من أول ٥٪ في دفعتك", "Your GPA is 3.75 out of 4 or higher, or you're in the top 5% of your class", "شرط أساسي عندهم", "They won't look at you without it", "have a minimum of GPA equivalent to a 3.75/4.0 grade or higher, or top 5% of your class", "how"),
    DONE(2, "have completed at least two years of undergraduate work up to the first year of a master’s degree before the start of the program", "how", by="2028-07-01")],
    [P("essays", "Application – gpa and short personal and scientific essay questions.", "how", note=T("بدل الـCV وخطاب الدافع", "Instead of a CV and motivation letter")), P("transcript", "University bachelor transcript (and master’s if you have started your master proram) or school official list of classes and grades", "how"), P("letter", "One letter of recommendation", "how", n=1)])
fix("epfl-cs", {"how": "https://summer.epfl.ch/apply.html"}, [
    NOTE("no-letters", "ماتبعتش جوابات توصية، ممكن تضرّك", "Don't send recommendation letters. They could hurt your application", "letters of reference could jeopardize your application.", "how")],
    [P("cv", "upload three documents: a CV,", "how"), P("transcript", "your transcripts, and a letter of motivation.", "how", note=T("كل اللي عندك، ولو مش رسمي", "Everything you have, official or not")), P("motivation", "your transcripts, and a letter of motivation.", "how", note=T("صفحة واحدة، وقول ليه المعمل ده", "One page, saying why that lab"))])
fix("perimeter-summer", {"how": "https://perimeterinstitute.ca/training/undergraduate-program/how-to-apply"}, [],
    [P("transcript", "Unofficial transcripts downloaded from the student’s institution are sufficient.", "how", note=T("تنفع من غير ختم، ومترجمة إنجليزي", "Unofficial is fine, but translate it into English")), P("cv", "Curriculum Vitae.", "how"), *LETTERS(2, "Minimum of two reference letters (maximum of three)", "how", note=T("آخرهم ٣٠ يناير", "Due by 30 January")), P("statement", "Statement of interest (limited to two pages).", "how", note=T("صفحتين بالكتير", "Two pages at most"))])
fix("amgen-europe", {"faq": "https://amgenscholars.com/europe-program/"}, [],
    [P("transcript", "The application at each host institution in Europe requires, at a minimum, the submission of an official transcript, a letter of recommendation and a personal statement or essay.", "faq"), P("letter", "The application at each host institution in Europe requires, at a minimum, the submission of an official transcript, a letter of recommendation and a personal statement or essay.", "faq", n=1), P("statement", "The application at each host institution in Europe requires, at a minimum, the submission of an official transcript, a letter of recommendation and a personal statement or essay.", "faq", note=T("لكل جامعة طلب لوحده", "Each university has its own application"))])
MPI = "You will need to provide your CV, transcripts, contact information for at least one reference, and an optional motivation letter."
fix("mpi-cs", None, [NOTE("english", "إنجليزي كويس، من غير شهادة", "You need good English, but no certificate", "professional fluency in English is required")],
    [P("cv", MPI), P("transcript", MPI, note=T("تنفع من غير ختم، وترجمتك إنت كفاية", "Unofficial is fine, and so is your own translation")), P("referee", MPI), P("motivation", MPI, optional=True)])
HB = "https://www.hbku.edu.qa/en/cis/admission-requirements"
fix("hbku", {"cis": HB, "cse": "https://www.hbku.edu.qa/en/cse/admission-requirements"}, [
    NOTE("gpa", "معظم الكليات طالبة 3.0 من 4.0 على الأقل", "Most colleges ask for a GPA of at least 3.0 out of 4", "should have a strong academic record (minimum 3.0 GPA out of 4.0) from a recognized university", "cse"),
    NOTE("no-job", "المنحة مش للي بيشتغلوا وقت كامل", "The grant isn't for people in full-time work", "Full-time professionals and those working over 40% of full-time hours are not eligible for")],
    [P("transcript", "Official electronic copies of transcripts must be submitted as part of the online application.", "cis"), *LETTERS(2, "Applicants should submit two letters of recommendation, one of which must be from an academic referee.", "cis"), P("statement", "The personal statement should introduce the applicant to the admissions committee.", "cis"), P("english", "Applicants are required to submit a valid IELTS score of 6.5 or a TOEFL score of 79 to demonstrate their proficiency in English.", "cse", note=T("IELTS 6.5 أو TOEFL 79", "IELTS 6.5 or TOEFL 79"))])
fix("ictp-diploma", None, [],
    [P("transcript", "Copies of transcripts of university academic records and university degrees in English"), P("english-proof", "Any certificates or documents that give proof of the student's ability to follow advanced-level courses, study and write scientific literature in the English language"), *LETTERS(2, "Two letters of recommendation, from senior scientists familiar with the applicant's studies and work.")])
fix("ifmsa-exchange", None, [],
    [P("cv", "Curriculum Vitae."), P("motivation", "Motivation Letter."), P("passport", "Copy of Passport."), P("photo", "Copy of personal picture.")])
fix("iaeste", {"how": "https://iaeste.org/how-it-works", "faq": "https://iaeste.org/student-faqs"}, [
    NOTE("fee", "في الغالب فيه رسوم تسجيل. اسأل مكتبهم في بلدك", "There's usually a registration fee. Ask their office in your country", "There is usually a registration and/or a participation fee.", "faq"),
    NOTE("two-years", "دول منهم بتطلب إنك مخلّص سنتين", "Some countries want you to have finished two years", "Some IAESTE countries require you to have completed 2 years of your course before undertaking an IAESTE internship.", "faq")],
    [P("cv", "You will need an up-to-date CV that includes any work or professional experience you may have had.", "how"), P("motivation", "A good cover letter should reference the internship/company", "how", note=T("واحد لكل مكان تقدّم عليه", "One for each place you apply to")), P("courses", "A list of your degree course modules for each of your university years.", "how"), P("enrolment", "you will need to provide an official certificate of enrollment from your university", "how")])
fix("wipo-internship", None, [], [P("motivation", "Your application should include a detailed profile, responses to the job questionnaire, and a letter of motivation."), P("form", "Register on our online recruitment system and set up your profile to start applying.", note=T("الملف بتاعك على موقعهم، بدل الـCV", "Your profile on their site takes the place of a CV"))])
fix("unesco-internship", None, [], [P("cv", "Have your CV or resume and motivation letter ready.", note=T("جهّزه قبل ما تبدأ، معاك ساعة بس", "Have it ready. You only get an hour to finish the form")), P("motivation", "Have your CV or resume and motivation letter ready."), P("enrolment", "you must provide your ID/Certificate of Enrollment/Diploma (if you have just recently graduated)", when="accepted")])
fix("wto-internship", None, [], [P("form", "internship application form on the WTO external jobs platform"), P("cv", "with a CV, a motivation letter and a copy of the online application form."), P("motivation", "with a CV, a motivation letter and a copy of the online application form.")])
fix("outreachy", {"guide": "https://www.outreachy.org/docs/applicant/"}, [NOTE("no-ai", "ممنوع تكتب المقالات بالذكاء الاصطناعي", "You can't write the essays with AI", "Applicants should not use generative AI to create or edit their initial application essays.", "guide")],
    [P("essays", "Before you fill out the initial application, write answers to the five essay questions.", "guide", note=T("٥ أسئلة. مش بيقروا CV", "Five questions. They don't read CVs"))])
fix("millennium", {"faq": "https://www.millenniumfellows.org/faqs"}, [
    CONF("until-november", "هتفضل طالب لحد ٣٠ نوفمبر ٢٠٢٧", "You'll still be a student on 30 November 2027", "ماينفعش تتخرج قبل ما البرنامج يخلص", "You can't graduate before the programme ends", "Students who graduated (received their certificate) or expect to graduate before November 30, 2027, are not eligible for the program.", "faq")])
fix("falling-walls", {"faq": "https://falling-walls.com/lab/faq"}, [AGE("Applicants must be 18 years or older, when submitting an application.", "faq", min=18), NOTE("english", "التقديم والعرض بالإنجليزي", "You apply and present in English", "Applications must be submitted in English", "faq")])
fix("one-young-world", {"faq": "https://www.oneyoungworld.com/frequently-asked-questions"}, [AGE("Are aged 18-30 at the time of the Summit", "faq", min=18, max=30)])
OB = "https://www.obama.org/programs/leaders/africa/faq/"
fix("obama-africa", {"faq": OB}, [
    AGE("You will be between 24 and 45 years of age during your tenure in the program.", "faq", min=24, max=45), WORK(3, "You can demonstrate at least 3 years of relevant experience in your issue area.", "faq"), LANG("You are professionally proficient in English.", "faq"),
    CONF("in-africa", "ساكن في أفريقيا طول البرنامج", "You live in Africa for the whole programme", "ماينفعش لو عايش برّه أفريقيا", "It's not open to people living outside Africa", "You must be living in the region for the duration of the program", "faq")])
fix("helpx", {"faq": "https://www.helpx.net/faq"}, [CONF("adult", "عندك ١٨ سنة، أو هتروح مع حد من أهلك", "You're 18, or you'll go with a parent", "أقل من ١٨ لازم معاه حد من أهله، وصاحب المكان موافق", "Under 18s need a parent with them and the host's agreement", "Under 18's are allowed if accompanied by a parent, provided this has been agreed with the host.", "faq")],
    paperless=FORM("Volunteer helpers are required to register for one of two levels of membership, Free or Premier.", "faq"))
fix("sci-camps", {"faq": "https://sci.ngo/frequently-asked-questions/"}, [AGE("Volunteers must be over 18 for workcamps, except for workcamps in Africa, Asia or Latin America where the volunteers must be over 20.", "faq", min=18), NOTE("twenty", "في أفريقيا وآسيا وأمريكا اللاتينية لازم ٢٠ سنة", "For camps in Africa, Asia or Latin America you must be 20", "except for workcamps in Africa, Asia or Latin America where the volunteers must be over 20", "faq")])
fix("zooniverse", None, [level("For those under 16 years old, a parent/guardian needs to sign off on their registration.", ["school", "bachelor", "master", "phd", "graduate", "mastered"]), NOTE("under-16", "أقل من ١٦؟ حد من أهلك يوافق على التسجيل", "Under 16? A parent has to approve your registration", "For those under 16 years old, a parent/guardian needs to sign off on their registration.")],
    paperless=FORM("https://www.zooniverse.org/accounts/register is the direct link to register."))
fix("fifa-volunteers", None, [], paperless=None)
fix("solidarity-corps", None, [], paperless=FORM("Once your profile is created, you’ll have access to your personal dashboard. There you can apply for opportunities"))
fix("hult-prize", None, [], paperless=None)
fix("invest-talent-italy", {"how": "https://investyourtalentapplication.esteri.it/SitoIYT/EN/how-does-it-work"}, [NOTE("not-in-italy", "ماينفعش لو بتدرس في إيطاليا دلوقتي أو معاك شهادة منها", "Not open to you if you study in Italy now or already have an Italian degree", "Students who are currently studying at an Italian university and those who have obtained an Italian university qualification are not eligible to participate in the IYT Program.", "how")])

if __name__ == "__main__":
    path = sys.argv[1]
    data = json.load(open(path, encoding="utf8"))
    done = set()
    for p in data["programmes"]:
        f = FIX.get(p["id"])
        if not f:
            continue
        done.add(p["id"])
        for key, url in f["src"].items():
            assert p["sources"].get(key, url) == url, (p["id"], key)
            p["sources"][key] = url
        new = {(r["kind"], r.get("id")) for r in f["rules"]} | f["drop"]
        p["rules"] = [r for r in p["rules"] if (r["kind"], r.get("id")) not in new] + f["rules"]
        if f["papers"] is not None:
            p["papers"] = f["papers"]
        for key, value in f["more"].items():
            if value is not None:
                p[key] = value
        p["checked"] = DAY
    assert done == set(FIX), set(FIX) - done
    data["updated"] = DAY
    json.dump(data, open(path, "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1)
    print(len(done), "looked at again")
