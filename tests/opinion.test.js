// The conductor's opinion: about this student and this ride, each line with its cause, and quiet where it does not know.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readCv, cleanAbout } from '../public/js/core/cv.js';
import { opinionOf } from '../public/js/core/opinion.js';
import { judge } from '../public/js/core/check.js';
import { opinionLines } from '../public/js/ui/opinion.js';

const list = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8')).programmes;
const ride = (id) => list.find((p) => p.id === id);
const TODAY = new Date('2026-12-25T09:00:00+02:00');

const CODER = `Mona Adel Farouk
mona.adel99@gmail.com | +20 101 234 5678 | github.com/monaadel
Education
Faculty of Computers, Cairo University, Bachelor of Computer Science, 2023 - Present
GPA: 3.6/4
Projects
Bus tracker app in Flutter used by 200 students, 2026
Compiler for a small language in Rust
Mona Adel portfolio site
Skills
Python, SQL, C++, Git, Figma
Languages
Arabic, English (IELTS 7.5)
Awards and Honors
Second place, Egyptian Collegiate Programming Contest 2025
References
Dr Hany Samir, 0100 765 4321`;
const VOLUNTEER = `KARIM SALAH
Objective
To grow.
EDUCATION
Faculty of Law, Ain Shams University, Bachelor of Laws, fourth year
VOLUNTEERING
Team leader, Resala blood drives, Sep 2024 - Jun 2026
- Led 14 volunteers every Friday
Egyptian Red Crescent, first aid volunteer
WORK EXPERIENCE
Trainee, El Nasr law office, Summer 2026`;
const ARABIC = `سارة محمود
٠١٠١٢٣٤٥٦٧٨
المؤهلات
كلية الصيدلة، جامعة المنصورة، الفرقة الثالثة
الأنشطة الطلابية
رئيسة لجنة العلاقات في أسرة صناع الحياة، ٢٠٢٥
الأبحاث
بحث عن مقاومة البكتيريا للمضادات في معمل الميكروبيولوجي
المهارات
PCR، Excel`;

const about = (cv) => readCv(cv, TODAY).about;
const card = (over = {}) => ({ major: 'cs', level: 'bachelor', year: 4, finish: 2027, age: 22, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], gpa: { value: 3.6, scale: 4 }, papers: { cv: true, transcript: true, letters: 0 }, ...over });
const see = (id, c, a, mine = {}, today = TODAY) => { const programme = ride(id); return opinionOf({ card: c, about: a, programme, result: judge(programme, c, mine, today), today }); };

describe('what is taken out of a CV', () => {
  test('sections in English', () => {
    const a = about(CODER);
    assert.deepEqual(a.projects, ['Bus tracker app in Flutter used by 200 students', 'Compiler for a small language in Rust']);
    assert.deepEqual(a.skills.slice().sort(), ['C++', 'Figma', 'Flutter', 'Git', 'Python', 'Rust', 'SQL']);
    assert.deepEqual(a.awards, ['Second place, Egyptian Collegiate Programming Contest 2025']);
    assert.deepEqual(a.scores, [{ test: 'IELTS', value: 7.5 }]);
    assert.deepEqual(a.volunteering, []);
  });
  test('the title of a job, not the bullets under it', () => {
    const a = about(VOLUNTEER);
    assert.deepEqual(a.volunteering, ['Team leader, Resala blood drives', 'Egyptian Red Crescent, first aid volunteer']);
    assert.deepEqual(a.experience, ['Trainee, El Nasr law office']);
  });
  test('sections in Arabic keep the words as they were written', () => {
    const a = about(ARABIC);
    assert.deepEqual(a.volunteering, ['رئيسة لجنة العلاقات في أسرة صناع الحياة']);
    assert.deepEqual(a.research, ['بحث عن مقاومة البكتيريا للمضادات في معمل الميكروبيولوجي']);
    assert.deepEqual(a.skills.slice().sort(), ['Excel', 'PCR']);
  });
  test('no name, email, phone or link is ever kept', () => {
    const nasty = `${CODER}\nExperience\nMona Adel, Kuwait\nIntern at Acme, call +20 100 555 7788\nmail me x@y.org\nhttps://acme.example/me\nLab assistant, Cairo University`;
    const kept = JSON.stringify([about(nasty), about(VOLUNTEER), about(ARABIC)]);
    for (const x of ['Mona', 'Adel', 'KARIM', 'سارة', '@', '555', '٠١٠', '4321', 'http', 'github.com', 'Hany']) assert.ok(!kept.includes(x), x);
    assert.ok(about(nasty).experience.includes('Lab assistant, Cairo University'));
  });
  test('what was kept is cleaned again when it is read back', () => {
    assert.equal(cleanAbout(null), null);
    assert.equal(cleanAbout('x'), null);
    const a = cleanAbout({ skills: ['Python', 7, 'Not a skill'], projects: ['x'.repeat(500), { a: 1 }], scores: [{ test: 'IELTS', value: 7 }, { test: 'EVIL', value: '<b>' }], evil: 1 });
    assert.deepEqual(Object.keys(a).sort(), ['awards', 'experience', 'projects', 'research', 'scores', 'skills', 'volunteering']);
    assert.deepEqual(a.skills, ['Python']);
    assert.ok(a.projects.length === 1 && a.projects[0].length <= 100);
    assert.deepEqual(a.scores, [{ test: 'IELTS', value: 7 }]);
  });
});

describe('the opinion', () => {
  test('two students, one ride, two opinions', () => {
    const a = see('millennium', card(), about(CODER));
    const b = see('millennium', card({ major: 'law' }), about(VOLUNTEER));
    assert.notDeepEqual([a.lead, a.weak], [b.lead, b.weak]);
    assert.ok(b.lead.some((x) => x.from === 'cv' && x.text.includes('Resala')));
    assert.ok(a.weak.some((x) => x.want === 'volunteering'));
  });
  test('a coder leads with code where code is asked for', () => {
    const o = see('gsoc', card(), about(CODER));
    assert.ok(o.lead.some((x) => x.want === 'coding' && /Python|Rust|Flutter/.test(x.text)));
    assert.ok(o.lead.some((x) => x.want === 'projects' && x.text.startsWith('Bus tracker')));
    assert.equal(o.weak.length, 0);
  });
  test('every line has its cause', () => {
    for (const cv of [CODER, VOLUNTEER, ARABIC]) for (const p of list) {
      const o = see(p.id, card(), about(cv));
      for (const x of o.lead) { assert.ok(['cv', 'card'].includes(x.from), p.id); if (x.from === 'cv') assert.ok(x.text, p.id); }
      for (const x of o.weak) { assert.ok(['page', 'kind', 'card'].includes(x.because), p.id); if (x.because === 'page') assert.ok(x.quote && p.sources[x.src], `${p.id} ${x.want}`); }
      assert.ok(o.lead.length <= 3 && o.weak.length <= 2 && o.first, p.id);
    }
  });
  test('nothing is called missing from a CV that was not seen, or could not be read', () => {
    for (const a of [null, undefined, about('scan 001.pdf ........................ page one of one')]) {
      const o = see('gsoc', card(), a);
      assert.deepEqual(o.weak.filter((x) => x.because !== 'card'), []);
      assert.equal(o.cv, a ? 'thin' : 'none');
    }
  });
  test('a CV with something in it always gives a line to start with', () => {
    for (const cv of [CODER, VOLUNTEER, ARABIC]) for (const p of list) { const o = see(p.id, card(), about(cv)); if (['go', 'prepare'].includes(o.worth)) assert.ok(o.lead.some((x) => x.from === 'cv'), p.id); }
  });
  test('without a card there is no opinion', () => assert.equal(opinionOf({ card: null, about: about(CODER), programme: ride('gsoc'), result: judge(ride('gsoc'), null, {}, TODAY), today: TODAY }), null));
  test('worth follows the rules, never the CV', () => {
    for (const p of list) for (const c of [card(), card({ level: 'graduate', year: undefined, finish: undefined, graduated: '2026-07', major: 'law' })]) {
      const r = judge(p, c, {}, TODAY);
      const o = opinionOf({ card: c, about: about(CODER), programme: p, result: r, today: TODAY });
      if (r.verdict === 'no' || r.gone) assert.ok(['later', 'no'].includes(o.worth), p.id); else assert.ok(['go', 'prepare'].includes(o.worth), p.id);
      if (r.verdict === 'on' && !r.notOpenYet) { assert.equal(o.worth, 'go', p.id); }
      if (o.worth === 'no') assert.equal(o.first.do, 'other', p.id);
    }
  });
  test('the first thing to do is the slowest missing paper', () => {
    const p = { ...ride('gsoc'), id: 'x', rules: [], papers: [{ id: 'cv' }, { id: 'motivation' }, { id: 'letter', n: 1 }], calls: undefined, opens: undefined, deadline: '2027-01-02T00:00:00Z' };
    const c = card();
    const o = opinionOf({ card: c, about: about(CODER), programme: p, result: judge(p, c, {}, TODAY), today: TODAY });
    assert.deepEqual([o.first.do, o.first.paper.id], ['paper', 'letter']);
    assert.ok(o.why.some((x) => x.id === 'tight'), 'eight days for a professor\'s letter is said out loud');
  });
});

describe('in words', () => {
  const words = (id, c, a, lang, her = false) => opinionLines(see(id, c, a), { lang, her, programme: ride(id), card: c, result: judge(ride(id), c, {}, TODAY) });
  test('both languages, both genders, all rides: whole sentences, no chance in percent, no placeholder', () => {
    for (const p of list) for (const [lang, her] of [['ar', false], ['ar', true], ['en', false]]) for (const a of [about(CODER), about(VOLUNTEER), null]) {
      const w = words(p.id, card(), a, lang, her);
      const all = [w.worth, ...w.why, ...w.lead, ...w.weak.flatMap((x) => [x.line, x.fix]), w.first, w.note].filter(Boolean);
      assert.ok(all.length >= 2, p.id);
      for (const s of all) { assert.ok(typeof s === 'string' && !/undefined|null|NaN|\[object|%|٪/.test(s), `${p.id}: ${s}`); assert.match(s.trim(), /[.؟?!»"]$/, `${p.id}: ${s}`); }
      if (lang === 'ar' && her) assert.ok(!all.some((s) => /(^|\s)(إنت|حط|ابدأ|قدّم|اكتب|اطلب)(\s|$)/.test(s.replace(/«[^»]*»/g, ''))), `${p.id}: ${all.join(' / ')}`);
    }
  });
  test('it could not have been written for anyone: the student\'s own line is in it', () => {
    const w = words('gsoc', card(), about(CODER), 'en');
    assert.ok(w.lead.some((s) => s.includes('Bus tracker app in Flutter')));
  });
  test('two rides do not get the same page of sentences', () => {
    const seen = new Set(list.filter((p) => p.wants?.length).map((p) => { const w = words(p.id, card(), about(VOLUNTEER), 'en'); return [w.worth, ...w.why, ...w.lead, ...w.weak.map((x) => x.line), w.first].join('|'); }));
    assert.ok(seen.size > list.filter((p) => p.wants?.length).length * 0.6, String(seen.size));
  });
});
