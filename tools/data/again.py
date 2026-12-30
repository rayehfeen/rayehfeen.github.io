# Every page read again on 30 December 2026: what had changed, and what had been missed. Run after the other files.
import json
f='public/data/programmes.json'; d=json.load(open(f,encoding='utf8')); TODAY='2026-12-30'
P={p['id']:p for p in d['programmes']}
t=lambda ar,en:{'ar':ar,'en':en}
def rule(pid,kind,rid=None): return next(r for r in P[pid]['rules'] if r['kind']==kind and (rid is None or r.get('id')==rid))
def drop(pid,kind,rid=None): P[pid]['rules'].remove(rule(pid,kind,rid))
def add(pid,at=None,**r): L=P[pid]['rules']; L.insert(len(L) if at is None else at,r)
def note(pid,rid,ar,en,quote,src='main'): add(pid,kind='note',id=rid,text=t(ar,en),quote=quote,src=src)
WHO=t('شؤون الطلبة','Student affairs')
def still(pid,until,ar,en,quote,src='main',rid='enrolled',old=None):
    if old: drop(pid,*old)
    add(pid,kind='confirm',id=rid,still=until,text=t(ar,en),why=t('لازم تفضل طالب لحد ما البرنامج يخلص','You have to be a student until the programme ends'),who=WHO,quote=quote,src=src)
SUMMER=('هتفضل مقيّد في جامعتك لآخر الصيف',"You'll still be enrolled when the summer ends")

# Nobody could open the pages of these five, so the day they were last read stays.
UNREAD={'world-heritage','un-volunteers','weidenfeld','iaea-internship','wwoof'}
for i,p in P.items():
    if i not in UNREAD: p['checked']=TODAY

# Still a student when it ends: the year on the card now answers it.
still('cern-summer','2027-08-13',*SUMMER,'You remain enrolled as a full-time student',old=('note','enrolled'))
still('cern-openlab','2027-08-27',*SUMMER,rule('cern-openlab','note','enrolled')['quote'],rule('cern-openlab','note','enrolled')['src'],old=('note','enrolled'))
still('desy-summer','2027-09-09',*SUMMER,rule('desy-summer','note','enrolled')['quote'],rule('desy-summer','note','enrolled')['src'],old=('note','enrolled'))
still('epfl-e3','2028-08-31',*SUMMER,'you must have a student status at your home university','faq')
still('hzdr-summer','2027-09-30','هتفضل مقيّد لآخر سبتمبر ٢٠٢٧، أو اتقبلت تكمّل دراسة',"You'll be enrolled until the end of September 2027, or you've been accepted to keep studying",'you must remain enrolled at the university until end of September 2027','faq')
still('nus-iris','2027-10-29','هتفضل مقيّد في جامعتك لحد ما البرنامج يخلص',"You'll still be enrolled at your university when the programme ends",'maintain student status at your home university throughout the IRIS@NUS program')
still('eth-ssrf','2028-12-31','هتتخرج في ربيع ٢٠٢٩ أو بعده',"You'll graduate in spring 2029 or later",'is earliest in spring the year after the fellowship',rid='graduates-later')
for pid,rid,until in [('whoi-summer','not-graduating','2027-08-31'),('utokyo-utrip','return','2028-12-31'),('cshl-urp','middle-years','2027-12-31')]: rule(pid,'confirm',rid)['still']=until

# Cold Spring Harbor: from abroad only through a US university, or one that has an agreement with them.
p=P['cshl-urp']; rule('cshl-urp','level')['quote']='Current sophomores and juniors, or the equivalent, are eligible.'
rule('cshl-urp','confirm','middle-years').update(text=t('هترجع تكمّل البكالوريوس بعد الصيف',"You'll go back to your bachelor's after the summer"),why=t('محتاجين طالب لسه قدامه دراسة','They want students who still have a year or more to go'),quote="Students must be returning to an undergraduate degree program following their URP summer research experience")
rule('cshl-urp','major').update(text=t('بيولوجي أو كيميا أو هندسة أو حاسبات أو رياضة أو فيزيا','Biology, chemistry, engineering, computing, maths or physics'),quote='students with engineering, chemistry, computer science, math, or physics backgrounds are also encouraged to apply',
  yes=['biology','biochemistry','biotech','bioinformatics','ai-data','cs','statistics','maths','chemistry','physics','electrical-eng','mechanical-eng','computer-eng','civil-eng','chemical-eng','biomedical-eng','industrial-eng','materials-eng'],ask=['medicine','dentistry','pharmacy','nursing','physiotherapy','medical-lab','public-health','vet','agriculture','psychology','information-systems'])
add('cshl-urp',0,kind='country',of='study',**{'in':['US']},text=t('بتدرس في جامعة أمريكية، أو في جامعة ليها اتفاق مع المعمل','You study at a US university, or at one that has an agreement with the lab'),quote='Foreign students are eligible only if they are currently enrolled full-time at a U.S. college or university on a student visa',src='main')

# Digital Egypt Pioneers: round six is open.
p=P['depi']; p.pop('opens',None); p['sources']['faq']='https://depi.gov.eg/content/faqs'
p['calls']=[[TODAY,None]]; p['window']=t('مفتوح دلوقتي، والأولوية للي يسجّل الأول','Open now, first come first served')
p['deadlineFrom']={'quote':'تم فتح باب التسجيل للدورة السادسة - القبول بأولوية التسجيل - الأماكن محدودة','src':'main'}
p['rules']=[
 {'kind':'country','of':'nationality','in':['EG'],'text':t('مصري ومقيم في مصر','Egyptian, and living in Egypt'),'quote':'مصري الجنسية ومقيم بجمهورية مصر العربية','src':'faq'},
 {'kind':'country','of':'study','in':['EG'],'text':t('كليتك أو معهدك في مصر','Your faculty or institute is in Egypt'),'quote':'طلاب وخريجو الكليـــات والمعاهد العليا المصرية','src':'faq'},
 {'kind':'level','in':['bachelor','graduate','master','mastered'],'quote':'طلاب وخريجو الكليـــات والمعاهد العليا المصرية','src':'faq'},
 {'kind':'note','id':'tests','text':t('فيه امتحان إنجليزي، المستوى الرابع على الأقل، وامتحان تأهيلي للمسار',"There's an English test, level four at least, and an entry test for your track"),'quote':'يشترط اجتياز اختبار اللغة الإنجليزية بمستوى لا يقل عن المستوى الرابع، كما تتطلب جميع المسارات اجتياز اختبار تأهيل تقني','src':'faq'},
 rule('depi','note','one-track'),
 {'kind':'note','id':'service','text':t('الولاد: خلصوا الجيش، أو معفيين، أو مأجلين لحد يونيو ٢٠٢٧','Men must have finished military service, be exempt, or have it postponed until June 2027'),'quote':'للذكور: يجب أن يكون المتقدم قد أنهى فترة التجنيد أو معفي من التجنيد أو تم تأجيله للتجنيد حتى شهر يونيو 2027','src':'faq'}]

# Doha: the date is on the admission page of every college.
p=P['hbku']; p['sources']['dates']='https://www.hbku.edu.qa/en/admissions'; p['deadline']='2027-02-01T23:59:00+03:00'; p['noHour']=True
p['deadlineFrom']={'quote':'Admission application deadline for international graduate applicants 01 Feb 2027','src':'dates'}
note('hbku','app-fee','رسوم التقديم ٢٥٠ ريال ومابترجعش',"The application fee is QAR 250, and you don't get it back",'Non-refundable application fee (QAR 250)','cis')

p=P['ens-psl']; rule('ens-psl','level').update(ask=['graduate','master'],quote='You may apply if you are currently in your 3rd year of studies.')
rule('ens-psl','yearsDone').update(by='2027-10-15',quote='You may apply if you are currently in your 3rd year of studies.')
add('ens-psl',2,kind='age',max=25,quote='be no older than 25 years of age as of the application opening date (must not have turned 26)',src='main')
note('ens-psl','once','بتقدّم مرة واحدة بس في حياتك','You can only ever apply once','must not have previously applied to the SI')
p['papers']=[{'id':'cv','quote':'Curriculum vitae','src':'main'},{'id':'motivation','note':t('بالفرنساوي، من صفحة لـ٣','In French, one to three pages'),'quote':'Motivation letter (1 to 3 pages long','src':'main'},
 {'id':'proposal','note':t('٣ صفحات بالكتير','Three pages at most'),'quote':'Research project of 3 pages maximum','src':'main'},{'id':'transcript','note':t('كل السنين','Every year so far'),'quote':'complete transcripts for all university coursework','src':'main'}]

add('maastricht-high',kind='gpa',min=7.5,scale=10,quote='We only accept applications with a GPA of 7.5 out of 10 or higher',src='main')
add('maastricht-high',kind='age',max=35,quote='You are not older than 35 years of age on 1 September 2027.',src='main')
note('maastricht-high','no-master','الأولوية للي مامعاهوش ماجستير',"People without a master's come first","Preference will be given to candidates who have not yet obtained a master's degree")

add('wto-internship',1,kind='age',min=21,quote='be at least 21 years at the time of the internship',src='main')
rule('wto-internship','confirm','one-year')['quote']='with at least one year completed'
rule('ipsf-sep','level').update(quote='a recent graduate of their first pharmacy degree (up to four years after the date of their graduation)',src='faq')

p=P['taiwan-tiip']; p['deadlineFrom']={'quote':'2026-12-28 00:00:00 ~ 2027-01-15 23:59:59 GMT+8','src':'main'}
rule('taiwan-tiip','level').update({'in':['bachelor','graduate','master','mastered'],'quote':"Individuals who have already graduated and hold a Bachelor's or Master's degree."})
p['sources'].update(faq='https://as-dia.notion.site/FAQ_2027-417660c36c19807fa1e9f87abd5e8feb',about='https://tigp.sinica.edu.tw/pages/3127')
p['length']=t('شهرين، على ٣ دفعات من مايو لأغسطس','Two months, in three batches between May and August')
p['sessions']=[{'start':'2027-05-01','end':'2027-06-30'},{'start':'2027-06-01','end':'2027-07-31'},{'start':'2027-07-01','end':'2027-08-31'}]
note('taiwan-tiip','first-time','ماتكونش اشتركت فيه قبل كده',"You haven't taken part before",'have attended the TIIP program before','about')
REF=t('الدكتور بيبعته بنفسه قبل الميعاد','Your professor sends it in before the deadline')
p['papers']=[{'id':'passport','note':t('رقم الجواز مطلوب في الاستمارة','The form asks for your passport number'),'quote':'The passport No. is required on the online application form.','src':'faq'},
 {'id':'cv','quote':'Complete your CV and Statement of Purpose','src':'faq'},{'id':'statement','quote':'Complete your CV and Statement of Purpose','src':'faq'},{'id':'transcript','quote':'Upload your official academic transcript','src':'faq'},
 *[{'id':'letter','n':n,'note':REF,'quote':'submitted directly by your referees to the online recommendation portal before the deadline (Jan. 15th)','src':'faq'} for n in (1,2)],
 {'id':'english','optional':True,'quote':'English proficiency tests such as TOEFL, IELTS are not compulsory, but they are strongly suggested','src':'faq'}]
p['fare']={'housing':{'who':'pay','text':t('سكن جوه الأكاديمية بسعر معقول، من المرتب','Campus housing at a fair price, paid from your stipend'),'quote':'On-campus accommodation will be arranged with affordable price','src':'about'},
 'travel':{'who':'part','text':t('نص أرخص تذكرة رايح جاي، ١٥٠٠٠ دولار تايواني بالكتير','Half the cheapest return ticket, up to NTD 15,000'),'quote':"half of the cheapest route round-trip airfare of an economy class from the intern's hometown to Taipei",'src':'about'},
 'living':{'who':'them','text':t('٣٠٠٠٠ دولار تايواني في الشهر قبل الضرايب','NTD 30,000 a month before tax'),'quote':'NTD 30,000/month stipend (before tax)','src':'about'}}
rule('kaust-phd','note')['quote']='Fall 2027 admission is open to MS and PhD applicants'

# Singapore: their page only opens in a browser. These are its own words.
Q={'yearsDone':'Undergraduate applicants must have completed at least two years of undergraduate study by the start of the IRIS program.','gpa':'Have a minimum overall or major GPA of 3.5 on a 4.0 scale.'}
for k,q in Q.items(): rule('nus-iris',k)['quote']=q
rule('nus-iris','note','asean')['quote']='Priority will be given to ASEAN'
for x in P['nus-iris']['papers']: x['quote']={'transcript':'Academic transcript.','cv':'A detailed CV with no more than two A4 pages.','statement':'A personal statement that outlines your previous academic and research experiences','letter':'Two letters of recommendation, received by 15 January 2027.'}[x['id']]
P['nus-iris']['fare']['fees']={'who':'them','text':t('مجاني، وكمان التقديم','Free, and so is applying'),'quote':'Program and application are complimentary.','src':'main'}

# What it costs to apply.
note('aalto-masters','app-fee','رسوم التقديم ١٠٠ يورو','The application fee is €100','must pay a €100 application fee to apply for higher education in Finland')
note('oist-internship','app-fee','رسوم التقديم ٥٠٠٠ ين ومابترجعش',"The application fee is JPY 5,000, and you don't get it back",'The application fee for the Research Internship Program is 5,000 JPY')
note('knight-hennessy','seven-years','خلصت البكالوريوس من ٧ سنين بالكتير قبل ما تبدأ',"You finished your bachelor's no more than seven years before you start",'more than seven years before your intended enrollment date')

# 30 December is only a priority date: they go on reading what arrives after it.
p=P['millennium']; p['deadline']=None; p.pop('noHour',None); p['calls']=[[TODAY,None]]; p['window']=t('مفتوح، وبيراجعوا الطلبات أول بأول','Open now. They read applications as they come in')
p['deadlineFrom']={'quote':'The application for this round is reviewed on a rolling basis','src':'main'}
p=P['gates-cambridge']; p['calls'][0][1]='2027-01-06'; p['window']=t('٨ ديسمبر أو ٦ يناير، حسب الكورس','8 December or 6 January, depending on the course')
p['deadlineFrom']['quote']='usually either Tuesday 8th December 2026 or Wednesday 6th January 2027'

P['world-heritage']['sources']['news']='https://whc.unesco.org/en/news/2946'
note('world-heritage','not-yet','معسكرات ٢٠٢٧ لسه ما اتعلنتش. المنظمات بتقدّم عليها لحد ٢٤ يناير',"The 2027 camps aren't listed yet. Organisations can still put theirs forward until 24 January",'Please submit your application at the latest by 24 January 2027','news')

d['updated']=TODAY
json.dump(d,open(f,'w',encoding='utf8',newline='\n'),ensure_ascii=False,indent=1)
print(len(d['programmes']),'entries,',sum(p['checked']==TODAY for p in P.values()),'read again')
