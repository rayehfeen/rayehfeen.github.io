// The public website, written once per language from the same data the app uses.
import { html } from '../public/js/ui/dom.js';
import { shortDate, num } from '../public/js/ui/words.js';
import { talk, count } from '../public/js/ui/talk.js';
import { askView, rankView, freshUi } from '../public/js/ui/ask.js';
import { skyline, busBack, busFront, wifiBus, busMark, saying, teaTray } from '../public/js/ui/art.js';
import { icon } from '../public/js/ui/bits.js';
import { after } from '../public/js/settings.js';
import { draftFrom } from '../public/js/core/ask.js';
import { shown } from '../public/js/core/browse.js';
import { LINES, FIRST } from '../public/js/core/lines.js';
import { judge } from '../public/js/core/check.js';
import { money } from '../public/js/core/money.js';
import { leavingWithin } from '../public/js/core/times.js';
import { countryName } from '../public/js/core/countries.js';
import { mailTo, mailIdea } from '../public/js/core/mail.js';

const T = {
  ar: {
    other: 'English', snow: 'التلج والزينة', nav: ['الخطوط', 'لجنة الورق', 'جوازك', 'خط الواي فاي', 'التطبيق'], soon: 'قريبًا', h1: 'رايح فين؟',
    sub: 'قول لنا إنت مين الأول. بعدها نوريك تركب إيه، وورقك ناقص إيه.', about: 'فرص لطلبة ثانوي والجامعة والخريجين: منح وتدريب وبحث علمي وتبادل ومسابقات وكورسات وتطوّع. جاوب على كام سؤال وشوف تركب أنهي فرصة، وورقك ناقص إيه. مجاني ومن غير حساب.',
    note: 'مجاني، ومن غير حساب، وإجاباتك على جهازك.', again: 'ليك كارنيه هنا.', againGo: 'ادخل الموقف',
    lines: 'كل مرحلة ليها خطوطها', linesP: 'مش هنقترح عليك اسم قبل ما نعرفك. اختار خط، وهنسألك كام سؤال.', ready: (n) => count(n, 'برنامج واحد', 'برنامجين', 'برامج', 'برنامج'),
    daily: (ads, lists) => `والجديد بيوصل كل يوم: لفّينا على ${num(lists, 'ar')} قايمة ولقينا ${num(ads, 'ar')} إعلان.`, dailyP: 'مش هنرميهم عليك. بنوريك ٦ على مقاسك، والباقي لو طلبته.', dailyGo: 'شوف اللي لسه واصل',
    leaving: (n) => `${count(n, 'رحلة واحدة هتتحرك', 'رحلتين هيتحركوا', 'رحلات هيتحركوا', 'رحلة هيتحركوا')} خلال أسبوع.`, leavingP: 'جاوب على الأسئلة ونوريك مين فيهم ينفعك، وفاضل قد إيه.',
    h2: 'نوقّفك هنا أحسن ما يرفضوك هناك', p2: 'بنراجع شروط البرنامج سطر سطر، ونقولك الورقة الناقصة وميعادها. ولو صفحتهم مش كاتبة حاجة، بنقولك اسأل الأول.',
    sheet: 'مثال: رايح أوكيناوا؟ ورّيني ورقك', papers: ['بيان الدرجات', 'CV', 'جواب توصية', 'خطاب شخصي'], have: 'معايا', missing: 'ناقص', full: 'ورقك كامل', short: 'ورقك ناقص', try: 'جرّب: كمّل الورق', undo: 'رجّع الورق ناقص',
    pass: 'جوازك بيفرق', passP: 'فيه منح لجنسيات معينة بس. عشان كده بنسأل عن جنسيتك والبلد اللي بتدرس فيها، حتى لو إنت بره بلدك.', py: 'خط الواي فاي', pyP: 'شغل أونلاين من غير مواصلات. المحطة الوحيدة: بيتك.', pyScam: 'وعلى أوله كمين للنصابين', pyRules: [['عايزين منك فلوس عشان يشغّلوك', 'يقف'], ['"كلّمنا على الواتساب" ومفيش اسم شركة', 'يقف'], ['شغل واضح، وعقد، وطريقة دفع معروفة', 'يعدّي']], pyWait: 'لسه بندوّر على باسورد الواي فاي. الخط هيفتح قريب.', pyNow: 'لحد ما يفتح: تطوّع من البيت',
    passNote: (n) => `عدد البرامج المفتوحة لكل جنسية، من ${num(n, 'ar')} برنامج راجعناهم.`,
    h3: 'الأجرة على مين؟', fareP: (d) => `بنكتب اللي في صفحاتهم الرسمية بس. لو مش مكتوب مين بيدفع، مابنسمّيهاش منحة. آخر مراجعة ${d}.`, fares: { full: ['عليهم كلها', 'المصاريف والسكن والمصروف'], need: ['حسب دخل أهلك', 'بيكمّلوا اللي أهلك مش قادرين عليه'], part: ['جزء عليهم', 'والباقي عليك'], none: ['عليك', 'من غير مرتب ولا سكن'], home: ['مفيش أجرة', 'من بيتك'], ask: ['مش كاتبين', 'لازم تسأل الأول'] },
    back: 'المكتوب على ضهر العربية', another: 'عربية تانية',
    cafe: 'القهوة', cafeH: 'قهوة الموقف', cafeP: 'اسأل واحد راح قبلك، أو احكي اتقبلت إزاي. كل بوست بيتقري قبل ما ينزل.', cafeSeat: 'الكرسي مجاني، ومش لازم لأي حاجة تانية في الموقع.', cafeGo: 'ادخل القهوة',
    h4: 'خدها معاك', p4: 'نفس الموقف على شاشة موبايلك، بيفتح من غير نت وبيفكّرك بالمواعيد. وبيحدّث نفسه لوحده.', install: 'ثبّته من المتصفح', open: 'افتح التطبيق', android: 'نزّل تطبيق أندرويد', androidWhy: 'بعد التنزيل افتح الملف واضغط تثبيت. موبايلك هيسأل الأول عشان التطبيق نازل من موقعنا، مش من المتجر.',
    iphone: 'على الآيفون: افتح الموقع في سفاري، اضغط مشاركة، وبعدها إضافة إلى الشاشة الرئيسية.', others: 'من غير ملف على أندرويد: افتح قايمة كروم، واختار "تثبيت التطبيق".',
    who: 'إحنا مين', whoAbout: 'موقف فرص مجاني ومستقل للطلبة. بنراجع إزاي، ومابنعملش إيه، وتكلّمنا إزاي لو لقيت غلطة.',
    whoText: [['إيه المكان ده؟', 'موقف فرص للطلبة: منح وتدريب وبحث وتبادل وكورسات وتطوّع. مشروع مستقل ومجاني، مش تابع لجامعة ولا سفارة ولا مكتب سفر.'], ['بنراجع إزاي؟', 'كل شرط كاتبينه تحته الجملة اللي جبناه منها، ولينك صفحتهم الرسمية، ويوم ما راجعناه. ولو صفحتهم مش كاتبة مين بيدفع، بنقولك اسأل، ومابنسمّيهاش منحة.'], ['وإيه اللي لسه ماراجعناهوش؟', 'صفحة "لسه واصل". دي إعلانات بتتلم كل يوم لوحدها من مواقع تانية، ولسه ماراجعناها واحدة واحدة. اقرا صفحتها الرسمية كويس قبل ما تقدّم.'], ['اللي مابنعملوش', 'مابنقدّمش مكانك، ومالناش دعوة بمين بيتقبل، ومابناخدش منك فلوس. لو حد طلب فلوس باسمنا، ده مش إحنا.']],
    talkTo: 'لقيت غلطة؟', talkToP: 'المواعيد بتتغيّر، وإحنا كمان بنغلط. ابعت لنا ونصلّحها. ولو تعرف فرصة مش هنا، قول لنا عليها.', mailWrong: 'بلّغ عن غلطة', mailIdea: 'ابعت فرصة تعرفها', mailNote: 'الزرار بيفتح الإيميل عندك. ولو مافتحش، العنوان:',
    foot: 'مجاني للطلبة. وأي إعلان مكتوب عليه إعلان.', guide: 'كل الفرص بالاسم', privacy: 'خصوصيتك', all: 'كل الرحلات', home: 'الرئيسية', allYear: 'طول السنة', lost: 'العربية دي مش هنا', lostP: 'الصفحة اللي بتدوّر عليها مش موجودة. ارجع الموقف.',
    policy: [['على جهازك بس', 'الـCV بيتقري على جهازك ومش بيتبعت لأي مكان. بنحفظ منه سطور قصيرة على الجهاز عشان رأي التبّاع (زي اسم مشروع أو تدريب)، من غير اسمك ولا رقمك ولا إيميلك. إجاباتك وتقديماتك وملاحظاتك محفوظين في المتصفح ده، وتقدر تمسحهم من صفحة الكارنيه.'], ['تطبيق أندرويد', 'لما تفتحه، بيسأل موقعنا لو فيه نسخة أو فرص أحدث وبينزّلها. مابيبعتش حاجة عنك.'], ['لما تسأل التبّاع', 'لو ضغطت "اسأل"، سؤالك وشروط البرنامج وإنت محقق أنهي شرط، وتخصصك ومرحلتك وورقك، بيتبعتوا لذكاء اصطناعي على سيرفرات Cloudflare. مابنبعتش اسمك، فماتكتبوش في السؤال. ومابنحفظش السؤال ولا الرد.'], ['لما تبلّغ عن غلط', 'بيوصلنا اسم البرنامج والنتيجة اللي ظهرتلك والشروط اللي مش واضحة بس، من غير الكارنيه بتاعك. وبيتمسح بعد ٩٠ يوم.'], ['حد الاستخدام', 'عشان الخدمة تفضل مجانية، بنعدّ عدد أسئلة كل جهاز في اليوم برقم مشفّر بيتغيّر كل يوم وبيتمسح بعد يومين.'], ['لما تبعت رحلة لحد', 'الرسالة فيها اسم البرنامج وميعاده واللينك بس، ومفيهاش حاجة عنك.'], ['لما تبعت لصاحبك "روحوا سوا"', 'اللينك فيه تخصصك وسنتك ولغاتك بس، من غير اسم ولا معدل ولا ورق. اللي معاه اللينك يقدر يشوفهم.'], ['من غير تتبّع', 'مفيش كوكيز، ولا إعلانات بتتابعك، ولا أدوات إحصا.'], ['نسختك المحفوظة', 'صورة الكارنيه فيها إجاباتك وتقديماتك وملاحظاتك في كود. خليها ليك.']],
  },
  en: {
    other: 'عربي', snow: 'Snow and lights', nav: ['Opportunities', 'Checkpoint', 'Your passport', 'The Wi-Fi Line', 'The app'], soon: 'Coming soon', h1: 'Where to?',
    sub: "Answer a few questions. See what you can actually apply for, and what's missing.", about: "Scholarships, internships, research, exchanges, contests, courses and volunteering for high school students, university students and graduates. Answer a few quick questions to find what you can actually apply for, and see what's missing. Free, no account needed.",
    note: 'Free, no account, stays on your device.', again: 'Welcome back!', againGo: 'Back to the station',
    lines: 'Pick your line', linesP: "Every stage has its own lines. Choose one, tell us a bit about you, and we'll only suggest what fits.", ready: (n) => (n === 1 ? '1 programme' : `${n} programmes`),
    daily: (ads, lists) => `New listings every day. ${ads} right now, from ${lists} sources.`, dailyP: "We won't dump them all on you. You'll see the six that fit you best, and the rest whenever you want.", dailyGo: "See what's new",
    leaving: (n) => `${n} ${n === 1 ? 'ride leaves' : 'rides leave'} in the next 7 days.`, leavingP: "Answer the questions and we'll show you which ones suit you, and how long you have.",
    h2: 'Better to get stopped here than rejected there', p2: "We check every requirement line by line, then tell you what you're missing and when it's due. If their page isn't clear, we'll tell you to ask before you apply.",
    sheet: 'Example: off to Okinawa? Papers, please.', papers: ['Transcript', 'CV', 'Recommendation letter', 'Personal statement'], have: 'Ready', missing: 'Missing', full: 'Good to go', short: 'Missing docs', try: 'Try it: add the missing docs', undo: 'Take them away again',
    pass: 'Your passport makes a difference', passP: "Some scholarships are only open to certain nationalities. That's why we ask where you're from and where you study, even if you live abroad.", py: 'The Wi-Fi Line', pyP: 'Online work, zero commute. The only stop is home.', pyScam: 'Scammers get pulled over', pyRules: [['They want you to pay before you start', 'Stopped'], ['"Message us on WhatsApp", no company name', 'Stopped'], ['Clear work, a contract and a normal way to get paid', 'Let through']], pyWait: "We're still looking for the Wi-Fi password. This line opens soon.", pyNow: 'Until then, volunteer from home',
    passNote: (n) => `Programmes open to each nationality, out of the ${n} we've checked.`,
    h3: "Who's paying?", fareP: (d) => `We only go by what's on their official page. If it doesn't say who pays, we won't call it funded. Last checked ${d}.`, fares: { full: ['Fully funded', 'Tuition, housing and living costs'], need: ['Based on family income', "They cover what your family can't"], part: ['Partly funded', 'You cover the rest'], none: ['You pay', 'No salary, no housing'], home: ['Free', 'You do it from home'], ask: ['Not stated', 'Ask them first'] },
    back: 'Written on the back of the bus', another: 'Next bus',
    cafe: 'Café', cafeH: 'The station café', cafeP: "Ask someone who's already been, or share how you got in. Every post is checked before it goes up.", cafeSeat: "Joining is free, and you don't need it for anything else on the site.", cafeGo: 'Take a look',
    h4: 'Take it with you', p4: 'The whole station, on your phone. It works offline, reminds you about deadlines and keeps itself up to date.', install: 'Install from your browser', open: 'Open the app', android: 'Download for Android', androidWhy: "Once it's downloaded, open the file and tap Install. Your phone will check with you first, because the app comes from our site and not the Play Store.",
    iphone: 'On iPhone: open this site in Safari, tap Share, then Add to Home Screen.', others: 'On Android without the download: open the Chrome menu and tap "Install app".',
    who: 'About us', whoAbout: 'A free, independent station for student opportunities. How we check things, what we never do, and how to reach us when something is wrong.',
    whoText: [['What is this place?', "A station for student opportunities: scholarships, internships, research, exchanges, courses and volunteering. It's free and independent. No university, embassy or travel agency runs it."], ['How do we check things?', "Under every requirement you'll find the sentence it came from, a link to their official page and the day we checked. If their page doesn't say who pays, we tell you to ask, and we won't call it funded."], ["What haven't we checked?", "Everything under \"Just in\". Those listings are collected automatically from other sites every day, and we haven't checked them one by one. Read the official page carefully before you apply."], ["What we don't do", "We don't apply for you, we have no say in who gets in, and we never take money from you. If someone asks you for money in our name, it isn't us."]],
    talkTo: 'Spotted a mistake?', talkToP: "Dates change, and we get things wrong too. Write to us and we'll fix it. If you know an opportunity that isn't here, tell us about that too.", mailWrong: 'Report a mistake', mailIdea: 'Send us an opportunity', mailNote: "The button opens your email app. If it doesn't, here's the address:",
    foot: 'Free for students. Ads are always labelled.', guide: 'Every opportunity, by name', privacy: 'Your privacy', all: 'All rides', home: 'Home', allYear: 'All year', lost: 'Wrong stop', lostP: "There's nothing at this address. Head back to the station.",
    policy: [['It stays on your device', "We read your CV on your device and never send it anywhere. A few short lines from it, like a project or an internship, stay on your device so the conductor can give you an opinion. Your name, phone number and email aren't kept. Your answers, applications and notes are saved in this browser, and you can delete them from your profile at any time."], ['The Android app', "When you open it, it checks our site for a newer version and new opportunities, then downloads them. It doesn't send anything about you."], ['When you ask the conductor', "If you press \"Ask\", we send your question, the programme's rules and which ones you meet, your major, your stage and your documents to an AI running on Cloudflare's servers. We don't send your name, so please don't type it in your question. We don't keep the question or the answer."], ['When you report a mistake', "We get the programme's name, the result you saw and the rules that weren't clear. Nothing from your profile. We delete it after 90 days."], ['Usage limits', "To keep this free, we count how many questions each device asks per day. We use a scrambled number that changes daily and is deleted after two days."], ['When you share a ride', "The message only includes the programme's name, its deadline and the link. Nothing about you."], ['When you send a "Bring a friend" link', 'The link includes your major, your year and your languages. No name, grades or documents. Anyone with the link can see those three things.'], ['No tracking', "No cookies, no ads that follow you around, no analytics."], ['Your saved copy', 'The profile picture you save has your answers, applications and notes stored in its code, so keep it to yourself.']],
  },
};

/** What the app's page may talk to. Nothing but this site, until the owner turns sign-in on. */
export const appPolicy = (firebase, url, counter) => ["default-src 'self'", firebase && "script-src 'self' https://www.gstatic.com https://apis.google.com", firebase && `frame-src https://${firebase.authDomain}`, "img-src 'self' blob: data:", "style-src 'self' 'unsafe-inline'", "worker-src 'self' blob:",
  `connect-src 'self'${url ? ` ${new URL(url).origin}` : ''}${firebase ? ' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com' : ''}${counter ? ` https://${counter}.goatcounter.com` : ''}`, "object-src 'none'", "base-uri 'none'", "form-action 'none'"].filter(Boolean).join('; ');

/** Said only while visits are counted, in place of the promise that they are not. */
const COUNTED = {
  ar: ['عدّاد الزوار', 'بنعدّ كل صفحة اتفتحت كام مرة، والناس جاية منين (تيك توك مثلًا)، وكام واحد خلّص الأسئلة أو فتح الموقع الرسمي لفرصة. العدّاد اسمه GoatCounter، ومابيستخدمش كوكيز ومابيحفظش الـIP بتاعك. بيسجّل مع الأعداد نوع المتصفح والجهاز واللغة والبلد. إجاباتك وورقك والـCV مابيوصلوش ليه. ولو متصفحك بيطلب من المواقع ماتتبعكش، مابنعدّكش. وتطبيق أندرويد مفيهوش عدّاد، ومفيش عندنا إعلانات بتتابعك.'],
  en: ['How we count visits', "We count how many times each page is opened, which app or site people came from (TikTok, for example), and how many finish the questions or open an official page. The counter is called GoatCounter. It uses no cookies and doesn't store your IP address. With the totals it keeps the browser, system, language and country. It never gets your answers, documents or CV. If your browser asks sites not to track you, we don't count you. The Android app has no counter, and there are no ads that follow you around."],
};
/** Said only while our small server is on: without it nothing of this happens. A report is then a message the student sends. */
const SERVED = ['لما تسأل التبّاع', 'حد الاستخدام', 'When you ask the conductor', 'Usage limits'];
const REPORT = {
  ar: ['لما تبلّغ عن غلط', 'بيتفتح إيميل من عندك مكتوب فيه اسم الفرصة ولينكها بس. إنت اللي بتبعته، وعنوان إيميلك بيوصلنا معاه.'],
  en: ['When you report a mistake', 'An email opens on your side with only the name of the opportunity and its link. You send it yourself, and we get your email address with it.'],
};
const UNCOUNTED = ['من غير تتبّع', 'No tracking'];

/** Said only while sign-in is on. */
const SIGNED = {
  ar: [['لو حجزت كرسي في القهوة', 'تسجيل الدخول اختياري، ومفيش حاجة تانية في الموقع محتاجاه. لما تفتح صفحة القهوة، المتصفح بيكلّم Firebase من جوجل. لو سجّلت، بيتحفظ هناك اسمك وإيميلك وصورتك من الحساب اللي دخلت بيه، وميعاد حجز الكرسي، والبوستات اللي كتبتها بالاسم اللي اخترته. الكارنيه والورق والـCV مابيتبعتوش.'], ['لما تمسح حساب القهوة', 'زرار "مسح الحساب" في صفحة القهوة بيمسح الحساب والكرسي وكل بوستاتك.']],
  en: [['If you take a seat in the café', "Signing in is optional, and you don't need it for anything else on the site. When you open the café page, your browser connects to Google Firebase. If you sign in, Firebase stores the name, email and picture from the account you used, when you took your seat, and any posts you write under your display name. Your profile, documents and CV are never sent."], ['When you delete your café account', '"Delete my account" on the café page deletes your account, your seat and all your posts.']],
};

/** `path` is this page's address in both languages, `picture` what a message shows, `look` and `run` the page's own styles and code. */
export function shell({ lang, settings, title, about, up, other, body, script, path, picture = 'share', look = ['start'], run = [] }) {
  const t = T[lang];
  const name = settings.name[lang];
  const abs = (path) => settings.url && `${settings.url.replace(/\/$/, '')}/${path}`;
  return `<!doctype html>\n${html`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; ${settings.counter && `connect-src 'self' https://${settings.counter}.goatcounter.com; `}img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${title}</title><meta name="description" content="${about}"><meta name="theme-color" content="#0B6E6D">${settings.google && path?.ar === '' && html`<meta name="google-site-verification" content="${settings.google}">`}
<meta property="og:title" content="${title}"><meta property="og:description" content="${about}"><meta property="og:type" content="website">${abs('') && html`<meta property="og:image" content="${abs(`icons/${picture}-${lang}.png`)}"><meta name="twitter:card" content="summary_large_image">`}
${path && abs('') ? html`<link rel="canonical" href="${abs(path[lang])}"><meta property="og:url" content="${abs(path[lang])}"><link rel="alternate" hreflang="ar" href="${abs(path.ar)}"><link rel="alternate" hreflang="en" href="${abs(path.en)}"><link rel="alternate" hreflang="x-default" href="${abs(path.ar)}">` : other && html`<link rel="alternate" hreflang="${lang === 'ar' ? 'en' : 'ar'}" href="${other}">`}<link rel="icon" href="${up}icons/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}icons/icon-180.png"><link rel="manifest" href="${up}manifest.webmanifest">
<link rel="preload" href="${up}fonts/rakkas-${lang === 'ar' ? 'arabic' : 'latin'}-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up}css/base.css">${look.includes('start') && html`<link rel="stylesheet" href="${up}css/start.css">`}<link rel="stylesheet" href="${up}css/site.css"><link rel="stylesheet" href="${up}css/motion.css">${look.filter((x) => x !== 'start').map((x) => html`<link rel="stylesheet" href="${up}css/${x}.css">`)}</head><body data-app="${up}app/?lang=${lang}">${body}
<footer class="foot"><div class="wrap"><strong class="name">${name}</strong><p>${t.foot}</p><a href="${up}${lang === 'ar' ? '' : 'en/'}ride/" data-guide>${t.guide}</a><a href="${up}${lang === 'ar' ? '' : 'en/'}about/">${t.who}</a><a href="${up}${lang === 'ar' ? '' : 'en/'}privacy/">${t.privacy}</a></div></footer>${script && html`<div class="toast" id="toast" role="status"></div>`}${script && html`<script type="module" src="${up}js/site.js"></script><script type="module" src="${up}js/start.js"></script>`}${run.map((x) => html`<script type="module" src="${up}js/${x}.js"></script>`)}</body></html>`}\n`;
}

// On the Arabic front page the big line is the name itself, so the corner holds only the bus.
export const topBar = (lang, settings, home, other, links, big = '') => html`<div class="wrap top">${big === settings.name[lang] ? html`<a class="name bare" href="${home}" aria-label="${settings.name[lang]}">${busMark()}</a>` : html`<a class="name" href="${home}">${busMark()}${settings.name[lang]}</a>`}<nav>${links}</nav><button class="snowbtn" id="snow" hidden aria-label="${T[lang].snow}" title="${T[lang].snow}">${icon('snow')}</button><a class="swap" href="${other}" lang="${lang === 'ar' ? 'en' : 'ar'}">${T[lang].other}</a></div>`;

const PASSPORTS = ['EG', 'SD', 'PS', 'SY', 'JO', 'MA', 'YE', 'IQ', 'NG', 'IN'];
const openTo = (programmes, code) => programmes.filter((p) => !judge(p, { nationality: code }, {}).rules.some((r) => r.rule.kind === 'country' && r.rule.of !== 'study' && r.state === 'unmet')).length;
/** Whether a ride lets this stage on, as far as the stage alone can say. */
const takes = (p, stand) => !judge(p, { level: FIRST[stand] }, {}).rules.some((r) => r.rule.kind === 'level' && r.state === 'unmet');
const SEAT = html`<svg aria-hidden="true" viewBox="0 0 30 34"><path d="M6 2h13q4 0 4 4l1 13h4v7H9Q5 26 4.5 22L3 6q0-4 3-4ZM9 26v6M24 26v6" /></svg>`;

export function homePage({ lang, settings, programmes: every, rides = [], updated, fresh, today }) {
  const programmes = shown(every);
  const t = T[lang];
  const all = talk(lang, false);
  const up = lang === 'ar' ? '' : '../';
  const app = `${up}app/?lang=${lang}`;
  const stillOpen = (p) => !judge(p, null, {}, today).gone;
  const main = programmes.filter(stillOpen);
  // A line's rides count one by one, so the programme that only describes them does not.
  const open = [...main.filter((p) => !rides.some((r) => r.of === p.id)), ...rides.filter(stillOpen)];
  const week = leavingWithin(open.map((p) => judge(p, null, {}, today)), 7, today).length;
  const draft = draftFrom({ card: null });
  const of = (k, stand) => open.filter((p) => p.kind === k && takes(p, stand)).length;
  const pays = (k) => main.filter((p) => money(p) === k).length;
  const body = html`<header class="hero">${topBar(lang, settings, './', lang === 'ar' ? 'en/' : '../', [...t.nav.map((n, i) => [['lines', 'checkpoint', 'passport', 'wifi', 'app'][i], n]).toSpliced(4, 0, ...(settings.firebase ? [['cafe', t.cafe]] : []))].map(([to, n]) => html`<a href="#${to}">${n}${to === 'wifi' && html`<sup class="soon">${t.soon}</sup>`}</a>`), t.h1)}
  <div class="wrap lead"><div class="say"><h1>${t.h1}</h1><p class="lede">${t.sub}</p><p class="small-note">${t.note}</p><p class="again" id="again" hidden>${t.again} <a class="btn sign" href="${app}#/station">${t.againGo}</a></p></div>
  <div id="booth">${askView({ draft, lang, her: false, programmes: null, today, ui: freshUi() })}</div></div>
  <div class="city">${skyline()}</div><div class="wrap"><div class="rank" id="rank">${rankView({ draft, lang, her: false, programmes: null, today, many: 3 })}</div></div><div class="road"></div></header>
  <main><section id="lines"><div class="wrap"><h2>${t.lines}</h2><p class="lede">${t.linesP}</p><div class="tickets3">${Object.entries(LINES).map(([stand, kinds]) => html`<div class="stub3 ${stand}"><h3 class="s-name">${all.ask.goal.stands[stand][0]} <small>${all.ask.goal.stands[stand][1]}</small></h3><ul class="s-lines">${kinds.map((k) => html`<li><button class="k-${k}" data-goal="${k}" data-stand="${stand}" aria-label="${all.kinds[k]}${lang === 'ar' ? '،' : ','} ${t.ready(of(k, stand))}"><span>${all.kinds[k]}</span><b>${num(of(k, stand), lang)}</b></button></li>`)}</ul></div>`)}</div>${week > 0 && html`<p class="leaving"><strong>${t.leaving(week)}</strong> ${t.leavingP}</p>`}${fresh && html`<div class="daily"><div><strong>${t.daily(fresh.items.length, fresh.sources.length)}</strong><p>${t.dailyP}</p></div><a class="btn black" href="${app}#/arrivals">${t.dailyGo}</a></div>`}</div></section>
  <section class="grey" id="checkpoint"><div class="wrap two"><div><h2>${t.h2}</h2><p class="lede">${t.p2}</p><button class="btn black" id="try" aria-pressed="false" data-on="${t.undo}" data-off="${t.try}">${t.try}</button></div>
  <div id="demo"><div class="gate2"><div class="arm"></div><div class="post"></div></div><div class="sheet2"><div class="pink2"><h3>${t.sheet}</h3><ul>${t.papers.map((p, i) => html`<li><span>${p}</span>${i < 2 ? html`<b>${t.have}</b>` : html`<b class="bad" data-on="${t.have}" data-off="${t.missing}">${t.missing}</b>`}</li>`)}</ul><div class="mark" role="status" data-on="${t.full}" data-off="${t.short}">${t.short}</div></div></div></div></div></section>
  <section class="night" id="passport"><div class="wrap two"><div><h2>${t.pass}</h2><p class="lede">${t.passP}</p><p>${t.passNote(open.length)}</p></div><ul class="signpost">${PASSPORTS.map((k) => html`<li><span>${countryName(k, lang)}</span><b>${num(openTo(open, k), lang)}</b></li>`)}</ul></div></section>
  <section class="wifi" id="wifi"><div class="wrap two"><div><span class="soontag">${t.soon}</span><h2>${t.py}</h2><p class="lede">${t.pyP}</p><p><strong>${t.pyWait}</strong> <a href="${app}#/check/zooniverse">${t.pyNow}</a></p></div><div class="pyart">${wifiBus({ sign: lang === 'ar' ? 'البيت' : 'Home', lang })}<div class="scam"><h3>${t.pyScam}</h3><ul>${t.pyRules.map(([what, mark], i) => html`<li class="${i < 2 ? 'stop' : 'pass'}"><span>${what}</span><b>${mark}</b></li>`)}</ul></div></div></div></section>
  <section class="yellow"><div class="wrap"><h2>${t.h3}</h2><p class="lede">${t.fareP(shortDate(updated, lang))}</p><ul class="seats">${['full', 'need', 'part', 'home', 'none', 'ask'].filter(pays).map((k) => html`<li class="${k}"><b>${t.fares[k][0]}</b><span class="row" aria-hidden="true">${Array.from({ length: pays(k) }, () => SEAT)}</span><span class="n">${num(pays(k), lang)}</span><small>${t.fares[k][1]}</small></li>`)}</ul></div></section>
  <section class="grey sayings"><div class="wrap two"><div class="backbus">${busBack(lang)}<p id="saying" aria-live="polite">${saying(lang, 0)}</p></div><div><h2>${t.back}</h2><div class="ctas"><button class="btn line" id="another">${t.another}</button></div></div></div></section>
  ${settings.firebase && html`<section class="night coffee" id="cafe"><div class="wrap two"><div><h2>${t.cafeH}</h2><p class="lede">${t.cafeP}</p><p>${t.cafeSeat}</p><div class="ctas"><a class="btn" href="${app}#/cafe">${t.cafeGo}</a></div></div>${teaTray()}</div></section>`}
  <section id="app"><div class="wrap two"><div><h2>${t.h4}</h2><p class="lede">${t.p4}</p><div class="ctas">${settings.androidFile && html`<a class="btn" href="${up}${settings.androidFile}" download>${t.android}</a>`}<button class="btn line" id="install" hidden>${t.install}</button><a class="btn line" id="open" href="${app}">${t.open}</a></div>${settings.androidFile && html`<p>${t.androidWhy}</p>`}<p>${t.iphone}</p><p>${t.others}</p></div><div class="phone" aria-hidden="true"><b class="ph-name">${settings.name[lang]}</b><div class="ph-city">${skyline()}<div class="ph-bus">${busFront({ sign: lang === 'ar' ? 'رايح فين' : 'Where to', lang, paint: 0 })}</div></div><div class="ph-road"></div><div class="ph-paper"><span></span><span></span><span></span><b>${t.full}</b></div></div></div></section></main>`;
  return shell({ lang, settings, title: after(lang, settings.tagline[lang]), about: t.about, up, other: lang === 'ar' ? 'en/' : '../', path: { ar: '', en: 'en/' }, body, script: true });
}

export function privacyPage({ lang, settings }) {
  const t = T[lang];
  const up = lang === 'ar' ? '../' : '../../';
  const other = lang === 'ar' ? '../en/privacy/' : '../../privacy/';
  const told = settings.server ? t.policy : t.policy.filter(([h]) => !SERVED.includes(h)).flatMap((x) => (x[0] !== REPORT[lang][0] ? [x] : settings.mail ? [REPORT[lang]] : []));
  const body = html`<header class="hero small">${topBar(lang, settings, '../', other, html`<a href="../">${t.home}</a>`)}<div class="wrap"><h1>${t.privacy}</h1></div></header><main class="wrap text">${[...told.map((x) => (settings.counter && UNCOUNTED.includes(x[0]) ? COUNTED[lang] : x)), ...(settings.firebase ? SIGNED[lang] : [])].map(([h, p]) => html`<h2>${h}</h2><p>${p}</p>`)}</main>`;
  return shell({ lang, settings, title: `${t.privacy} | ${settings.name[lang]}`, about: t.note, up, other, path: { ar: 'privacy/', en: 'en/privacy/' }, body });
}

export function aboutPage({ lang, settings }) {
  const t = T[lang];
  const up = lang === 'ar' ? '../' : '../../';
  const other = lang === 'ar' ? '../en/about/' : '../../about/';
  const { mail } = settings;
  const body = html`<header class="hero small">${topBar(lang, settings, '../', other, html`<a href="../">${t.home}</a>`)}<div class="wrap"><h1>${t.who}</h1></div></header><main class="wrap text">${t.whoText.map(([h, p]) => html`<h2>${h}</h2><p>${p}</p>`)}${mail && html`<h2 id="write">${t.talkTo}</h2><p>${t.talkToP}</p><p class="ctas"><a class="btn" href="${mailTo(mail, lang)}">${t.mailWrong}</a><a class="btn line" href="${mailIdea(mail, lang)}">${t.mailIdea}</a></p><p>${t.mailNote} <bdi class="mail">${mail}</bdi></p>`}</main>`;
  return shell({ lang, settings, title: `${t.who} | ${settings.name[lang]}`, about: t.whoAbout, up, other, path: { ar: 'about/', en: 'en/about/' }, body });
}

/** Shown at any address, however deep, so its links start from the top of the site: the root, or /station/ under a longer address. */
export function lostPage({ settings }) {
  const top = settings.url ? `${new URL(settings.url).pathname.replace(/\/$/, '')}/` : '/';
  const body = html`<header class="hero small"><div class="wrap top"><a class="name" href="${top}">${settings.name.ar}</a></div><div class="wrap"><h1>${T.ar.lost}</h1></div></header><main class="wrap text"><p>${T.ar.lostP}</p><p lang="en" dir="ltr">${T.en.lostP}</p><p><a class="btn" href="${top}">${T.ar.home}</a></p></main>`;
  return shell({ lang: 'ar', settings, title: settings.name.ar, about: T.ar.lostP, up: top, other: `${top}en/`, body });
}
