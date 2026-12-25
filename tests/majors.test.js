import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAJORS, OTHER_NAMES, findMajors } from '../public/js/core/majors.js';

const first = (text) => findMajors(text)[0]?.[0];

test('majors are found by the names students use, not only by ours', () => {
  const said = { 'أحياء': 'biology', 'احيا': 'biology', 'كيميا': 'chemistry', 'رياضيات': 'maths', 'كمبيوتر ساينس': 'cs', 'سوفت وير': 'cs', 'داتا ساينس': 'ai-data', 'ميكاترونكس': 'mechanical-eng', 'بزنس': 'business', 'قانون': 'law', 'صحافة': 'media', 'علاقات دولية': 'politics', 'ألسن': 'languages', 'جرافيك': 'arts-design', software: 'cs', marketing: 'business', microbiology: 'biology', Electronics: 'electrical-eng', nutrition: 'food-science' };
  for (const [text, id] of Object.entries(said)) assert.equal(first(text), id, text);
});
test('our own name for a major comes before a nickname of another', () => {
  assert.equal(first('هندسة حاسبات'), 'computer-eng');
  assert.equal(first('علوم حاسب'), 'cs');
  assert.equal(first('اقتصاد'), 'economics');
  assert.equal(first('biology'), 'biology');
});
test('nothing found means nothing chosen', () => assert.deepEqual(findMajors('زززز'), []));
test('nicknames belong to real majors', () => { for (const id of Object.keys(OTHER_NAMES)) assert.ok(MAJORS.has(id), id); });
