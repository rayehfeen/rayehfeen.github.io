# رايح فين؟ / Rayeh Feen

A free station for students: fill in one card, see which internships, degrees and volunteering you can really get, and which papers are missing.
Arabic and English. No accounts. The CV and the card stay on the student's device.

## See it on this computer
    npm start
Then open http://localhost:4173 (website) or http://localhost:4173/app/ (app).

## Change things
- **Name, public address, links:** `public/js/settings.js`, then `npm run build`. (The pictures in `public/icons` hold the old name and need drawing again.)
- **Opportunities:** `public/data/programmes.json`, then `npm run check-data` and `npm run build`. Every fact carries the sentence it came from; `check-data` opens the official pages and says which sentences are gone.
- **Lines of many (Erasmus Mundus):** `public/data/families.json`, written by `npm run families`. What was read by hand (Arabic names, majors, closing days with their sentences) is in `tools/families/erasmus.json`; `read` there is the day it was read. A new round starts in the middle of August: from then on last winter's days are ignored until the file is read again.
- **Check everything still works:** `npm test`

## Put it online (free, with a daily list)
Needs one free GitHub account and one public repository. After that nothing has to be done by hand.
1. Push this folder to the repository, on the branch `main`.
2. In the repository: Settings, Pages, Source: **GitHub Actions**. Then Actions, Station, Run workflow.
3. Write the address it prints into `url` in `public/js/settings.js`, then run `npm run build` and `npm run android`. From then on the phone app reads the day's lists from that address, and only from there.

- `.github/workflows/station.yml` runs every morning: reads the 69 lists, builds, tests, publishes. If a test fails, yesterday's site stays up and GitHub emails the owner.
- `.github/workflows/families.yml` runs on Sundays: reads the EU's list of joint master's slowly, drops a closing day whose sentence has gone from its page, and saves the list. The next morning's run publishes it.
- `.github/workflows/check.yml` runs on Mondays: opens the official pages and fails when a quoted sentence is gone.

### The built-in assistant (optional, needs a free Cloudflare account)
GitHub cannot run it, so without this step students get the ready emails and "copy to my own AI". Hosting the whole site on Cloudflare instead of GitHub brings it back:
1. `npx wrangler login`
2. `npx wrangler kv namespace create BOX`, then put the id it prints into `wrangler.jsonc`
3. `npx wrangler secret put SALT`, then type any long random text
4. `npx wrangler deploy`

### A private link for trying it
`node tools/claude-copy.mjs <empty folder>` makes a copy that works behind a private claude.ai link. No offline copy, saving files, printing or daily list there.

## Where things are
- `public/js/core` the rules, CV reader, letters, dates (tested in `tests`)
- `public/js/ui` the screens and words
- `worker` the assistant and wrong-answer reports
- `tools` the website pages, offline copy, data checker, and the daily collector (`npm run collect`, lists in `tools/fresh/sources.mjs`)
- `.github/workflows` the robot that does it all every morning

## The Android file

`npm run android` packs `public/` into `android/rayeh-feen.apk`. It needs a JDK, one Android platform and its build tools in `../android-tools` (folders `jdk`, `platform`, `build-tools`), or set `ANDROID_TOOLS`.

- `android/java` shows the packed pages and gives them the phone's reminders, files, printing and back button. `public/js/ui/device.js` is the other side.
- The signing key is in `android-tools/key` and never in this folder's history. Keep a safe copy: a phone only accepts an update signed with the same key.
- The lists inside are the ones from the day it was packed. Once `url` is set, it swaps them for the site's newer ones when there is internet.
