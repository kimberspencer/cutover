# Cutover

A mobile-friendly browser card game about a university website migration.

An office comedy first, a website migration second. A documentary crew follows the two-person web team at **Central State University** (fictional) through the 4 weeks before the new website launches. You meet your coworkers on one screen, then each card is a page from the old site, a request from a coworker, or a bit of office life (the fridge, a reply-all, cake in the conference room). For a page you choose: **Rebuild it properly**, **Quick copy-paste**, **Delete it** or **Leave it for later**. Every choice costs hours, shown as coffee cups that drain as you spend them, and a yes to one person can cost you with another. When someone's mood changes, their face bounces and a line says so. After key choices a coworker talks to the camera. On launch day you see what your choices caused, everyone gives a last word to the camera, and a report card explains your grade in plain words.

A run takes about 6 minutes. Everything in the game is fictional: the university, people, offices, vendors and numbers.

Designed and directed by Kim Hannush. Built with Claude Code over 6 iterations.

## Play

- Hosted: GitHub Pages (see below). The root page lists every version.
- Locally: from the repo root, run

```bash
python3 -m http.server 8000
```

then open <http://localhost:8000/>. ES modules won't load from `file://`, so open it through a server.

## Versions

Each version is a self-contained folder that stays playable forever:

| Folder | Notes |
|---|---|
| `v6/` | **Latest.** Built on one rule: don't make the player think. Three live grade bars (pages, coworkers, junk) and an "on track for" letter at the top move the moment you choose. Hours are a laptop battery ("8 of 12 hours"), and pressing or hovering a choice lights the cells it would use before they drain. Cost pills, narration lines and launch-day scenes are gone; request and office cards are one line. Desktop cast screen: you on top, coworkers in a 2x2 grid. Talking heads and mood words stay. |
| `v5/` | Archived. The whole cast on one screen, with your name field in your own row. Hours are a row of coffee cups that drain as you spend them (extra hours make a second row), and buttons show their cost in cups. Mood changes bounce the face and say it in words ("Theo didn't love that. Now annoyed."). No tip boxes: one line of guidance on the first card only. Plainer words ("Find out who's right"). Drier talking heads, and office chores spread across the cast. |
| `v4/` | Archived. Office comedy in a deadpan mockumentary style. Type your name, then meet the cast: you, Kit (your teammate), Dusty, Brenda and Theo, each with a plain-words job, an office trait and a line. Talking heads after key choices. Requests are real tradeoffs: helping one person can annoy another, a yes can lead to a bigger ask, and extra work lands on Kit, whose mood counts. Office-life cards replace surprises. The header scrolls with the page so it never covers a card. |
| `v3/` | Archived. Redesigned for people who have never worked on a website: 4 weeks of 4 cards, plain-language page cards (what it is, who uses it, the owner's claim, an optional 1-hour check), three recurring people with two-step stories, two surprises, a launch-day reveal of what your choices caused, and a report card with three graded categories and tips. Bright, modern look. No clock. |
| `v2/` | Archived. The data lies (source tags, Audit), a 2-minute real-time clock per week (Relaxed mode turns it off), five recurring people with moods, grudges and escalating request chains, loud consequences (email threads, broken-page screenshots, news stories, social posts) that favor the week before launch, and 8 surprise cards. |
| `v1/` | MVP: 8 weeks, 60 pages, 15 stakeholder requests, 15 events, delayed consequences, launch report, local high scores. |

To start a new version, copy the latest folder (`cp -r v6 v7`), then in the copy:

1. Change the storage namespace in `v7/js/storage.js` (`cutover.v7.`) so saves never collide.
2. Update the version label in `v7/index.html`.
3. Add a row to the table in the root `index.html`.

## Saving

Progress autosaves to `localStorage` after every decision, and reopening the page resumes on the exact card (v2 also saves the clock every few seconds). Keys are namespaced per version (`cutover.v1.*` through `cutover.v6.*`), each with `save`, `scores` (top 5) and `prefs`. From v4 on, `prefs` also remembers your name.

## Deploy (GitHub Pages)

Pages deploys straight from the development branch. Nothing is merged to `main`.

1. Repo **Settings → Pages**.
2. **Source:** Deploy from a branch.
3. **Branch:** `claude/loving-knuth-gu278x`, folder **/ (root)**. Save.

Every push to that branch redeploys. The site is at `https://<user>.github.io/cutover/`, with each version at `/cutover/v1/`, `/cutover/v2/` and so on. All paths are relative, so the `/cutover/` subpath works. `.nojekyll` makes Pages serve the files as-is.

## Editing content

All text and numbers are in plain data files, so you can edit them without touching game logic. For v6 (the same files as v5, under `v6/`; v6 doesn't show the launch-day scenes in `pages.js`):

| File | What's in it |
|---|---|
| `v5/data/people.js` | The cast: the "meet your coworkers" screen (a job and one line each), Dusty's, Brenda's and Theo's two-step requests (with who each answer pleases or annoys, the visible hint and the talking head), Kit, and everyone's closing lines |
| `v5/data/office.js` | The seven office-life cards (each run draws 2) and what each option does |
| `v5/data/pages.js` | The 24-page pool (each run draws 8), owners' claims, launch-day scenes, and the page talking heads (`talk` on cast-owned pages, `PAGE_TALK` for Theo and Kit) |
| `v5/data/text.js` | Button labels, the one line shown on the first card, and the How to play text |
| `v5/js/config.js` | Every tunable number: hours, costs, how often claims are wrong, score weights, grade cutoffs, how many page talking heads Kit gets |

Writing rules for v5: traits come from the job and ordinary office life, never gender, race or ethnicity; game text uses names, never gendered pronouns. Talking heads are dry: short, understated, no punchline, and no clause that explains the joke. `{name}` is the player's name; `[pause]` renders as a stage direction, and one at the very end of a line goes after the closing quote. Not every line needs one. Launch-day emails never list the sender in their own Cc line (`ccList` in `v5/js/ui.js`). The Sexual Misconduct & Equity Policy page is flagged `serious` and only ever gets plain, joke-free scenes and talking heads.

## Balance check

`tools/sim.mjs` plays seeded runs of the latest version with several bot strategies and prints the score spread. Bots see what a player sees (the visit numbers and the owner's claim) until they check. Run it after changing numbers:

```bash
node tools/sim.mjs 1000
```

Add `--v5`, `--v4`, `--v3`, `--v2` or `--v1` to run an older version's simulator.

v6 uses the same scoring as v5 and v4. Its live "on track for" letter is the score of the choices made so far. At the start of week 4 it matches the final grade about 71% of the time, and the final score is within about 7 points on average.

Grade cutoffs are fixed school-style (A 90, B 80, C 70, D 60) and are not moved to hit targets. v5 changed who asks for what, not the numbers, so results match v4 within a point. Results at v4 (1,000 runs each). "Careful pages" checks when the numbers and the owner disagree; "reads people" gives the best answer to each request and office card:

| Strategy | Mean score | People score | Typical grade |
|---|---|---|---|
| Careful pages, reads people | ~91 | ~82 | A, sometimes B |
| Careful pages, yes to everything | ~82 | ~67 | B/C |
| Careful pages, no to everything | ~63 | ~13 | D |
| Rebuild everything, yes to everything | ~62 | ~67 | C/D/F |
| Copy everything, yes to everything | ~43 | ~68 | F |
| Random | ~33 | ~44 | F |

In v3, saying yes to everything scored 100 for people. In v4 it scores about 67.

v3 grade cutoffs are fixed school-style (A 90, B 80, C 70, D 60) and are not moved to hit targets; hours and costs are tuned instead. Results at v3 (1,000 runs each, `--v3`):

| Strategy | Mean score | Typical grade |
|---|---|---|
| Quick-copy everything | ~51 | F |
| Rebuild everything | ~64 | D |
| Careful player who trusts the numbers | ~81 | B/C |
| Careful player who checks when the numbers and the owner disagree | ~87 | B, often A |
| Perfect information | ~90 | A |
| Random | ~31 | F |

Results at v2 (1,000 runs each, graded with v2's own cutoffs):

| Strategy | Mean score | Typical grade |
|---|---|---|
| Template everything | ~47 | D |
| Rebuild everything | ~52 | C/D |
| Careful player who trusts the card | ~58 | C |
| Careful player who audits suspicious cards | ~64 | B |
| Random | ~1 | F |

Results at v1 (1,000 runs each):

| Strategy | Mean score | Typical grade |
|---|---|---|
| Template everything | ~45 | D |
| Rebuild everything | ~61 | C |
| Careful player (rebuild what matters, clear the junk) | ~75 | B, sometimes A |
| Random | ~2 | F |
