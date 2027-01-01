import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { STEPS, REQUIRED, isAnswered, canPass, nextStep, prevStep, finish, draftFrom, fillFromCv, needsAsking, stillPossible, signs, cleanDraft, resume, pickNationality } from '../public/js/core/ask.js';
import { KINDS, EMPTY_FILTERS } from '../public/js/core/browse.js';
import { judge } from '../public/js/core/check.js';

const { programmes } = JSON.parse(fs.readFileSync(new URL('../public/data/programmes.json', import.meta.url), 'utf8'));
const TODAY = new Date('2026-12-25T09:00:00+02:00');
const empty = () => draftFrom({ card: null, filters: null });

describe('the questions', () => {
  test('eight, starting with where and what for', () => assert.deepEqual(STEPS, ['goal', 'major', 'level', 'home', 'grade', 'languages', 'place', 'money']));
  test('the first three cannot be passed empty, the rest can', () => {
    for (const s of STEPS) assert.equal(canPass(s, empty()), !REQUIRED.includes(s), s);
    assert.deepEqual(REQUIRED, ['goal', 'level', 'major']);
  });
  test('answered means answered, and "anywhere" is an answer', () => {
    const d = empty();
    assert.ok(!isAnswered('place', d) && !isAnswered('money', d));
    assert.ok(isAnswered('place', { ...d, anywhere: true }));
    assert.ok(isAnswered('money', { ...d, money: 'any' }));
    assert.ok(isAnswered('home', { ...d, card: { nationality: 'EG' } }));
  });
  test('it walks forward and back without losing an answer', () => {
    const d = { ...empty(), goals: ['masters'], card: { level: 'graduate' } };
    assert.equal(nextStep(d, 'goal'), 'major');
    assert.equal(prevStep(d, 'major'), 'goal');
    assert.equal(prevStep(d, 'goal'), null);
    assert.equal(nextStep(d, 'money'), null);
    assert.deepEqual(d.goals, ['masters']);
  });
  test('a CV that says the major, level and grade leaves only the rest', () => {
    const d = fillFromCv({ ...empty(), goals: ['internship'] }, { major: 'cs', level: 'phd', gpa: { value: 3.5, scale: 4 }, languages: ['ar', 'en'], papers: { cv: true } });
    assert.equal(nextStep(d, 'goal'), 'home');
    assert.equal(nextStep(d, 'home'), 'place');
    assert.equal(d.card.papers.cv, true);
  });
  test('a CV that leaves the graduation year open still asks the level question', () => {
    const d = fillFromCv({ ...empty(), goals: ['masters'] }, { major: 'cs', level: 'bachelor', year: 3 });
    assert.equal(nextStep(d, 'goal'), 'level');
    assert.equal(nextStep(d, 'level'), 'home');
  });
  test('a CV never writes over what the student already said', () => {
    const d = fillFromCv({ ...empty(), card: { major: 'law' } }, { major: 'cs', level: 'bachelor' });
    assert.equal(d.card.major, 'law');
  });
});

describe('the answers become a card and filters', () => {
  test('goals, places and money become filters; the rest is the card', () => {
    const { card, filters } = finish({ ...empty(), goals: ['masters', 'phd'], regions: ['europe'], money: 'full', card: { major: 'cs', level: 'graduate', papers: {}, languages: ['en'] } });
    assert.deepEqual(filters, { ...EMPTY_FILTERS, kinds: ['masters', 'phd'], regions: ['europe'], wish: 'full' });
    assert.equal(card.major, 'cs');
    assert.deepEqual(card.papers, { letters: 0 });
  });
  test('all goals, anywhere and any money filter nothing', () => {
    assert.deepEqual(finish({ ...empty(), goals: [...KINDS], anywhere: true, money: 'any', card: {} }).filters, { ...EMPTY_FILTERS });
  });
  test('answers that no longer fit the level are left out', () => {
    const { card } = finish({ ...empty(), card: { level: 'graduate', year: 3, finish: 2027, graduated: '2026-07' } });
    assert.ok(!('year' in card) && !('finish' in card));
    assert.equal(card.graduated, '2026-07');
  });
  test('coming back to the questions starts from the saved answers', () => {
    const d = draftFrom({ card: { major: 'cs', level: 'bachelor', year: 2 }, filters: { ...EMPTY_FILTERS, kinds: ['phd'], regions: ['asia'], wish: 'some' } });
    assert.deepEqual([d.goals, d.regions, d.money, d.card.year], [['phd'], ['asia'], 'some', 2]);
    assert.deepEqual(draftFrom({ card: { major: 'cs' }, filters: { ...EMPTY_FILTERS } }).goals, [...KINDS]);
  });
  test('answers half done in another visit are cleaned before use', () => {
    assert.deepEqual(cleanDraft({ goals: ['masters', 'x'], card: { major: 'nope', level: 'bachelor' }, regions: 'europe', money: 'x', step: 'dance' }), { ...empty(), goals: ['masters'], card: { level: 'bachelor', languages: [], papers: { letters: 0 } } });
    assert.equal(cleanDraft('x'), null);
  });
});

describe('nothing is suggested before asking', () => {
  test('without a card every screen leads to the questions, except one programme opened by its link', () => {
    for (const s of ['station', 'trips', 'ask', 'compare', 'card']) assert.equal(needsAsking(s, { card: null }), true, s);
    assert.equal(needsAsking('check', { card: null }), false);
    assert.equal(needsAsking('station', { card: { major: 'cs' } }), false);
  });
  test('bus signs name no place until what for, level and major are answered', () => {
    assert.deepEqual(signs(programmes, empty(), TODAY), []);
    assert.deepEqual(signs(programmes, { ...empty(), goals: ['masters'], card: { level: 'graduate' } }, TODAY), []);
    const s = signs(programmes, { ...empty(), goals: ['masters'], card: { level: 'graduate', major: 'cs' } }, TODAY);
    assert.equal(s.length, 4);
    assert.ok(s.every((r) => r.programme.kind === 'masters' && r.verdict !== 'no'));
  });
  test('the live count follows every answer, and who pays hides nothing', () => {
    const count = (d) => stillPossible(programmes, d, TODAY).length;
    const all = { ...empty(), goals: [...KINDS], card: { level: 'graduate', major: 'cs' } };
    assert.equal(count(empty()), programmes.filter((p) => KINDS.includes(p.kind) && !judge(p, null, {}, TODAY).gone).length, 'before the first answer only the closed ones are out');
    assert.ok(count({ ...all, goals: ['fellowship'] }) < count(all));
    assert.ok(count({ ...all, regions: ['asia'] }) < count(all));
    assert.equal(count({ ...all, money: 'full' }), count(all));
  });
});

describe('questions left half way', () => {
  const card = { major: 'cs', level: 'bachelor', year: 3, finish: 2028, gpa: { value: 3, scale: 4 }, languages: ['ar'], papers: { cv: true, letters: 0 } };
  const saved = { card, filters: { ...EMPTY_FILTERS, kinds: ['masters'] } };
  const left = (state) => JSON.parse(JSON.stringify({ ...draftFrom(state), step: 'grade' }));
  test('they go on where they stopped while nothing else changed', () => {
    assert.equal(resume({ ...saved, draft: left(saved) }).step, 'grade');
    assert.equal(resume({ card: null, filters: null, draft: { goals: ['masters'], card: { level: 'graduate' }, step: 'level' } }).step, 'level');
    assert.equal(resume({ card: null, filters: null, draft: { goals: ['masters'], card: {}, step: 'level' } }).step, 'goal', 'an old visit that never said a stage starts from the first question');
    assert.equal(resume({ card: null, filters: null, draft: { goals: ['course'], card: { level: 'school' }, step: 'major' } }).step, 'goal', 'and a pupil is never left at a question pupils do not get');
  });
  test('they never bring back an older card', () => {
    const later = { ...saved, card: { ...card, gpa: { value: 3.7, scale: 4 }, papers: { cv: true, transcript: true, letters: 0 } }, draft: left(saved) };
    const d = resume(later);
    assert.deepEqual([d.card.gpa.value, d.card.papers.transcript, d.step], [3.7, true, 'goal']);
  });
  test('they never bring back older filters', () => {
    assert.deepEqual(resume({ ...saved, filters: { ...EMPTY_FILTERS, kinds: ['phd'] }, draft: left(saved) }).goals, ['phd']);
  });
  test('nothing saved starts from the card', () => assert.equal(resume({ ...saved, draft: null }).card.major, 'cs'));
});

describe('nationality and where they study', () => {
  test('correcting the nationality corrects the country filled in with it', () => {
    const egypt = pickNationality(empty(), 'EG');
    assert.equal(egypt.card.study, 'EG');
    assert.deepEqual([pickNationality(egypt, 'SD').card.nationality, pickNationality(egypt, 'SD').card.study], ['SD', 'SD']);
  });
  test('a country the student chose stays', () => {
    const d = { ...pickNationality(empty(), 'EG'), studySet: true };
    assert.equal(pickNationality(cleanDraft(JSON.parse(JSON.stringify(d))), 'SD').card.study, 'EG');
    const back = draftFrom({ card: { nationality: 'EG', study: 'EG' }, filters: null });
    assert.equal(pickNationality(back, 'SD').card.study, 'EG');
  });
  test('taking the nationality back off leaves nothing guessed', () => assert.deepEqual(Object.keys(pickNationality(pickNationality(empty(), 'EG'), '').card), []));
});
