# Students First Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans, in this session, task by task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** A complete, short, personal station for students: five lines, a settled checklist, an opinion from the CV, reasons to come back, an optional sign-in and a brand kit.

**Architecture:** New rides use the same record and judge (`check.js`) as today. The opinion is a pure function over card, CV facts, ride and verdict, drawn by the checkpoint and the station. Sign-in sits behind one adapter file and one settings key, and the site is whole without it.

**Tech Stack:** plain ES modules, node test runner, no framework, GitHub Pages; Firebase only when its settings are filled.

**Spec:** `docs/superpowers/specs/2026-12-25-students-first-design.md`

## Global Constraints
- What we do not know is never counted as a yes. Every fact has its sentence (at most 30 words) and page.
- The CV never leaves the phone. Nothing on the site needs a sign-in.
- Arabic (Egyptian, him and her through `toHer`) and English. No word that reads both as "you" and "it" to `toHer`.
- Text at least .875rem, buttons at least 2.75rem, no inline styles, CSP `default-src 'self'`.
- Tests must still pass next September: no test may depend on this week's lists.
- Read other sites politely: one request at a time per site, stop when refused.

## Review Focus
1. An old saved card whose filters say `phd`: the station opens and shows everything, not an empty list.
2. A CV that is a scanned picture, or in Arabic only: the opinion speaks from the card and says so, never invents.
3. A ride with no `wants`: the opinion still says something true, or stays quiet.
4. A friend link that is broken or old: the station opens as usual.
5. Sign-in blocked (TikTok's own browser, no internet, refused): the page says it plainly and everything else works.

---

### Task 1: Checklist and rides
**Files:** create `tools/data/students.py` (new rides), `tools/data/checklist.json`; modify `public/data/programmes.json`; test `tests/checklist.test.js`, `tests/data.test.js`
**Produces:** checklist row `{ name, kind, result: 'in'|'not-egypt'|'closed'|'not-students'|'no-answer', id?, why?: {ar,en}, page, read }`; kinds `research`, `fellowship` in `programmes.json`; `wants: [{ id, quote, src }]` on rides

- [ ] Tests: every row has a page and a day; every `in` names a ride that exists; every other result has a reason in both languages; every ride of a student kind is on the checklist; ids unique
- [ ] Read the official pages in waves, write rides and rows, `npm run check-data`, commit per wave

### Task 2: Five lines
**Files:** modify `core/browse.js` (`KINDS = ['internship','research','masters','fellowship','volunteer']`, `HIDDEN = ['phd']`, `shown(programmes)`), `core/steer.js`, `core/money.js`, `ui/talk.js`, `ui/ask.js`, `ui/arrivals.js`, `tools/fresh/sort.mjs`, `tools/site.mjs`, css; test `tests/lines.test.js`
- [ ] Tests: no `phd` ride, ad, filter or word on any screen; a saved filter `['phd']` becomes no filter; a saved PhD ride a student already keeps still opens; front page counts five lines
- [ ] Add the page of what we checked: route `#/checked`

### Task 3: Shorter station, better ads
**Files:** modify `ui/station.js`, `core/steer.js`, css; test `tests/short.test.js`
- [ ] Tests: for six made-up students the station has at most 45 things to press and at most 6 cards open; an ad is "for you" only if it touches the major or is open to every major; a pharmacy student's first five ads touch health, life science or every major
- [ ] Measure at 390 x 844: at most 3 screens

### Task 4: The opinion
**Files:** modify `core/cv.js` (`readCv().about = { skills, experience, projects, volunteering, research, awards, scores }`), `core/mine.js`; create `core/opinion.js` (`opinionOf({ card, about, programme, result, today }) → { worth: 'go'|'prepare'|'later'|'no', lead: [], weak: [], first }`), `ui/opinion.js`; test `tests/opinion.test.js`
- [ ] Tests: two different CVs give different opinions on the same ride; every line names its cause (a CV line, a card field or a sentence from the page); no CV, a scanned CV and an Arabic CV; never a percentage; a name, email or phone number never stays in `about`

### Task 5: Year map, picture, friend
**Files:** create `core/yearmap.js` (`yearMap(card, programmes, today) → [{ year, at, opens: ids, prepare: papers }]`), `ui/yearmap.js` (`#/map`), `ui/picture.js` (canvas, 1080 x 1920), `core/friend.js` (`friendLink(card)`, `readFriend(code)`, `both(results, friendResults)`); tests for each
- [ ] Tests: a first-year sees the summer research of year three in year three; a graduate sees no empty years; a broken friend code gives null; the link holds no papers, grade, name or age

### Task 6: Sign-in and café
**Files:** create `core/cafe.js` (rules of a post), `ui/cafe.js` (`#/cafe`), `ui/account.js` (adapter), `cafe/firestore.rules`; modify `settings.js` (`firebase: null`), privacy page, CSP only when `firebase` is set; tests with a pretend adapter
- [ ] Tests: with `firebase: null` no sign-in button exists; a post with a link, a phone number or an email is refused with a reason; a reported post is hidden; nothing from the card is ever passed to the adapter

### Task 7: Brand kit
**Files:** create `../brand-kit/` outside the public project, drawn by `tools/brand.mjs` from the station's own art
- [ ] Every picture at its platform's size, words inside the safe area, looked at one by one
