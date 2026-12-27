// The English is written for people who speak it, not carried over from the Arabic. These are the slips that give a translation away.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TALK } from '../public/js/ui/talk.js';
import { words, midSentence, reason } from '../public/js/ui/words.js';
import { TIPS } from '../public/js/core/winter.js';
import { SETTINGS } from '../public/js/settings.js';

const said = (x, at = '') => (typeof x === 'string' ? [[at, x]] : typeof x === 'function' ? [[at, String(x)]] : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => said(v, `${at}.${k}`)) : []);
const roast = readFileSync(new URL('../public/js/core/roast.js', import.meta.url), 'utf8');
const page = (path) => readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replaceAll('&#39;', "'").replace(/\s+/g, ' ');
const ALL = [...said(TALK.EN, 'talk'), ...said(words('en', false), 'words'), ...said(TIPS.en, 'tips'), ['tagline', SETTINGS.tagline.en], ['roast', roast.split('\n').filter((l) => !l.startsWith('//')).join('\n')], ['home', page('en/index.html')], ['privacy', page('en/privacy/index.html')]];

const never = (name, re) => test(name, () => { for (const [at, s] of ALL) assert.doesNotMatch(s, re, `${at}: ${s.match(re)?.[0]}`); });
never('nobody talks without contractions', /\b(?:we (?:will|are|have (?!to\b)|do|did)|you will|do not|does not|did not|cannot|can not|will not|is not|are not|could not|let us)\b/i);
never('no phrase carried over word for word', /paper bag|in your size|pour them|went round|roast's|you have a card|name no programme|who pays the fare|not your road|get on now|papers? (?:missing|complete)|your card\b|the station café is/i);
never('a deadline closes, it does not leave', /\bLeaves \$|\bLeaves \d/);
test('names of documents sit well inside a sentence', () => assert.deepEqual(['CV', 'Transcript', 'English certificate', 'GRE test', 'AI and data science'].map(midSentence), ['CV', 'transcript', 'English certificate', 'GRE test', 'AI and data science']));
test('a missing document reads like a sentence', () => {
  const p = { programme: { deadline: '2027-01-15T00:00:00Z' }, verdict: 'papers', missing: [{ id: 'english' }], rules: [] };
  assert.equal(reason(p, null, 'en'), 'Closes 15 January, you still need your English certificate');
});
