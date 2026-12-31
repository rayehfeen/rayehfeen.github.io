// The robot that reads other sites' lists. It must never guess, never repeat itself, and never lose yesterday's list.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { kindOf, fieldsOf, countryOf, onlyFor, readers, tidy, merge, oneEach } from '../tools/fresh/sort.mjs';

describe('what kind of place it is', () => {
  const cases = {
    internship: ['Software Engineer Intern (Summer 2027)', 'Marketing Internship', 'Working Student - HR', 'Werkstudent (m/w/d) IT', 'Technical Studentship - Mechanical Engineering 2027-2', 'Product Manager Intern', 'Stage - Assistant Chef de Projet H/F', 'Finance Trainee', 'Interns on Environmental Affairs'],
    research: ['PhD Research Intern, Robotics', 'Undergraduate Research Internship'],
    phd: ['LSE PhD Studentships for International Students', 'Doctoral Student Programme 2027-2', 'PhD Position in Ecology', 'Bocconi University PhD Fellowships for International Students'],
    masters: ["Think Big Scholarships 2027 for Master's at University of Bristol", 'MSc Scholarships in Denmark', 'EPFL Excellence Fellowships for Bachelor’s and Master’s Students'],
    // The level is not in the title, so we do not name one.
    scholarship: ['Think Big Scholarships 2027 at University of Bristol', 'Stanford University AI Governance Policy Fellowship 2027 in USA'],
    volunteer: ['Volunteer English Teacher', 'République Centrafricaine : Volontaire Sécurité Pays'],
  };
  for (const [kind, titles] of Object.entries(cases)) for (const t of titles) test(`${kind}: ${t}`, () => assert.equal(kindOf(t), kind));
  for (const t of ['Internal Auditor', 'International Sales Manager', 'Internship Program Manager', 'Senior Recruiter, Interns', 'Volunteer Coordinator', 'Research Scientist (PhD)', 'Stage Manager', 'Student Success Lead', 'Human Resources Officer- For Internal and External Candidates', 'Mechanical Engineer - High Field Magnet (TE-MSC-SMT-2026-278-GRAE)', 'ASEAN Undergraduate Scholarships at National University of Singapore']) test(`not a student place: ${t}`, () => assert.equal(kindOf(t), null));
});

describe('what the scholarship sites write about, beyond scholarships', () => {
  const cases = {
    bachelor: ['Birmingham High Fliers Undergraduate Scholarship 2027 in UK', 'ASEAN Undergraduate Scholarships at National University of Singapore', 'Scholarships for Bachelor’s Students in Qatar 2027'],
    exchange: ['GIGA International Summer School 2027 in Germany | Fully Funded', 'AYFN Japan Spring Culture Camp 2027 (Fully Funded)', 'Young Economic Forum 2027 in Dubai (Fully Funded)', 'Global Youth Summit 2027 in Bali', 'Youth Exchange Program in the USA 2027'],
    contest: ['The Queen’s Commonwealth Essay Competition 2027', 'Goi Peace Essay Contest 2027 for Young People', 'Global Youth Science Olympiad 2027', 'Student Hackathon 2027 in Spain'],
    course: ['St Andrews Blue Carbon Summer Course 2027 in Scotland (Fully Funded)'],
    research: ['FuSEP Summer Research Program 2027 in China (Fully Funded)'],
    masters: ['Scholarships for Bachelor’s and Master’s Students in Italy'],
    scholarship: ['NL MPP Scholarship 2027 in Netherlands | Fully Funded'],
  };
  for (const [kind, titles] of Object.entries(cases)) for (const t of titles) test(`${kind}: ${t}`, () => assert.equal(kindOf(t, true), kind));
  test('a hiring board that says such words means a job', () => { for (const t of ['Undergraduate Scholarship Marketing', 'Hackathon Producer', 'Summer Camp Chef']) assert.equal(kindOf(t), null, t); });
  test('they reach the list, and lists of twenty still do not', () => {
    const item = (t, i) => `<item><title>${t}</title><link>https://x.org/${i}</link><pubDate>Wed, 23 Dec 2026 10:04:40 +0000</pubDate></item>`;
    const raw = readers.news(`<rss>${['Goi Peace Essay Contest 2027', 'St Andrews Summer Course 2027 in Scotland', 'Top 20 Fully Funded Undergraduate Scholarships', 'Free Online Courses with Certificates', 'K-12 Formative Education Grant Competition 2027 (up to $40,000 in grants)', 'Full Tuition MBA Scholarships and Fellowships'].map(item).join('')}</rss>`, { id: 's', name: 'Src' });
    assert.deepEqual(tidy(raw, '2026-12-25').map((x) => x.kind).sort(), ['contest', 'course']);
  });
});

describe('the same thing told by several sites', () => {
  const ad = (title, i, over = {}) => ({ title, org: `o${i}`, url: `https://s${i}.org/`, posted: '2026-12-20', src: `s${i}`, news: true, ...over });
  const left = (...titles) => tidy(titles.map((t, i) => ad(t, i)), '2026-12-25').length;
  test('one line is enough', () => {
    assert.equal(left('GLF Landscape Leadership Camp 2027 in Africa, Kenya | Apply Now', 'Global Landscapes Forum (GLF) Landscape Leadership Camp in Africa 2027', 'The Global Landscapes Forum (GLF) Landscape Leadership Camp 2027 for emerging Environmental Leaders (Fully-funded)'), 1);
    assert.equal(left('MATS Summer Research Fellowship 2027 in the USA and UK | Fully Funded', 'MATS Summer 2027 Fellowship – Fully Funded AI Research'), 1);
  });
  test('two universities with the same kind of programme are two', () => {
    assert.equal(left('HKU Summer Research Programme 2027 in Hong Kong | Fully Funded', 'CUHK Summer Research Programme 2027 in Hong Kong | Fully Funded'), 2);
    assert.equal(left('Aalto University Excellence Scholarship 2027 in Finland', 'Aalto University Master’s Scholarships 2027 in Finland – Study in Europe'), 2);
  });
  test('two titles that lead to one official page are one, and the one that knows its last day stays', () => {
    const a = { id: 'a', kind: 'internship', news: true, title: 'OECD Internship 2027 in Paris', official: 'https://www.oecd.org/careers/internship.html?utm_source=x' };
    const b = { id: 'b', kind: 'internship', news: true, title: 'Organisation for Economic Co-operation Internships', official: 'https://www.oecd.org/careers/internship.html', closes: '2027-01-31' };
    assert.deepEqual(oneEach([a, b]).map((x) => x.id), ['b']);
    assert.equal(oneEach([a, { ...b, kind: 'scholarship' }]).length, 2);
    assert.equal(oneEach([{ ...a, official: 'https://www.csc.edu.cn/' }, { ...b, official: 'https://www.csc.edu.cn' }]).length, 2, 'a front page is shared by many scholarships');
    assert.equal(oneEach([{ ...a, news: undefined, official: undefined }, { ...b, news: undefined, official: undefined }]).length, 2);
  });
});

test('the field comes from words in the title only', () => {
  assert.deepEqual(fieldsOf('Software Engineer Intern'), ['computing']);
  assert.deepEqual(fieldsOf('Mechanical Engineering Intern'), ['engineering']);
  assert.ok(fieldsOf('Pharmaceutical Sciences PhD').includes('health'));
  assert.ok(fieldsOf('Interns on Environmental Affairs').includes('science'));
  assert.deepEqual(fieldsOf('Intern'), []);
  assert.deepEqual(fieldsOf('Fellowships for Mental Health Journalism'), ['humanities'], 'writing about health is not health');
  assert.deepEqual(fieldsOf('Investigative Reporting Internship'), ['humanities']);
  assert.deepEqual(fieldsOf('Financial Reporting Intern'), ['business']);
});

test('the country is read, never guessed', () => {
  for (const [text, code] of [['Mountain View, California, United States', 'US'], ['London, UK', 'GB'], ['Austin, TX', 'US'], ['Cairo, Egypt', 'EG'], ['Zürich, Switzerland', 'CH'], ['Dubai, United Arab Emirates', 'AE'], ['PRISTINA', null], ['Remote', null], ['Munich', 'DE'], ['Tbilisi, Georgia', 'GE'], ['Atlanta, Georgia', 'US'], ['', null]]) assert.equal(countryOf(text), code, text);
  assert.equal(countryOf('NSTC International Internship 2027 in Taiwan | Paid Internship'), 'TW');
  assert.equal(countryOf('University of St Andrews Global Fellowship in the UK'), 'GB');
});

test('a call for one nationality says so', () => {
  assert.deepEqual(onlyFor('The Olam Agri Graduate Trainee Programme 2027 for young Nigerian graduates.'), ['NG']);
  assert.deepEqual(onlyFor('The Petroleum Authority of Uganda (PAU) Internship Programme 2027 for Ugandan University Students.'), ['UG']);
  assert.ok(onlyFor('Elevate Africa Fellowship 2027 for African Students').includes('EG'));
  assert.ok(!onlyFor('Ruth First Scholarship for Southern Africans at Durham University').includes('EG'));
  assert.equal(onlyFor('Think Big Scholarships 2027 for International Students'), undefined);
  assert.equal(onlyFor('Egyptian Museum Internship'), undefined);
  const asean = onlyFor('ASEAN Undergraduate Scholarships at National University of Singapore');
  assert.ok(asean.includes('VN') && !asean.includes('EG'), 'ASEAN is ten or so countries, and Egypt is not one');
});

describe('each list is read as it is written', () => {
  const src = { id: 's', name: 'Src', org: 'Acme' };
  test('Greenhouse', () => assert.deepEqual(readers.greenhouse({ jobs: [{ id: 5, title: 'Data Intern ', absolute_url: 'https://boards.greenhouse.io/acme/jobs/5', location: { name: 'Berlin, Germany' }, first_published: '2026-12-15T11:14:49-05:00', company_name: 'Acme Inc' }] }, src), [{ title: 'Data Intern', org: 'Acme Inc', place: 'Berlin, Germany', country: null, url: 'https://boards.greenhouse.io/acme/jobs/5', posted: '2026-12-15' }]));
  test('SmartRecruiters', () => {
    const [x] = readers.smartrecruiters({ content: [{ id: '74', name: 'Intern', company: { identifier: 'BoschGroup', name: 'Bosch Group' }, location: { city: 'Wuxi', country: 'cn', fullLocation: 'Wuxi, China' }, releasedDate: '2026-12-25T04:47:20.765Z' }] }, src);
    assert.deepEqual([x.org, x.country, x.url, x.posted], ['Bosch Group', 'CN', 'https://jobs.smartrecruiters.com/BoschGroup/74', '2026-12-25']);
  });
  test('Lever and Ashby', () => {
    assert.deepEqual(readers.lever([{ id: 'a', text: 'Intern', hostedUrl: 'https://jobs.lever.co/acme/a', categories: { location: 'Paris' }, country: 'FR', createdAt: Date.UTC(2026, 11, 1), workplaceType: 'remote' }], src)[0], { title: 'Intern', org: 'Acme', place: 'Paris', country: 'FR', remote: true, url: 'https://jobs.lever.co/acme/a', posted: '2026-12-01' });
    assert.equal(readers.ashby({ jobs: [{ title: 'Intern', location: 'NYC', isRemote: false, isListed: true, address: { postalAddress: { addressCountry: 'United States' } }, publishedAt: '2026-11-05T02:20:02Z', jobUrl: 'https://jobs.ashbyhq.com/acme/1' }, { title: 'Hidden', isListed: false }] }, src).length, 1);
  });
  test('the UN: interns by their level, with the town and the last day', () => {
    const xml = `<rss><channel><item><title>Political Affairs &amp; Peace</title><link>https://careers.un.org/jobSearchDescription/1?language=en</link><description>Level : I-1 &lt;br&gt; Job Family : Environmental Affairs &lt;br&gt; Department/Office : UN Environment Programme &lt;br&gt; Duty Station : NEW YORK &lt;br&gt; Deadline : 12/31/2026 &lt;br&gt;</description></item><item><title>Driver</title><link>https://careers.un.org/2</link><description>Level : G-2 &lt;br&gt;</description></item></channel></rss>`;
    const out = readers.un(xml, src);
    assert.equal(out.length, 1);
    assert.equal(out[0].about, 'Environmental Affairs');
    assert.deepEqual([out[0].title, out[0].org, out[0].place, out[0].kind], ['Political Affairs & Peace', 'UN Environment Programme', 'New York', 'internship']);
  });
  test('news feeds: real calls only, not lists, sales or tips', () => {
    const item = (t) => `<item><title><![CDATA[${t}]]></title><link>https://x.org/a</link><pubDate>Wed, 23 Dec 2026 10:04:40 +0000</pubDate><category>Scholarships</category></item>`;
    const out = readers.news(`<rss>${['Bocconi PhD Fellowships 2027', 'Top 10 Scholarships in Denmark', '21 Marketing Job Opportunities', 'New Scholarships in the UK and France', '3 Ways to Win a Scholarship', 'End of Year Sale 50% Off Scholarship Course', 'Meet the Judges', 'Isabella Wilson on Finding Her Story Through a Fellowship', 'Physical AI Fellowship 2027 for Startups', 'Elevate Africa Fellowship (Cohort III) for mid-career professionals'].map(item).join('')}</rss>`, src);
    assert.deepEqual(out.map((x) => [x.title, x.posted]), [['Bocconi PhD Fellowships 2027', '2026-12-23']]);
  });
});

describe('the list people see', () => {
  const raw = (over = {}) => ({ title: 'Software Intern', org: 'Acme', place: 'Berlin, Germany', country: null, url: 'https://x.org/1', posted: '2026-12-20', src: 's', ...over });
  test('only safe links, only student places, no doubles', () => {
    const out = tidy([raw(), raw({ url: 'https://x.org/1?utm=2', title: 'software  intern' }), raw({ url: 'javascript:alert(1)' }), raw({ url: 'http://x.org/3' }), raw({ title: 'Head of Sales', url: 'https://x.org/4' })], '2026-12-25');
    assert.equal(out.length, 1);
    assert.deepEqual(out[0], { id: out[0].id, kind: 'internship', title: 'Software Intern', org: 'Acme', place: 'Berlin, Germany', country: 'DE', fields: ['computing'], url: 'https://x.org/1', posted: '2026-12-20', src: 's' });
  });
  test('two blogs about one scholarship make one ride', () => {
    const n = (title, url) => raw({ title, url, news: true, place: '', org: url.slice(8, 13) });
    const out = tidy([n('Aalto University Excellence Scholarship 2027 in Finland', 'https://a.org/1'), n('Aalto University Excellence Scholarship 2027 in Finland | 100% Tuition Fee Waiver', 'https://b.org/1'), n('NIG Summer Internship 2027 in Japan | NIG-INTERN2027', 'https://a.org/2'), n('NIG Summer Internship in Japan 2027 | Paid Internship', 'https://b.org/2'), n('Stockholm University Scholarships for International Students', 'https://b.org/3'), n('University of Luxembourg Scholarships 2027 | Study in Europe', 'https://b.org/4')], '2026-12-25');
    assert.equal(out.length, 4);
  });
  test('the place is tidy, and the title fills in a country the place does not name', () => {
    const [a] = tidy([raw({ place: 'Hefei, , China' })], '2026-12-25');
    assert.equal(a.place, 'Hefei, China');
    const [b] = tidy([raw({ place: 'In-Office', title: 'Product Manager Intern (2027) - Lisbon, PT' })], '2026-12-25');
    assert.deepEqual([b.place, b.country], [undefined, 'PT']);
    const [c] = tidy([raw({ place: 'Remote', title: 'Summer Intern, MS/PhD, Machine Learning' })], '2026-12-25');
    assert.deepEqual([c.country, c.remote], [null, true]);
  });
  test('one giant company does not fill the board', () => assert.equal(tidy(Array.from({ length: 200 }, (_, i) => raw({ title: `Software Intern ${i}`, url: `https://x.org/${i}` })), '2026-12-25').length, 40));
  test('old notices go, and a last day that passed too', () => {
    assert.equal(tidy([raw({ posted: '2025-10-01' })], '2026-12-25').length, 0);
    assert.equal(tidy([raw({ closes: '2026-12-24' })], '2026-12-25').length, 0);
    assert.equal(tidy([raw({ closes: '2026-12-25' })], '2026-12-25').length, 1);
  });
  test('the day we first saw something is kept', () => {
    const [a] = tidy([raw()], '2026-12-25');
    const day1 = merge({ items: [] }, [{ id: 's', items: [a] }], '2026-12-25');
    assert.equal(day1.items[0].seen, '2026-12-25');
    assert.equal(merge(day1, [{ id: 's', items: [a] }], '2026-12-26').items[0].seen, '2026-12-25');
  });
  test('two blogs about one scholarship make one ride, the newest', () => {
    const one = (title, url, src, posted) => tidy([raw({ title, url, news: true, place: '', org: src, posted, src })], '2026-12-25');
    const out = merge({ items: [] }, [{ id: 'a', items: one('Master Mind Scholarships 2027-2028 in Belgium', 'https://a.org/1', 'a', '2026-12-19') }, { id: 'b', items: one('Master Mind Scholarship 2027 in Belgium for International Students (Up to €10,750)', 'https://b.org/1', 'b', '2026-12-20') }], '2026-12-25');
    assert.deepEqual(out.items.map((x) => x.src), ['b']);
  });
  test('a site that is resting keeps its last list for a week; one that answered without it lets it go', () => {
    const [a] = tidy([raw()], '2026-12-25');
    const day1 = merge({ items: [] }, [{ id: 's', items: [a] }], '2026-12-25');
    const down = merge(day1, [{ id: 's', error: '502' }], '2026-12-30');
    assert.equal(down.items.length, 1);
    assert.deepEqual([down.sources[0].ok, down.sources[0].last], [false, '2026-12-25']);
    assert.equal(merge(down, [{ id: 's', error: '502' }], '2027-01-03').items.length, 0);
    assert.equal(merge(day1, [{ id: 's', items: [] }], '2026-12-26').items.length, 0);
  });
});
