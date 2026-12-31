// Students still at high school: what they are asked, what they are shown, and what may never be a silent yes for them.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../public/js/core/check.js';
import { STANDS, LINES, standOf, linesFor, onRoute } from '../public/js/core/lines.js';
import { KINDS } from '../public/js/core/browse.js';
import { stepsFor, nextStep, prevStep, canPass, isAnswered, pickStand, finish, draftFrom, cleanDraft, signs } from '../public/js/core/ask.js';
import { cleanSaved, cardFrom } from '../public/js/core/mine.js';
import { schoolYears } from '../public/js/core/years.js';
import { fitOf } from '../public/js/core/steer.js';
import { friendCode, readFriend, both } from '../public/js/core/friend.js';
import { letterFor } from '../public/js/core/letters.js';
import { yearMap } from '../public/js/core/yearmap.js';

const today = new Date('2026-12-31T10:00:00Z');
const q = { quote: 'q', src: 'main' };
const prog = (over = {}) => ({ id: 'x', kind: 'bachelor', city: { ar: 'أ', en: 'A' }, what: { ar: 'و', en: 'w' }, name: { ar: 'ن', en: 'n' }, host: 'h', country: 'EG', rules: [], papers: [], paperless: { quote: 'No documents are needed.', src: 'main' }, fare: { housing: { who: 'them' }, travel: { who: 'them' }, living: { who: 'them' }, fees: { who: 'them' } }, ...over });
const pupil = (over = {}) => ({ level: 'school', finish: 2027, age: 17, nationality: 'EG', study: 'EG', languages: ['ar', 'en'], papers: {}, ...over });
const state = (p, card) => judge(p, card, {}, today).rules[0].state;

describe('three places to stand', () => {
  it('puts every level in one of them', () => {
    assert.deepEqual(['school', 'bachelor', 'graduate', 'master', 'mastered', 'phd'].map((level) => standOf({ level })), ['school', 'uni', 'done', 'done', 'done', 'done']);
    assert.equal(standOf({}), null);
    assert.equal(standOf(null), null);
  });
  it('gives each its own lines, and every kind belongs to someone', () => {
    assert.deepEqual(STANDS, Object.keys(LINES));
    assert.deepEqual([...new Set(Object.values(LINES).flat())].sort(), [...KINDS].sort());
    assert.ok(!LINES.school.includes('masters') && !LINES.uni.includes('bachelor') && !LINES.done.includes('bachelor'));
  });
  it('shows all the lines while nobody knows', () => assert.deepEqual(linesFor({}), KINDS));
  it('keeps a ride off the route when its line is for someone else', () => {
    assert.equal(onRoute(prog({ kind: 'masters' }), pupil()), false);
    assert.equal(onRoute(prog(), pupil()), true);
    assert.equal(onRoute(prog(), { level: 'bachelor' }), false);
    assert.equal(onRoute(prog(), null), true);
  });
  it('but not when its own page names the student', () => {
    const p = prog({ kind: 'internship', rules: [{ kind: 'level', in: ['school'], ...q }] });
    assert.equal(onRoute(p, pupil()), true);
  });
});

describe('the questions for a pupil', () => {
  const draft = (over = {}) => ({ ...draftFrom({}), ...over });
  it('starts by asking where they are, and lays out the lines for it', () => {
    const d = pickStand(draft(), 'school');
    assert.equal(d.card.level, 'school');
    assert.deepEqual(d.goals, []);
    assert.equal(isAnswered('goal', d), false);
    assert.equal(isAnswered('goal', { ...d, goals: ['bachelor'] }), true);
  });
  it('does not go past the first question without a stage', () => assert.equal(canPass('goal', draft({ goals: ['research'] })), false));
  it('never asks a pupil for a major', () => {
    const d = { ...pickStand(draft(), 'school'), goals: ['bachelor'] };
    assert.ok(!stepsFor(d).includes('major'));
    assert.equal(nextStep(d, 'goal'), 'level');
    assert.equal(prevStep(d, 'level'), 'goal');
    assert.ok(stepsFor(pickStand(draft(), 'uni')).includes('major'));
  });
  it('keeps the goals that the new stage has too, and "everything" stays everything', () => {
    const uni = { ...pickStand(draft(), 'uni'), goals: ['internship', 'volunteer'] };
    assert.deepEqual(pickStand(uni, 'school').goals, ['volunteer']);
    const all = { ...uni, goals: [...LINES.uni] };
    assert.deepEqual(pickStand(all, 'school').goals, LINES.school);
  });
  it('never takes the year of leaving school for the year of leaving university', () => {
    const pupilHere = { ...pickStand(draft(), 'school'), card: { level: 'school', finish: 2027 } };
    assert.equal(pickStand(pupilHere, 'uni').card.finish, undefined);
    assert.equal(pickStand(pupilHere, 'school').card.finish, 2027);
    assert.equal(pickStand({ ...draft(), card: { level: 'bachelor', finish: 2028 } }, 'done').card.finish, 2028);
  });
  it('waits for the class or the year before it calls the stage answered', () => {
    for (const [card, ok] of [[{ level: 'school' }, false], [{ level: 'school', finish: 2027 }, true], [{ level: 'bachelor' }, false], [{ level: 'bachelor', year: 2 }, true], [{ level: 'graduate' }, true]]) assert.equal(isAnswered('level', draft({ card })), ok, JSON.stringify(card));
  });
  it('keeps a finer answer when the same stage is pressed again', () => assert.equal(pickStand({ ...draft(), card: { level: 'mastered' } }, 'done').card.level, 'mastered'));
  it('saves a card with no major and no year at university', () => {
    const { card, filters } = finish({ ...pickStand(draft(), 'school'), goals: [...LINES.school], card: { level: 'school', finish: 2028, age: 16, major: 'medicine', year: 3, prep: true }, anywhere: true });
    assert.deepEqual([card.level, card.finish, card.age, card.major, card.year, card.prep], ['school', 2028, 16, undefined, undefined, undefined]);
    assert.deepEqual(filters.kinds, []);
  });
  it('comes back with the same answers', () => {
    const d = draftFrom({ card: pupil(), filters: { kinds: [] } });
    assert.deepEqual(d.goals, LINES.school);
    assert.equal(cleanDraft({ ...d, step: 'level' }).card.level, 'school');
  });
  it('puts real places on the buses without a major', () => {
    const d = { ...pickStand(draft(), 'school'), goals: ['bachelor'], anywhere: true };
    const places = [prog({ rules: [{ kind: 'level', in: ['school'], ...q }] })];
    assert.equal(signs(places, d, today).length, 0);
    assert.equal(signs(places, { ...d, card: { ...d.card, finish: 2027 } }, today).length, 1);
  });
  it('offers the class that just finished and the three behind it', () => {
    assert.deepEqual(schoolYears(new Date('2026-12-31')), [2026, 2027, 2028, 2029]);
    assert.deepEqual(schoolYears(new Date('2027-03-01')), [2026, 2027, 2028, 2029]);
    assert.deepEqual(schoolYears(new Date('2027-08-01')), [2027, 2028, 2029, 2030]);
  });
  it('survives being saved and brought back', () => {
    const back = cleanSaved({ card: pupil() }, []);
    assert.deepEqual([back.card.level, back.card.finish, back.card.age], ['school', 2027, 17]);
    const typed = cardFrom({ level: 'school', finish: '2028', age: '16', languages: ['ar'] });
    assert.deepEqual([typed.card.level, typed.card.finish, typed.card.age, typed.errors], ['school', 2028, 16, []]);
  });
});

describe('the rules for a pupil', () => {
  const finishing = (min, max) => prog({ deadline: '2026-11-18T23:59:00+02:00', rules: [{ kind: 'finish', min, max, ...q }] });
  it('holds the year they finish against the class the page names', () => {
    assert.equal(state(finishing(2026, 2027), pupil()), 'met');
    assert.equal(state(finishing(2026, 2027), pupil({ finish: undefined })), 'card');
    assert.equal(state(finishing(2028), pupil()), 'unmet');
  });
  it('tells a younger pupil which round is theirs', () => {
    const [r] = judge(finishing(2026, 2027), pupil({ finish: 2029 }), {}, today).rules;
    assert.equal(r.state, 'unmet');
    assert.deepEqual(r.back, { at: '2028-11', how: 'before' });
  });
  it('is not even mentioned to anyone past school', () => assert.deepEqual(judge(finishing(2026, 2027), { level: 'bachelor' }, {}, today).rules, []));
  it('says no where the page wants years at university, a degree or work', () => {
    for (const rule of [{ kind: 'year', min: 2 }, { kind: 'yearsDone', min: 2 }, { kind: 'degree', need: 'bachelor' }, { kind: 'level', in: ['bachelor'] }]) assert.equal(state(prog({ rules: [{ ...rule, ...q }] }), pupil()), 'unmet', rule.kind);
  });
  it('does not ask a pupil for a major they cannot have', () => assert.equal(state(prog({ rules: [{ kind: 'major', yes: ['law'], ...q }] }), pupil()), 'note'));
  it('asks when the page says nothing about pupils: silence is never a yes', () => {
    const r = judge(prog({ kind: 'volunteer' }), pupil(), {}, today);
    assert.equal(r.verdict, 'ask');
    assert.equal(r.rules.at(-1).rule.id, 'pupils');
  });
  it('does not ask twice when the page gives an age or a stage', () => {
    for (const rule of [{ kind: 'age', min: 16 }, { kind: 'level', in: ['school'] }]) assert.equal(judge(prog({ kind: 'volunteer', rules: [{ ...rule, ...q }] }), pupil(), {}, today).verdict, 'on', rule.kind);
  });
  it('says nothing about pupils to anyone else', () => assert.equal(judge(prog({ kind: 'volunteer' }), { level: 'bachelor' }, {}, today).verdict, 'on'));
});

describe('what a pupil sends', () => {
  it('goes together with a friend from school without giving a major', () => {
    const code = friendCode(pupil());
    assert.equal(code, 'school.s27.ar-en');
    assert.deepEqual(readFriend(code), { level: 'school', finish: 2027, languages: ['ar', 'en'] });
    assert.deepEqual(readFriend('school.s.0'), { level: 'school', languages: [] });
    for (const bad of ['school.s99.ar', 'school.s27.xx', 'school.b2.ar', 'school.s27']) assert.equal(readFriend(bad), null, bad);
    const rides = [prog({ id: 'a', rules: [{ kind: 'level', in: ['school'], ...q }] }), prog({ id: 'b', kind: 'masters', rules: [{ kind: 'degree', need: 'bachelor', ...q }] })];
    assert.deepEqual(both(rides, pupil(), readFriend(code), today).map((x) => x.mine.programme.id), ['a']);
  });
  it('is written as a pupil, to a teacher', () => {
    const p = { ...prog(), apply: 'https://example.org' };
    const en = letterFor('recommendation', { programme: p, card: pupil(), lang: 'en', paper: {} }).body;
    assert.match(en, /high school student/);
    assert.match(en, /teacher's name/);
    assert.doesNotMatch(en, /Professor|major|undefined/);
    const ar = letterFor('recommendation', { programme: p, card: pupil(), lang: 'ar', her: true, paper: {} }).body;
    assert.match(ar, /طالبة في ثانوي/);
    assert.doesNotMatch(ar, /دكتور|تخصصك|undefined/);
  });
});

describe('the daily ads for a pupil', () => {
  const ad = (over) => ({ id: 'a', title: 'Programme', org: 'o', kind: 'internship', seen: '2026-12-30', ...over });
  const look = (item, card) => fitOf(item, { card, filters: { kinds: [], regions: [], countries: [], money: 'any', verdicts: [], text: '' }, today });
  it('are the ones that name high school', () => {
    assert.ok(look(ad({ levels: ['school'] }), pupil()));
    assert.equal(look(ad({ levels: ['bachelor'] }), pupil()), null);
    assert.equal(look(ad({ levels: undefined }), pupil()), null);
  });
  it('and those are not for students at university', () => {
    assert.equal(look(ad({ levels: ['school'], fields: [] }), { level: 'bachelor', major: 'other', languages: ['en'] }), null);
    assert.ok(look(ad({ levels: ['school', 'bachelor'] }), { level: 'bachelor', languages: ['en'] }));
  });
});

describe('the years ahead for a pupil', () => {
  const list = [
    prog({ id: 'camp', kind: 'exchange', rules: [{ kind: 'level', in: ['school'], ...q }, { kind: 'finish', min: 2028, ...q }] }),
    prog({ id: 'degree', rules: [{ kind: 'level', in: ['school'], ...q }, { kind: 'finish', min: 2026, max: 2027, ...q }] }),
    prog({ id: 'lab', kind: 'research', rules: [{ kind: 'level', in: ['bachelor'], ...q }, { kind: 'year', min: 1, ...q }] }),
  ];
  it('go through each class at school and end in the first year of university', () => {
    const map = yearMap(pupil({ finish: 2028 }), list, today);
    assert.deepEqual(map.map((s) => [s.stage, s.opens]), [['school2', ['camp']], ['school1', ['degree']], ['uni', ['lab']]]);
    assert.deepEqual(map.map((s) => s.from), [2026, 2027, 2028]);
  });
  it('start from what is open to someone who has just finished', () => {
    const map = yearMap(pupil({ finish: 2026 }), list, today);
    assert.deepEqual(map.map((s) => [s.stage, s.opens]), [['school0', ['degree']], ['uni', ['lab']]]);
  });
  it('stop at now while nobody knows when school ends', () => {
    const map = yearMap(pupil({ finish: undefined }), list, today);
    assert.equal(map.unknown, 'finish');
    assert.deepEqual(map.map((s) => s.stage), ['now']);
  });
});
