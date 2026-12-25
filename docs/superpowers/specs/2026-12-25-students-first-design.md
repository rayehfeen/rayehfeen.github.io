# Students first: design (approved by the owner, 25 December 2026)

**What the owner asked for:** leave PhDs out for now. Volunteering, master's, internships, fellowships and research complete. The site easy, smooth and interactive. A student who gives a CV gets a personal opinion about each opportunity. Then a brand kit for social media. Later the same day: an optional sign-in, to see how many people care enough to sign in, and maybe a place where people share what they are doing and reply to each other ("if it is good, apply it").

**What it is for:** a student opens it, sees a short honest list of what suits them now, understands why, and comes back.

This replaces steps 2 to 7 of `2026-12-25-big-list-design.md`.

## Where we stand
- About 18 of 95 well-known programmes are in the list. No student exchange networks (IFMSA, IPSF, IAESTE), no Egyptian training grants (ITI, NTI, DEPI).
- For a third-year pharmacy student on a phone the station is 7.2 screens with 140 things to press. 2 rides are ready, 16 need a question.
- The daily ads called "for you" start with a journalism fellowship for that student.
- The CV fills in the card and nothing else.

## Approaches
1. **The opinion is written on the student's phone, from rules (chosen by the owner).** Free, works offline and in the Android app, and the CV never leaves the phone. Its sentences are ours, so they must stay varied and specific.
2. AI online: more natural, but it sends CVs out, needs an account and has a daily limit. Not now. "Copy to my own AI" stays.
3. For completeness: a checklist of names, each one settled, instead of a promise. "Complete" means no name on the checklist is unanswered.

## The parts
### 1. The checklist
`tools/data/checklist.json`: every known programme with one result: `in`, `not-egypt`, `closed`, `not-students`, `no-answer`, and the page that says so. `in` means it is in `programmes.json` with its sentences, like every other ride. The site shows the ones we checked and left out, with the reason, on one page.

### 2. Lines
Kinds: `internship` (training and internships, Egyptian training grants included), `research`, `masters`, `fellowship`, `volunteer`. `phd` stays in the data and is not shown: not on the front page, not in the questions, not in the daily ads. One switch in settings brings it back.

### 3. A shorter station
- At most 3 screens on a phone when it opens; long lists stay closed until asked for.
- An ad is "for you" only when its title or field touches the student's major, or it is open to every major and is a fellowship or scholarship. Otherwise it is under "all".

### 4. The conductor's opinion
- The CV reader also takes out, on the phone: skills, experience, projects, volunteering, research, awards, language scores. Kept with the card, on the phone, and deletable.
- Each opportunity says what it looks for (`wants`), read from its own page with the sentence.
- The opinion has four parts: is it worth it, lead with this, this is weak, do this first. It says "I do not know" when it does not. It never gives a chance in percent.
- Without a CV it speaks from the card and says what a CV would add.

### 5. What brings people back
- **Year map:** what opens for this student each year until graduation, and what to prepare now.
- **Share picture:** "ورقي ناقص" as a story-size picture, made on the phone.
- **With a friend:** a link that shows the rides that suit both. The link carries only the major, year and languages.

### 6. Sign-in, optional
- Google first. Nothing on the site needs it. It never blocks a screen and is never asked for before the student has seen their rides.
- It gives something: a seat in the café (below). The number of seats is the owner's measure of interest.
- Kept online: the sign-in itself (name, email) and the seat. Never the card, the papers or the CV.
- Needs a free Firebase project that only the owner can open. Until its details are in the settings, no sign-in button is shown.
- Egypt's data protection law applies to names and emails. The privacy page changes in the same step, and there is a button that deletes the account. A lawyer should look at it before it is advertised.

### 7. The café (قهوة الموقف)
**Is it a good idea?** Yes as a small moderated room, no as an open forum on day one. An empty room makes a site look dead, and students looking for a way abroad are the first target of fake agents.
- First stage: the café is "opening soon", and signing in takes a seat. It opens when 100 seats are taken.
- When open: a post belongs to an opportunity or to a topic, with replies. No private messages. No links or phone numbers in posts. New posts wait for the owner's OK. A report hides a post until it is looked at. 18 and over.

### 8. Brand kit
From the look the station already has: profile picture, covers for Facebook, X, YouTube and LinkedIn, story, post and video backgrounds, highlight covers, video opening and ending, and one page of rules.

## Not goals
Paid places in the list. Points and streaks that nag. Private messages. A chance of acceptance in percent.

**It fails if** the first screen feels busier than today, if an opinion could have been written for anyone, or if a sign-in stands between a student and the list.

## Order
Checklist and lines; shorter station; opinion; year map, picture, friend; sign-in and café; brand kit. Each goes online when its tests pass.
