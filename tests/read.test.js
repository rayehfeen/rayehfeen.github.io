// What the robot understands from the full words of an ad. Every sentence here was in a real ad on 30 December 2026.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { factsOf, officialLink, plainPage, pageOf, articleOf, remember, withFacts, RULES } from '../tools/fresh/read.mjs';

const TODAY = '2026-12-30';
const read = (text, over = {}) => factsOf(text, { title: 'Software Intern', country: 'US', today: TODAY, ...over });

describe('an ad that is closed to anyone without local papers says so', () => {
  const CASES = {
    citizen: [
      'To conform to U.S. Government export regulations, applicant must be a (i) U.S. citizen or national, (ii) U.S. lawful, permanent resident (aka green card holder), (iii) Refugee under 8 U.S.C. § 1157.',
      'U.S. Citizenship is required for this position.',
      'Active US security clearance, or eligibility and willingness to obtain one, is required',
      'Active or eligible for DV UK security clearance',
    ],
    permit: [
      'Work authorization for employment in the United States is required (CPT/OPT is accepted) - visa sponsorship is unavailable',
      'Please note we are unable to provide relocation or visa sponsorship for this position.',
      'For this role, applicants must be currently legally authorized to work in the United States on a full-time basis.',
      'Sponsorship for US employment authorization is not available now or in the future for this position.',
      'This position is not eligible for immigration sponsorship.',
      'Visa sponsorship is not offered for this role.',
      'Applicants must have the legal right to work in Poland.',
      'Unfortunately, we are unable to provide visa sponsorship or support visa applications for this role.',
      'Must have work authorization for France.',
      'Applicants must already have the right to work in the UK for the full duration of the programme, without requiring visa sponsorship.',
      'We are unable to sponsor work visas for our Early Careers opportunities.',
      'Right to Work: Applicants must be authorised to work in the U.K.',
      'Must be authorized to work in the Canada without future sponsorship needed',
      'We will not sponsor individuals for employment visas now or in the future for this job posting.',
    ],
    local: [
      'This role is available to students enrolled in a higher education organization in Ireland and have full work authorization.',
      'This opportunity is for full-time Doctorate students enrolled at a nationally-accredited university in the United States graduating between December 2027 - June 2028',
      'Currently enrolled in an ABA-accredited institution as a 1st or 2nd year law student',
    ],
  };
  for (const [need, list] of Object.entries(CASES)) for (const s of list) test(`${need}: ${s.slice(0, 70)}`, () => { const f = read(`About us\n${s}\nThanks.`); assert.equal(f.need, need); assert.ok(f.says && s.includes(f.says.replace(/…$/, '')), f.says); });
});

test('a degree from a university in one country is for students of that country', () => {
  const f = read('Expected to graduate in 2027 with a degree in Computer Science, Software Engineering, or a related technical field from a university in Spain', { country: 'ES' });
  assert.equal(f.need, 'local');
});
test('the country in the sentence wins over the one on the listing', () => {
  const s = 'This role is available to students enrolled in a higher education organization in Ireland and have full work authorization.';
  assert.equal(read(s, { country: 'US' }).at, 'IE');
  assert.equal(read(s, { country: 'IE' }).at, undefined, 'nothing to add when they agree');
});

test('whose citizens, when the ad names them', () => {
  assert.equal(read('Applicants must be U.S. citizens and generally fall within the age range of 32 – 45 years old.', { country: 'JP' }).at, 'US');
  assert.equal(read('Active or eligible for DV UK security clearance', { country: 'GB' }).at, undefined);
});

describe('and nothing else is taken for a closed door', () => {
  for (const s of [
    'We accept students eligible for CPT/OPT and we sponsor work visas for full-time positions.',
    'Company sponsorship may be available for eligible candidates applying for certain roles.',
    'All qualified applicants will be considered without regard to race, color, religion, sex, national origin, sexual orientation, age, citizenship, marital status, disability or veteran status.',
    'Active US Security clearance, or eligibility and willingness to obtain a US Security clearance, is beneficial but not required.',
    'Prepare and organize documents required for visa applications and International Mobility processes.',
    'Assist in the preparation and follow-up of visa applications.',
    'You need an accommodation for the application? Please reach out.',
    'If available, please submit your valid residence permit as well as your work permit including the additional sheet.',
    'However, international applicants should arrange their own travel expenses and visas, as the organizers have not confirmed accommodation support.',
    'The scholarship page does not promise full airfare or separate payments for visa charges, English tests or a rental deposit.',
    'International students (who are not US citizens or permanent residents) entering their first year',
    'Both US and non-US citizens are eligible to apply.',
    'It supports talented students from around the world who want to study at top universities in Belgium.',
    'The programme provides an outstanding opportunity for international students to register themselves in one of the world’s best universities in Hungary.',
    'Supportive leave of absence program including time off for military service and medical events',
  ]) test(s.slice(0, 70), () => assert.equal(read(s).need, undefined));
  test('a company that brings people over is good news', () => assert.equal(read('We accept students eligible for CPT/OPT and we sponsor work visas for full-time positions.').visa, true));
});

describe('who they want', () => {
  const who = (s) => { const { levels, grad } = read(s); return [levels, grad]; };
  test('the degree, only when the ad names it', () => {
    assert.deepEqual(who('Currently pursuing a PhD in Computer Science, Machine Learning, Robotics, or a related technical field'), [['phd'], undefined]);
    assert.deepEqual(who("Currently enrolled in a graduate program (Master's or PhD) in Computer Science or a related technical field"), [['master', 'phd'], undefined]);
    assert.deepEqual(who("Currently pursuing a Bachelor’s or Master’s degree in Computer Science"), [['bachelor', 'master'], undefined]);
    assert.deepEqual(who('Currently pursuing a B.S. or higher in Computer Science'), [['bachelor', 'master', 'phd'], undefined]);
    assert.deepEqual(who('Curious people who learn quickly.'), [undefined, undefined]);
  });
  test('the graduation years, only when they are written', () => {
    const grad = (s) => read(s).grad;
    assert.deepEqual(grad('Currently pursuing a PhD, with an anticipated graduation date between December 2027 and August 2028'), [2027, 2028]);
    assert.deepEqual(grad('Must be planning on graduating in 2028.'), [2028, 2028]);
    assert.deepEqual(grad('Must be graduating in December 2026 or Spring 2027'), [2026, 2027]);
    assert.deepEqual(grad('B.S. or higher in a related technical field, graduating December 2027 or later'), [2027, null]);
    assert.deepEqual(grad('You will graduate by Spring 2027 with a degree in a quantitative discipline'), [null, 2027]);
    assert.deepEqual(grad('Graduation date in Spring 2028 or Summer 2028, Spring 2029 or Summer 2029.'), [2028, 2029]);
    assert.equal(grad('You graduate into a leadership position in 2027.'), undefined, 'a promotion is not a graduation');
    assert.equal(grad('Be a student pursuing an undergraduate or graduate degree from an accredited college and will be enrolled full-time in Fall 2027.'), undefined, 'the year classes start is not a graduation');
    assert.deepEqual(grad('To be eligible for this role, you need to graduate in December 2026 and be able to start full time by January/February 2027.'), [2026, 2026]);
    assert.deepEqual(grad('Must be graduating in 2027 or before.'), [null, 2027]);
    assert.deepEqual(grad('Currently pursuing a J.D., with an expected graduation date after Summer 2027'), [2027, null]);
    assert.deepEqual(grad('This role is intended for current high school students graduating in 2027 or later.'), [2027, null]);
  });
  test('school pupils have their own places', () => {
    assert.deepEqual(read('This role is intended for current high school students graduating in 2027 or later.').levels, ['school']);
    assert.equal(read('A high school diploma is required.').levels, undefined);
  });
  test('their own sentence comes along', () => assert.equal(read('Hello.\nWho we want\nCurrently pursuing a law degree.\nBye.').says, 'Currently pursuing a law degree.'));
  test('a closed door is said before anything else', () => assert.match(read('Currently pursuing a law degree.\nVisa sponsorship is not offered for this role.').says, /^Visa/));
  test('someone who finished is not a student, when the ad wants students', () => {
    assert.equal(read('Currently enrolled in a full-time Bachelor’s degree program in a related field').student, true);
    assert.equal(read('Currently pursuing or recently completed a degree in Business Management').student, undefined);
  });
  test('the last years only', () => {
    const last = (s) => read(s).last;
    assert.equal(last('Applicants must be a student in the final year of the first university degree (bachelor or equivalent), Master’s or Ph.D. Programme or equivalent.'), 1);
    assert.equal(last('Applicants must meet one of the following requirements: (a) be enrolled in, or have completed, a graduate school programme; (b) be enrolled in, or have completed, the final academic year of a first university degree programme (minimum bachelor’s degree or equivalent).'), 1);
    assert.equal(last('Be enrolled in the final academic year of a first university degree program (minimum Bachelor\'s level or equivalent), c.'), 1);
    assert.equal(last('3rd or final year student majoring in Computer Science, Data Science, AI, Data, Engineering, or related fields.'), 2);
    assert.equal(last('You are in your penultimate year of study.'), 2);
    assert.equal(last('Currently pursuing a Bachelor’s degree in Marketing.'), undefined);
    assert.equal(last('This should be your final internship before graduating.'), undefined);
  });
});

describe('money', () => {
  const pay = (s) => read(s).pay;
  test('unpaid is said, because it decides', () => { for (const s of ['Interns are not financially remunerated by the United Nations.', 'The internship is UNPAID and full-time.', 'Type: Unpaid, supervised internship']) assert.equal(pay(s), false, s); });
  test('paid only when they write it', () => { for (const s of ['The expected hourly rate for this full-time position is listed below.', 'The estimated salary range for this position is estimated to be $10,500/month.', 'Full-time paid internship', 'For Portugal based hires: the monthly salary is €2,450.', 'Engineering Intern/Junior/Senior: $30.00/hour', 'The monthly rate for this internship is $12,500 + a housing stipend.', 'Pay Range:']) assert.equal(pay(s), true, s); });
  test('money about something else is not pay', () => { for (const s of ['We are a globally leading mobility service provider with a revenue of €4.3 billion and around 9,000 employees worldwide.', '1 day of paid leave per month', 'Fertility HRA (up to $10,000 per year)', 'Weekly coffee stipend', 'The internship is intended for students whose academic program requires or allows an internship for academic credit.', 'Enjoy fresh homemade lunches in the office (€3.00/day)']) assert.equal(pay(s), undefined, s); });
});

describe('the UN takes every nationality', () => test('so its words about visas are not a closed door', () => {
  const s = 'Interns who are not citizens or permanent residents of Switzerland, may be required to obtain the appropriate visa and work/employment authorization.\nInterns are not financially remunerated by the United Nations.';
  const f = read(s, { country: 'CH', world: true });
  assert.equal(f.need, undefined); assert.equal(f.pay, false);
}));

describe('the last day', () => {
  const closes = (s, over) => read(s, over).closes;
  test('is taken from a sentence about applying', () => {
    assert.equal(closes('Application Deadline: January 8, 2027. Applications are now open.'), '2027-01-08');
    assert.equal(closes('The closing date for applications is 15 February 2027.'), '2027-02-15');
    assert.equal(closes('Please apply by 31st January 2027 at 23:59.'), '2027-01-31');
    assert.equal(closes('Deadline: 2027-03-01'), '2027-03-01');
  });
  test('is left out when the sentence is about something else, or when the year is missing', () => {
    assert.equal(closes('The programme runs from 1 June 2027 to 31 August 2027.'), undefined);
    assert.equal(closes('Interviews will be held on 5 March 2027.'), undefined);
    assert.equal(closes('Apply by January 31.'), undefined);
  });
  test('with several, the next one that has not passed', () => assert.equal(closes('Deadline for round one: 1 December 2026. Deadline for round two: 1 March 2027.'), '2027-03-01'));
  test('all of them passed: the ad is over', () => assert.equal(closes('Application deadline: 1 December 2026.'), '2026-12-01'));
});

describe('the language the ad is written in', () => {
  const lang = (s) => read(s).lang;
  test('is noticed when it is not English', () => {
    assert.equal(lang('Wir suchen dich für ein Praktikum in unserem Team. Du bist an der Hochschule eingeschrieben und hast Spaß an der Arbeit mit Daten und du sprichst die Sprache der Kunden.'), 'de');
    assert.equal(lang("Nous recherchons un stagiaire pour notre équipe à Paris. Vous êtes étudiant dans une école de commerce et vous avez envie de participer à la croissance de l'entreprise."), 'fr');
    assert.equal(lang('We are looking for an intern to join the team in Berlin and work with the data platform.'), undefined);
  });
  test('and an English ad that needs German says so', () => assert.equal(read('We are looking for an intern to join the team and work with the data. Fluent German and English skills are required.').lang, 'de'));
});

test('one of two languages, or a plus, is not a must', () => {
  for (const s of ['You have a good knowledge of English or French.', 'It is required that you have an excellent command of English or French.', 'Fluency in French would be an asset.', 'For this internship fluency in English or French is required, knowledge of the other is an asset.']) assert.equal(read(`We are looking for an intern to join the team and work with the data.\n${s}`).lang, undefined, s);
  assert.equal(read('We are looking for an intern to join the team and work with the data.\nFluency in spoken and written English and Spanish is required for this internship.').lang, 'es');
});
test('help with moving is a promise only when it is one', () => {
  assert.equal(read('Figma also offers interns a housing stipend and travel reimbursement.').housing, true);
  assert.equal(read('This position may be eligible for relocation assistance.').housing, undefined);
  assert.equal(read('We will provide a reasonable accommodation, included for those living with a disability.').housing, undefined);
});
test('papers that may be asked for later do not close the door', () => assert.equal(read('The option to participate in a 2028 internship is subject to onboarding requirements, including any required work authorization.').need, undefined));

describe('a blog post leads to the official page', () => {
  const page = (links) => `<article>${links.map(([h, t]) => `<p><a rel="nofollow" href="${h}">${t}</a></p>`).join('')}</article>`;
  const from = 'https://blog.example/post/';
  test('by the words on the link', () => assert.equal(officialLink(page([['https://blog.example/other', 'More scholarships'], ['https://facebook.com/share', 'Apply now'], ['https://gradsch.hku.hk/summer', 'Official Link']]), from), 'https://gradsch.hku.hk/summer'));
  test('by the words right before it', () => {
    assert.equal(officialLink('<p>Website:</p><p style="padding:0">Official Scholarship Website: <a href="https://www.iwu.example/scholarships.html">https://www.iwu.example/scholarships.html</a></p><p>See <a href="https://other.example/">Other</a></p>', from), 'https://www.iwu.example/scholarships.html');
    assert.equal(officialLink('<p><a href="https://ads.example/x">Learn to code</a></p><p><em>For more information, visit <a href="https://www.eui.example/fellowship">EUI Fellowship</a>.</em></p>', from), 'https://www.eui.example/fellowship');
    assert.equal(officialLink('<p>The university was founded in 1920 by <a href="https://wiki.example/x">a king</a>.</p>', from), null);
  });
  test('a button beside the article counts, a page of its own words does not lose to it', () => {
    const html = '<div class="entry-content"><p>Text</p></div><div class="related"></div><a class="elementor-button" href="https://uni.example/apply"><span class="elementor-button-text">Apply Now</span></a>';
    assert.equal(officialLink(html, from), 'https://uni.example/apply');
  });
  test('never to another blog, a shop or an unsafe page', () => {
    assert.equal(officialLink(page([['https://t.me/x', 'Apply here'], ['http://uni.example/apply', 'Apply here'], ['https://www.opportunitiesforafricans.com/x', 'Official website']]), from), null);
    assert.equal(officialLink(page([]), from), null);
  });
  test('a page becomes plain lines', () => assert.equal(plainPage('<p>A&amp;B</p><script>x()</script><ul><li>one</li><li>two</li></ul>'), 'A&B\none\ntwo'));
});

describe('what is kept from day to day', () => {
  const ad = (over) => ({ id: 'a', kind: 'internship', title: 'Intern', url: 'https://boards.greenhouse.io/acme/jobs/77', src: 'greenhouse-acme', country: 'US', seen: TODAY, ...over });
  test('where the full words of each ad are', () => {
    assert.equal(pageOf(ad()), 'https://boards-api.greenhouse.io/v1/boards/acme/jobs/77');
    assert.equal(pageOf(ad({ url: 'https://stripe.com/jobs/search?gh_jid=123', src: 'greenhouse-stripe' })), 'https://boards-api.greenhouse.io/v1/boards/stripe/jobs/123');
    assert.equal(pageOf(ad({ url: 'https://jobs.smartrecruiters.com/BoschGroup/744', src: 'smartrecruiters-boschgroup' })), 'https://api.smartrecruiters.com/v1/companies/BoschGroup/postings/744');
    assert.equal(pageOf(ad({ url: 'https://careers.un.org/jobSearchDescription/290862?language=en', src: 'un' })), 'https://careers.un.org/api/public/opening/joV2/290862/en');
    assert.equal(pageOf(ad({ url: 'https://blog.example/post/', src: 'ofa', news: true })), 'https://blog.example/post/');
    assert.equal(pageOf(ad({ url: 'https://jobs.ashbyhq.com/ramp/1', src: 'ashby-ramp' })), null, 'its list already has the words');
  });
  test('an ad read this week is not opened again, and its facts stay', () => {
    const before = { rules: RULES, items: [ad({ read: '2026-12-27', need: 'permit', says: 'No visas.', closes: '2027-02-01' }), ad({ id: 'b', read: '2026-12-01', pay: true })] };
    const kept = remember([ad(), ad({ id: 'b' }), ad({ id: 'c' })], before, TODAY);
    assert.deepEqual([kept[0].need, kept[0].says, kept[0].read, kept[0].closes], ['permit', 'No visas.', '2026-12-27', '2027-02-01']);
    assert.equal(kept[1].read, undefined, 'too long ago: read it again');
    assert.equal(kept[2].read, undefined);
  });
  test('new rules read everything again', () => assert.equal(remember([ad()], { rules: RULES - 1, items: [ad({ read: TODAY, need: 'permit' })] }, TODAY)[0].need, undefined));
  test('the day a site gives in its list wins over the one in the text', () => assert.equal(withFacts(ad({ closes: '2027-01-20' }), 'Application deadline: 1 March 2027.', TODAY).closes, '2027-01-20'));
  test('a blog post keeps its own address and gains the official one', () => {
    const x = withFacts(ad({ news: true, src: 'ofa', url: 'https://blog.example/post/', country: null }), '<p>Application Deadline: January 8, 2027.</p><a href="https://uni.example/apply">Apply Now</a>', TODAY);
    assert.deepEqual([x.url, x.official, x.closes, x.read], ['https://blog.example/post/', 'https://uni.example/apply', '2027-01-08', TODAY]);
  });
  test('the long text itself is never kept', () => assert.equal(withFacts(ad({ words: 'x'.repeat(900) }), 'Hello there, this is the ad.', TODAY).words, undefined));
});

test('a site that keeps its article under a name of its own is still read, and only the article', () => {
  const page = '<h1>Camp</h1><div class="px-1 py-2" id="opportunity-text"><p>The application deadline is 11 January 2027.</p><p>The camp brings young people from the whole continent together for two weeks of training, with travel, food and a place to stay paid for everyone who is chosen, and a small grant for what they do at home afterwards.</p></div><div class="at-below-post x"></div><p>Another camp closes 1 May 2027.</p>';
  assert.match(articleOf(page), /11 January 2027/);
  assert.doesNotMatch(articleOf(page), /1 May 2027/);
});

describe('money asked for the application itself', () => {
  const fee = (text, blog = true) => factsOf(text, { today: '2026-12-25', blog }).fee;
  test('is read with its amount', () => {
    assert.equal(fee('The HK$300 application fee is non-refundable.'), 'HK$300');
    assert.equal(fee('An application fee of $18 is charged by the organisers.'), '$18');
    assert.equal(fee('Pay the non-refundable application fee of 5,000 JPY.'), '5,000 JPY');
    assert.equal(fee('A USD 50 application fee is required.\nPay the application fee and follow the instructions.'), 'USD 50');
    assert.equal(fee('However, the application fee generally applies.\nApplicants from outside the EU generally need to pay a €100 application fee, unless exempt.'), '€100');
  });
  test('is said without an amount when the post gives none', () => {
    assert.equal(fee('Register on the system and pay the application fee.'), true);
    assert.equal(fee('The required e-book purchase is non-refundable.'), true);
    assert.equal(fee('Documents: passport, photo.\nProof of application fee.'), true);
  });
  test('is not made up', () => {
    for (const t of ['There is no application fee.', 'Is there an application fee?', 'The official page does not list an application fee.', 'Waived registration fees.', 'The application fee is waived for applicants from Africa.', 'Visa application fees up to USD 100 are covered.', 'It covers tuition fees of $20,000.']) assert.equal(fee(t), undefined, t);
    assert.equal(fee('We never ask for an application fee of $50.', false), undefined, 'a company warning about cheats is not a fee');
  });
});

test('a link that pays the blog for each click is not the official page', () => {
  const page = '<p>Apply here: <a href="https://camp.org/store/aff/26/">official website</a></p><p><a href="https://camp.org/japan-2027/">Apply now</a></p>';
  assert.equal(officialLink(page, 'https://blog.org/x'), 'https://camp.org/japan-2027/');
  assert.equal(officialLink('<a href="https://camp.org/?ref=blog">Official website</a>', 'https://blog.org/x'), null);
});

test('the ages it is open to, when the post gives both ends', () => {
  const ages = (text) => factsOf(text, { today: '2026-12-25', blog: true }).ages;
  assert.deepEqual(ages('Applicants must be aged 17–40 years old.'), [17, 40]);
  assert.deepEqual(ages('Be 15–17 years old at the start of the exchange.'), [15, 17]);
  assert.deepEqual(ages('Applicants must be between 16 and 45 years old.'), [16, 45]);
  assert.deepEqual(ages('Eligible Age 18-35 years'), [18, 35]);
  assert.deepEqual(ages('17 – 35 Years old for scholarship applicants.'), [17, 35]);
  for (const t of ['Priority is given to applicants within the age range of focus: 32-45 years of age.', 'All fellows work on issues relevant to children aged 10-14.', 'You need one combined PDF under 10 MB.', 'The programme runs 15–17 July.', 'Master’s applicants must be under 35 years old.', 'Experience of working with people aged 18-25 is a plus.']) assert.equal(ages(t), undefined, t);
});
