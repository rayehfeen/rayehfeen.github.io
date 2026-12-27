# Writes the volunteering rides into public/data/programmes.json: python tools/data/volunteer.py public/data/programmes.json
# Same rule as more.py: every fact carries its sentence and its page, and a page that is silent is written as silent.
import json,sys
F=sys.argv[1]; D="2026-12-25"
T=lambda ar,en:{"ar":ar,"en":en}
q=lambda s,src="main":{"quote":s,"src":src}
OURS={"ours":True,"src":"main"}
NOT=T("صفحتهم مش كاتبة","Their page doesn't say"); SILENT=lambda src="main":dict(who="unknown",text=NOT,**q(None,src))
NONE=lambda src="main":dict(who="none",text=T("مش محتاج، من بيتك","Not needed, since you do it from home"),**q(None,src))
R=lambda kind,quote,**k:dict(kind=kind,**k,**quote)
new=[]
def add(id,city,what,name,host,scene,apply,sources,rules,fare,length,dq,country=None,papers=(),**k):
    new.append(dict(id=id,kind="volunteer",city=city,what=what,name=name,host=host,country=country,scene=scene,email=None,checked=D,added=D,apply=apply,sources=sources,deadline=None,deadlineFrom=dq,length=length,**k,rules=rules,papers=list(papers),fare=fare))

EU="AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split()
NEAR="AL DZ AM AZ BY BA EG GE IS IL JO XK LB LY LI MD ME MA MK NO PS RU RS SY TN TR UA".split()
E="https://youth.europa.eu/solidarity/"
add("solidarity-corps",T("مشروع في أوروبا","A project in Europe"),T("تطوّع أسابيع أو شهور، والسفر والسكن والأكل عليهم","Volunteer for weeks or months with travel, housing and food covered"),T("فيلق التضامن الأوروبي","European Solidarity Corps"),"European Union","europe",
    E+"young-people/volunteering_en",{"main":E+"young-people/volunteering_en","who":E+"register/check_en","age":E+"faq/3_en"},
    [R("age",q("you cannot start an activity until you have reached 18. Also, you must not be older than 30 at the start of the activity","age"),min=18,max=30),
     R("country",q("you must legally reside in an EU country, or in one of the following non-EU countries","who"),of="study",**{"in":EU+NEAR},text=T("عايش في الاتحاد الأوروبي أو بلد من القايمة، ومصر فيها","You live in the EU or a country on their list, which includes Egypt")),
     R("confirm",q("2 organisations must be involved"),id="project",text=T("سجّلت على موقعهم ولقيت مشروع مناسب","You've registered and found a project that suits you"),why=T("التقديم على كل مشروع لوحده، ومعاه منظمة من بلدك بتساعدك","You apply to each project separately, with help from an organisation near you"),who=T("قايمة المنظمات على موقعهم","The organisation list on their site")),
     R("note",q("costs related to specific needs (e.g. additional help, reinforced mentorship, disability, visa, etc.)"),id="visa",text=T("مصاريف الفيزا ممكن تتغطى. اسأل المشروع","They might cover visa costs, so ask the project"))],
    dict(housing=dict(who="them",text=T("عليهم، ومعاه الأكل","Covered, food included"),**q("basic costs (your travel to and from the project, accommodation and food)")),travel=dict(who="them",text=T("رايح جاي عليهم","Return travel covered"),**q("basic costs (your travel to and from the project, accommodation and food)")),living=dict(who="them",text=T("مصروف جيب","Pocket money"),**q("pocket money for personal expenses"))),
    T("من أسبوعين لـ١٢ شهر","Two weeks to 12 months"),q("Individual volunteering can last between 2 weeks and 12 months"),region="europe",how=T("كل مشروع ليه ميعاد لوحده. سجّل من ١٧ سنة وابدأ من ١٨.","Every project has its own dates. You can register at 17 and start at 18."))

FI="https://inside.fifa.com/tournament-organisation/volunteers/media-releases/volunteer-applications-open-womens-world-cup-brazil-2027"
FN="https://inside.fifa.com/en/news/brazil-2027-more-than-doubles-womens-world-cup-volunteer-application-record"
add("fifa-volunteers",T("البطولة الجاية","The next cup"),T("سجّل مع متطوعين فيفا، وقدّم أول ما بطولة تفتح","Join FIFA's volunteers and apply when a tournament opens"),T("مجتمع متطوعين فيفا","FIFA Volunteer Community"),"FIFA","stadium",
    "https://volunteer.fifa.com/",{"main":FI,"news":FN},
    [R("age",q("at least 18 years of age at the time of application"),min=18),
     R("confirm",q("prospective volunteers should join or log in to the FIFA Volunteer Community"),id="open-cup",text=T("سجّلت، ولقيت بطولة فاتحة تقديم","You've joined, and there's a tournament taking applications"),why=T("كاس العالم للسيدات ٢٠٢٧ في البرازيل وصل للمقابلات من أكتوبر، فغالبًا اللي جاي بطولة بعده","The 2027 Women's World Cup in Brazil reached interviews in October, so expect a later tournament"),who=T("موقع متطوعين فيفا","FIFA's volunteer site")),
     R("note",q("A record-breaking 161,000 people from 183 countries have applied","news"),id="crowd",text=T("الزحمة كبيرة: ١٦١ ألف قدّموا على ٦٠٠٠ مكان في ٢٠٢٧. قدّم أول يوم","It's competitive: 161,000 people applied for about 6,000 places in 2027. Apply on day one")),
     R("note",q("No previous volunteering experience is required"),id="no-experience",text=T("مش محتاج خبرة","No experience needed"))],
    dict(housing=SILENT(),travel=dict(who="unknown",text=T("تذكرة الطيران مش مكتوبة. المواصلات جوه المدينة عليهم","They don't mention flights. Transport within the city is covered"),**q("transport solutions within the Host City")),living=dict(who="part",text=T("وجبات في الورديات ولبس البطولة","Uniform and meals during shifts"),**q("provided with meals during their shifts"))),
    T("كام وردية وقت البطولة","A few shifts during the tournament"),q("available to commit to between seven and ten shifts"),how=T("سجّل دلوقتي في مجتمع المتطوعين، ولما بطولة تفتح املا الطلب والاختبار القصير.","Join the community now. When a tournament opens, fill in the form and the short online test."))

W="https://wwoof.net/"
add("wwoof",T("مزرعة","A farm"),T("عيش مع عيلة فلاحين واشتغل معاهم، والسكن والأكل عليهم","Live with a farming family and help out, with bed and food included"),T("ووف: مزارع عضوية حوالين العالم","WWOOF, organic farms worldwide"),"WWOOF","farm",W+"howitworks/",{"main":W+"howitworks/","home":W},
    [R("confirm",q("first choose your destination and then sign up with that local WWOOF group"),id="group",text=T("اخترت البلد وسجّلت في مجموعة ووف بتاعتها","You've chosen a country and joined its WWOOF group"),why=T("كل بلد ليها مجموعة واشتراك وشروط سن لوحدها","Each country has its own group, membership and age rules"),who=T("خريطة البلاد على موقعهم","The country map on their site")),
     R("confirm",OURS,id="visa",text=T("سألت عن الفيزا المناسبة للبلد دي","You've checked which visa that country requires"),why=T("بلاد كتير بتعتبر المساعدة في مزرعة شغل","Many countries count helping on a farm as work"),who=T("سفارة البلد","That country's embassy")),
     R("note",q("no money exchanged between hosts and WWOOFers"),id="no-money",text=T("مفيش فلوس بينك وبين صاحب المزرعة","No money changes hands between you and the farmer"))],
    dict(housing=dict(who="them",text=T("عندهم","With the hosts"),**q("Hosts offer accommodation and meals")),travel=SILENT(),living=dict(who="part",text=T("الأكل عليهم، ومن غير مصروف","Food is covered, but there's no pocket money"),**q("Hosts offer accommodation and meals"))),
    T("إنت وصاحب المزرعة بتتفقوا","You arrange it with the farmer"),q("first choose your destination and then sign up with that local WWOOF group"),how=T("مافيش ميعاد. اختار البلد، سجّل، وكلّم المزرعة.","No deadline. Choose a country, sign up and message a farm."))

H="https://www.helpx.net/"
add("helpx",T("بيت أو مزرعة","A home or a farm"),T("ساعد ٤ ساعات في اليوم، والسكن والأكل قصادهم","Help out for about four hours a day in exchange for a bed and meals"),T("هيلب إكس","HelpX"),"HelpX","farm",H,{"main":H},
    [R("confirm",q("Helpers should never turn up without prior arrangement"),id="agreed",text=T("اتفقت مع المضيف على الشغل والسكن قبل ما تسافر","You've agreed the work and the accommodation with the host before you travel"),why=T("اقرا رأي اللي راحوا قبلك واسأل كتير","Read their reviews and ask plenty of questions"),who=T("المضيف","The host")),
     R("confirm",OURS,id="visa",text=T("سألت عن الفيزا المناسبة","You've checked which visa you need"),why=T("بلاد كتير بتعتبر المساعدة دي شغل","Many countries count this as work"),who=T("سفارة البلد","That country's embassy"))],
    dict(housing=dict(who="them",text=T("عند المضيف","With the host"),**q("receives free accommodation and meals for their efforts")),travel=SILENT(),living=dict(who="part",text=T("الأكل عليهم في الغالب","Food is usually covered"),**q("receives free accommodation and meals for their efforts")),fees=dict(who="you",text=T("٢٠ يورو كل سنتين عشان تكلّم كل المضيفين","20 euros for two years of access to all hosts"),**q("Premier membership costs 20 Euros for 2 years"))),
    T("إنت والمضيف بتتفقوا","You arrange it with the host"),q("the helper works an average of 4 hours per day"))

S="https://sci.ngo/volunteer-with-us/"
add("sci-camps",T("معسكر دولي","A volunteer camp"),T("أسبوعين أو تلاتة مع ناس من كل بلد في مشروع بيخدم أهل المكان","Two or three weeks on a local project with people from all over the world"),T("الخدمة المدنية الدولية","Service Civil International"),"SCI","camp",S,{"main":S},
    [R("confirm",q("Contact your local organisation"),id="branch",text=T("لقيت منظمة قريبة منك بتبعت متطوعين معاهم","You've found an organisation near you that sends volunteers through them"),why=T("التقديم غالبًا عن طريق منظمة في بلدك","You usually apply through an organisation in your country"),who=T("قايمة الفروع والشركا على موقعهم","The list of branches and partners on their site")),
     R("note",q("open to everyone, without any distinction of sex, race, religion, ability or ideology"),id="everyone",text=T("مفتوح لكل الناس","Open to everyone"))],
    dict(housing=SILENT(),travel=SILENT(),living=SILENT(),fees=dict(who="you",text=T("اشتراك، وبيقولوا إنه قليل","A small fee"),**q("keeping participation fees low"))),
    T("أسبوعين لـ٣ أسابيع. وفيه من شهر لسنة","Two to three weeks. Longer ones run 1 to 12 months"),q("for a period of two to three weeks"))

I="https://www.icye.org/volunteering/"
add("icye",T("عند عيلة بره","With a host family"),T("تطوّع وعيش مع عيلة من البلد","Volunteer and live with a local family"),T("آي سي واي إي","ICYE"),"ICYE","camp",I,{"main":I,"list":"https://www.icye.org/"},
    [R("age",q("For anyone aged 18 and above"),min=18),
     R("country",q("If your country of origin is not listed, it means there is currently no ICYE National Committee there, and unfortunately it is not possible to participate"),of="either",**{"in":"AR AT BO BR CO CR DK EC FI FR DE GH HN IS IN ID IT JP KE MX MA MZ NP NZ NG PE PL RU ZA KR ES CH TW TZ TH TR UG GB US".split()},text=T("بلدك أو البلد اللي عايش فيها عندها فرع ليهم. مصر لسه مش في القايمة","The country you're from or live in has a member organisation. Egypt isn't on the list yet")),
     R("note",q("Long-term volunteering is open to young people aged 18 to 30 years"),id="long",text=T("البرامج الطويلة لحد ٣٠ سنة","Longer stays are for ages 18 to 30"))],
    dict(housing=dict(who="part",text=T("مع عيلة، وتمنه في الاشتراك","With a family, included in the fee"),**q("Food and accommodation within a local family")),travel=SILENT(),living=dict(who="part",text=T("الأكل داخل في الاشتراك","Food is included in the fee"),**q("Food and accommodation within a local family")),fees=dict(who="you",text=T("اشتراك بيحدده فرع بلدك","Your country's member organisation sets the fee"),**q("applications, fees and processes are managed locally by each ICYE Member Organisation"))),
    T("من ٤ لـ١٦ أسبوع، أو من ٦ لـ١٢ شهر","4 to 16 weeks, or 6 to 12 months"),q("Short-Term (4–16 weeks)"))

A="https://aiesec.org/global-volunteer"
add("aiesec",T("مشروع في ٦٠ بلد","60 countries"),T("مشاريع تطوّع للطلبة، ومعاك فريق هنا وفريق هناك","Volunteer projects for students, with a team at home and at your destination"),T("المتطوع العالمي، آيسك","AIESEC Global Volunteer"),"AIESEC","camp",A,{"main":A},
    [R("confirm",q("Use the filters in our search page and find the projects that you are most interested in"),id="project",text=T("لقيت مشروع مناسب وسألت عن رسوم آيسك","You've found a project and asked about AIESEC's fee"),why=T("صفحتهم مش كاتبة الرسوم، فاسأل فرع جامعتك قبل ما تمضي","Their page doesn't mention the fee, so ask your university's branch before you sign up"),who=T("فرع آيسك في جامعتك","The AIESEC branch at your university")),
     R("note",q("Life and health insurance is mandatory for taking part in an AIESEC program"),id="insurance",text=T("لازم تأمين صحي وتأمين على الحياة","Life and health insurance is required"))],
    dict(housing=SILENT(),travel=SILENT(),living=dict(who="ask",text=T("بيقولولك التكلفة الأساسية قبل ما تسافر","They'll tell you the basic living costs before you go"),**q("You will get information about accommodation and basic living costs"))),
    NOT,q("After you apply for a project you will be contacted by us"))

V="https://whc.unesco.org/en/whvolunteers/"
add("world-heritage",T("موقع أثري","A heritage site"),T("معسكرات في مواقع التراث العالمي: ترميم وتوعية","Camps at World Heritage sites: conservation and outreach"),T("متطوعي التراث العالمي، اليونسكو","UNESCO World Heritage Volunteers"),"UNESCO","heritage",V,{"main":V},
    [R("confirm",q("The World Heritage Volunteers action camps are organised by local youth organisations, NGO’s, heritage or education related institutions"),id="camp",text=T("لقيت معسكر ٢٠٢٧ مناسب وقريت شروطه","You've found a 2027 camp and read its rules"),why=T("كل معسكر بتنظمه جهة محلية بشروطها ورسومها","Each camp is run locally with its own rules and costs"),who=T("صفحة حملة ٢٠٢٧","The 2027 campaign page")),
     R("note",q("Each action camp accommodates ten to thirty national and international volunteer participants"),id="size",text=T("من ١٠ لـ٣٠ متطوع في المعسكر","10 to 30 volunteers per camp"))],
    dict(housing=SILENT(),travel=SILENT(),living=SILENT()),
    T("١٠ أيام على الأقل","At least 10 days"),q("The action camps generally have a minimum of 10 full days of activities"))

U="https://app.unv.org/"
add("un-volunteers",T("الأمم المتحدة","United Nations"),T("تطوّع مع الأمم المتحدة في بلدك أو بره أو أونلاين","Volunteer with the UN at home, abroad or online"),T("متطوعي الأمم المتحدة","UN Volunteers"),"UNV","un",U,{"main":U},
    [R("confirm",OURS,id="assignment",text=T("لقيت إعلان وقريت خانة السن والخبرة والجنسية","You've found an assignment and checked its age, experience and nationality requirements"),why=T("كل إعلان بشروط. اللي مكتوب عليه National لأهل البلد أو المقيمين فيها","Each one has its own rules. The ones marked \"National\" are only for that country's citizens or residents"),who=T("صفحة الإعلان","The assignment's page"))],
    dict(housing=SILENT(),travel=SILENT(),living=SILENT()),
    T("من شهور لسنة، حسب الإعلان","A few months to a year, depending on the assignment"),OURS)

Z="https://www.zooniverse.org/get-involved/volunteer"
add("zooniverse",T("من بيتك","From home"),T("ساعد علماء في أبحاث حقيقية من موبايلك، وخد شهادة","Help scientists with real research from your phone, and get a certificate"),T("زونيفرس","Zooniverse"),"Zooniverse","home",Z,{"main":Z},
    [R("note",q("There is no minimum time requirement"),id="time",text=T("اشتغل على قد وقتك","Do as much or as little as you like")),
     R("note",q("Generate an official certificate verifying your efforts on the Zooniverse platform"),id="certificate",text=T("بتطلّع شهادة تنفعك في الـCV","You can print a certificate for your CV"))],
    dict(housing=NONE(),travel=NONE(),living=NONE()),T("على قد وقتك","As long as you like"),q("just start classifying"),region="home")

B="https://translatorswithoutborders.org/meet-the-twb-community/"
add("twb",T("ترجمة من بيتك","Translate from home"),T("ترجم لمنظمات الإغاثة وخد شهادات","Translate for aid organisations and earn certificates"),T("مترجمون بلا حدود","Translators without Borders"),"TWB","home","https://twbplatform.org/",{"main":B},
    [R("language",q("dedicated language enthusiasts"),anyOf=["en","fr","de","es","it","tr"],text=T("لغة تانية جنب العربي","A second language")),
     R("note",q("Learn and earn certificates that will help you improve your language skills and also boost your resume"),id="certificate",text=T("فيه دورات وشهادات","Includes courses and certificates"))],
    dict(housing=NONE(),travel=NONE(),living=NONE()),T("على قد وقتك","As long as you like"),q("dedicated language enthusiasts"),region="home")

d=json.load(open(F,encoding="utf8"))
d["programmes"]=[p for p in d["programmes"] if p["kind"]!="volunteer"]+new
json.dump(d,open(F,"w",encoding="utf8",newline="\n"),ensure_ascii=False,indent=1)
print(len(new),len(d["programmes"]))
