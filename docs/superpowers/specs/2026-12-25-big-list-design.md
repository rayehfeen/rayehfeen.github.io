# The big list: design (waiting for the owner's OK)

**What the owner said:** the list is very thin; it must beat anyone who tried this before, volunteering included, and still not overwhelm; it should steer the student. Official catalogues first; look at social media too, because it sometimes names sources; an optional sign-in for more personal suggestions.

**What it is for (my reading):** a student should stop needing ten channels, because everything they can really get is here, already checked against their papers.

## Where we stand (25 December 2026)
45 checked programmes and 593 daily ads. The ads lean on the USA and on company internships; almost no PhDs, and no volunteering.

## Approaches
1. **Official catalogues, one checked rulebook per family (chosen by the owner).** Slower per source, but every ride can be judged against the student's card.
2. Every job ad in Europe: fast and huge, mostly jobs that need a work permit the students do not have.
3. Students send opportunities: best for local things, but needs an audience and someone to check. Comes later.

## How it works
- **A family** = one set of rules, papers and costs, read once and quoted sentence by sentence, plus its list of rides (name, city, subject, deadline, official link). A ride may override a rule. New file `public/data/families.json`, same rule format as `programmes.json`, judged by the same `check.js`.
- **On screen a family is one line, not 200 cards:** "Erasmus line: 18 rides suit you". It opens to the rides that fit the card. The front of the station still shows three rides to start with.
- **Three honest labels:** *checked* (we read the rules), *from the source* (official feed, rules not read by us), and nothing else. What we only heard about on social media is never shown.
- A ride leaves the list when its source drops it or its deadline passes. If a source fails, its last list stays for 7 days and then goes.
- `npm run check-data` also covers families: every rule needs its sentence and page.

## Sources, in building order
Counted on 25 December 2026 with one polite request each, after reading robots.txt.

| # | Source | What is in it | How |
|---|---|---|---|
| 1 | Erasmus Mundus catalogue | **done:** 200 master's in 63 countries, 139 with a closing day read on their own page; 132 surely have scholarships this round, 55 have to be asked | family; EU reuse licence |
| 2 | Max Planck research schools (IMPRS) | about 50 PhD schools | family; each school's own page checked for language, dates, papers |
| 3 | Sweden's job service (open API) | 267 matches for "doktorand" | daily feed, PhD filter |
| 4 | Norway, Jobbnorge (open API) | about 180 research posts, PhD and postdoc, of 1,638 | daily feed, PhD filter |
| 5 | Netherlands, AcademicTransfer | 461 university jobs, PhDs among them | daily, first pages only |
| 6 | INSPIRE (physics, open API) | 380 open jobs, 34 for PhD | daily feed |
| 7 | Max Planck news feed, Inria | 30 newest; 122 jobs | daily feed |
| 8 | SALTO youth training calendar | 58 open trainings; Egypt may join some, and some pay travel | daily, newest page only (its robot rules close the other pages) |
| 9 | Archaeology digs list (AIA) | about 200 digs; some charge | family per dig type; the fee is always shown |
| 10 | Devpost | 52 open hackathons, most online | daily feed |
| 11 | Government scholarships open to Egypt | Stipendium Hungaricum, MEXT, GKS, Chevening, Fulbright Egypt, Eiffel, China, Switzerland and others | read by hand, one by one; only those whose own page names Egypt |
| 12 | Egypt itself | DEPI, ITI, NTI, Sawiris, STDF, the ministry's missions | by hand; no feeds |

**Expected:** past 1,000 new rides, and a better mix: PhDs, funded master's, youth trips and digs instead of more American ads. The real number is written here after the build, not promised.

**Waiting:** DAAD (its site is down after a cyberattack), European Youth Portal (back 4 January 2027), ReliefWeb (needs a name they approve).
**Link only, never read by the robot:** LinkedIn, EURAXESS, FindAPhD, Reddit, UNDP, UN Volunteers.
**Never link:** workcamps.info (now a betting page), aiesec.org.eg.
**Left out:** the 5,147-entry American internship list. It is nearly all USA and Canada and would drown the rest.

## Social media: a radar, not a source
- **Bluesky and Mastodon** let programs read public posts. A daily search ("PhD position", "summer school", "MSCA doctoral network", "research internship") collects **only the links**. A link counts when it leads to a university, institute or organisation, not to a shortener or an ad site. The ride is made from that official page. No post text, names or accounts are kept.
- **Telegram, Facebook, Instagram, TikTok, LinkedIn:** no robot; their rules do not allow it, or do not clearly allow it. They are read by a person, and used to learn about organisations we miss. A Telegram channel's owner could invite a bot of ours later; that is the allowed way.

## More personal, without an account
The station learns on the phone from what the student saves, hides, opens and sends: subjects, places and kinds move up or down, inside what the rules already allow. Each suggestion says why ("because you saved two in Austria"), and one button forgets it all. A hidden kind never disappears completely, so nobody gets stuck in a bubble.

## Sign-in (built after the list, needs the owner once)
- **What it adds:** the same card on phone and laptop, and nothing lost with a lost phone. Suggestions are just as good without it.
- **How:** "Continue with Google", and the card is saved in a private corner of the **student's own Google Drive** (`drive.appdata`). We run no database and never receive the card.
- **Why not our own accounts:** Egypt's data protection rules have applied in full since about 1 November 2026: a licence for whoever keeps personal data, another for sending it abroad, guardian consent under 15, and large fines. A free student project should hold nothing. A lawyer should confirm this before launch.
- **Limits:** Google refuses sign-in inside TikTok's and Instagram's own browsers, so there the button says "open in your browser". The Android app must open the phone's browser for it.
- **From the owner:** a free Google developer project, created and accepted by them.
- The privacy page changes with it: today it says answers never leave the device.

## Not goals
Ordinary jobs, anything that asks for money to apply, copying other sites' lists or texts, a feed to scroll for hours.
**It fails if** a student is sent to something their passport was never allowed in, or if the first screen feels busier than today.

## Order
1. Families and the Erasmus line. 2. PhD feeds. 3. Youth trips, digs, hackathons. 4. Government scholarships and Egypt. 5. Radar. 6. Learning on the phone. 7. Sign-in.
Each step goes online by itself when its tests pass.
