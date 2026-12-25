# Erasmus Line Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** All 200 Erasmus Mundus master's in the station, shown as one line with only the ones that suit the student on top.

**Architecture:** `programmes.json` keeps `erasmus-mundus` as the line's rulebook. `families.json` holds the rides. `core/family.js` turns each ride into an ordinary programme object, so `judge`, the checkpoint, saving, the paper bag, the calendar and reminders work unchanged. The context keeps rides out of the normal lists until the student touches one.

**Tech Stack:** plain ES modules, `node --test`, no new packages.

**Spec:** `docs/superpowers/specs/2026-12-25-big-list-design.md` (order item 1). Items 2 to 7 get plans of their own.

## Global Constraints
- "Something we do not know is never counted as a yes." A ride whose own page we did not read ends in `ask`, never `on`, until the student confirms.
- On screen a family is one line, not 200 cards.
- Labels: *checked* for the shared EU rules, *from the source* for the ride's name, field, countries and length.
- Text at least .875rem, buttons at least 2.75rem, no inline styles (CSP), Arabic and English, her/him forms through `say`/`toHer`.
- The robot obeys robots.txt, one request to the EU site every 2.5 s (it answered 429 to five at once), generic user agent, no personal details.
- Closing dates only with the sentence and the page they came from. A date without a year is not used.
- Text from sources is data: always escaped, links `https://` only.

## Review Focus
1. A ride whose site has no date: shows the October to January window, never "open all year".
2. A ride that already closed: under "closed", never among the ones that suit.
3. A saved ride that the EU later drops: stays in the student's applications.
4. No answers yet, opened from a friend's link `#/check/em-…`: opens and invites them to answer.
5. `families.json` missing or broken: the station still opens.

---

### Task 1: Reading the catalogue
**Files:** create `tools/families/erasmus.mjs`, `tools/families.mjs`, `tools/families/erasmus.json` (reviewed by hand), `public/data/families.json`; modify `package.json`; test `tests/family.test.js`

**Produces:**
- `readPage(html) → [{ project, name, short, url }]`, `readChoices(html, part) → [[value, name]]`, `readCount(html) → number`
- `build(rows, facets, hand, today) → rides[]`; ride = `{ id: 'em-<project>', name, ar, short, url, fields, countries, months, year, majors, deadline?, from?: { quote, src } }`
- `families.json` = `{ updated, families: [{ id: 'erasmus-mundus', source, rides }] }`

- [x] Tests: reads a two-card page fixture, unescapes `&#039;`, turns `http:` into `https:` only when hand data says it works, skips a card without a project number; `build` keeps a hand date, drops a date whose quote is null, falls back to majors from fields when a project is not in the hand file; a page that parses to fewer than half of last time's rides throws.
- [x] Run, see them fail, implement, run, commit "Reads the EU's list of joint master's".

### Task 2: Rides as programmes, and who they suit
**Files:** create `public/js/core/family.js`; modify `public/js/core/browse.js`; test `tests/family.test.js`, `tests/browse.test.js`

**Produces:**
- `expand(programmes, families) → rides[]`, each a programme with `of: 'erasmus-mundus'`, `countries: [..]`, `majors`, `sources.own`, `sources.dates`
- `suits(ride, card) → 2 | 1 | 0` (its background, open to all, neither)
- `lineOf(results, filters, card) → { fit: results[], rest: results[], shut: results[] }`, each closing first, dated before undated

- [x] Tests: a final-year electrical engineer gets `ask` and never `on` from an untouched ride; a first-year gets `no` with the year to come back; after both confirms it is `on`; a ride chosen by the EU in 2022 or earlier asks whether scholarships are left for 2027 ("at least 4 editions"); past date is `shut`; `applyFilters` with `countries: ['IT']` keeps rides with Italy; broken input to `expand` gives `[]`.
- [x] Run, fail, implement, run, commit.

### Task 3: The line on screen
**Files:** create `public/js/ui/line.js`; modify `context.js`, `station.js`, `checkpoint.js`, `talk.js`, `app.js`, `app.css`; test `tests/line.test.js`, `tests/screens.test.js`

**Produces:** route `#/line/<id>`; `lineCard(c, line)`, `linePage(c)`, `lineList(c)`; `c.lines = [{ id, programme, result, rides }]`; ui state `line: { all: false, country: '', text: '', shown: 8 }`

- [x] Tests: the station shows one line and no `#/check/em-` card outside it; the number on it equals the rows on its page; `c.results` holds a ride only when it is saved, hidden, compared or opened; every ride's checkpoint draws for every made-up student in both languages without `undefined`; the line folds under "not your route" for a first-year.
- [x] Run, fail, implement, run, look at it at 360 px and 1280 px in both languages, day and night, commit.

### Task 4: Keeping it true, and going online
**Files:** create `.github/workflows/families.yml`; modify `tools/check-data.mjs`, `tools/site.mjs` (front page counts), `README.md`, spec (real numbers)

- [x] Weekly robot: reads the catalogue slowly, opens each page a date came from, and drops a date whose sentence is gone. The daily robot publishes it the next morning.
- [x] Full tests, build, push, check the live pages.

## Self-review
Spec order 1 is covered. Later families reuse `expand` with their own reader.
