# Cutover

A mobile-friendly browser card game about a university website migration.

An office comedy first, a website migration second. A documentary crew follows the two-person web team at **Central State University** (fictional) through the 4 weeks before the new website launches. You meet your coworkers, then each card is a page from the old site, a request from a coworker, or a bit of office life (the fridge, a reply-all, cake in the conference room). For a page you choose: **Rebuild it properly**, **Quick copy-paste**, **Delete it** or **Leave it for later**. Every choice costs hours, and a yes to one person can cost you with another. After key choices a coworker talks to the camera. On launch day you see what your choices caused, everyone gives a last word to the camera, and a report card explains your grade in plain words.

A run takes about 6 minutes. Everything in the game is fictional: the university, people, offices, vendors and numbers.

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
| `v4/` | **Latest.** Office comedy in a deadpan mockumentary style. Type your name, then meet the cast: you, Kit (your teammate), Dusty, Brenda and Theo, each with a plain-words job, an office trait and a line. Talking heads after key choices. Requests are real tradeoffs: helping one person can annoy another, a yes can lead to a bigger ask, and extra work lands on Kit, whose mood counts. Office-life cards replace surprises. The header scrolls with the page so it never covers a card. |
| `v3/` | Archived. Redesigned for people who have never worked on a website: 4 weeks of 4 cards, plain-language page cards (what it is, who uses it, the owner's claim, an optional 1-hour check), three recurring people with two-step stories, two surprises, a launch-day reveal of what your choices caused, and a report card with three graded categories and tips. Bright, modern look. No clock. |
| `v2/` | Archived. The data lies (source tags, Audit), a 2-minute real-time clock per week (Relaxed mode turns it off), five recurring people with moods, grudges and escalating request chains, loud consequences (email threads, broken-page screenshots, news stories, social posts) that favor the week before launch, and 8 surprise cards. |
| `v1/` | MVP: 8 weeks, 60 pages, 15 stakeholder requests, 15 events, delayed consequences, launch report, local high scores. |

To start a new version, copy the latest folder (`cp -r v4 v5`), then in the copy:

1. Change the storage namespace in `v5/js/storage.js` (`cutover.v5.`) so saves never collide.
2. Update the version label in `v5/index.html`.
3. Add a row to the table in the root `index.html`.

## Saving

Progress autosaves to `localStorage` after every decision, and reopening the page resumes on the exact card (v2 also saves the clock every few seconds). Keys are namespaced per version (`cutover.v1.*` through `cutover.v4.*`), each with `save`, `scores` (top 5) and `prefs`. v4's `prefs` also remembers your name and whether you've seen the introductions.

## Deploy (GitHub Pages)

Pages deploys straight from the development branch. Nothing is merged to `main`.

1. Repo **Settings → Pages**.
2. **Source:** Deploy from a branch.
3. **Branch:** `claude/loving-knuth-gu278x`, folder **/ (root)**. Save.

Every push to that branch redeploys. The site is at `https://<user>.github.io/cutover/`, with each version at `/cutover/v1/`, `/cutover/v2/` and so on. All paths are relative, so the `/cutover/` subpath works. `.nojekyll` makes Pages serve the files as-is.

## Editing content

All text and numbers are in plain data files, so you can edit them without touching game logic. For v4:

| File | What's in it |
|---|---|
| `v4/data/people.js` | The cast: the "meet your coworkers" intros, Dusty's, Brenda's and Theo's two-step requests (with who each answer pleases or annoys, the visible hint and the talking head), Kit, and everyone's closing lines |
| `v4/data/office.js` | The seven office-life cards (each run draws 2) and what each option does |
| `v4/data/pages.js` | The 24-page pool (each run draws 8), owners' claims, launch-day scenes, and the page talking heads (`talk` on cast-owned pages, `PAGE_TALK` for Theo and Kit) |
| `v4/data/text.js` | Button labels, coach tips and the How to play text |
| `v4/js/config.js` | Every tunable number: hours, costs, how often claims are wrong, score weights, grade cutoffs, how many page talking heads Kit gets |

Writing rules for v4: traits come from the job and ordinary office life, never gender, race or ethnicity; game text uses names, never gendered pronouns; `{name}` is the player's name; `[pause]` in a talking head renders as a stage direction. Launch-day emails never list the sender in their own Cc line (`ccList` in `v4/js/ui.js`). The Sexual Misconduct & Equity Policy page is flagged `serious` and only ever gets plain, joke-free scenes and talking heads.

## Balance check

`tools/sim.mjs` plays seeded runs of the latest version with several bot strategies and prints the score spread. Bots see what a player sees (the visit numbers and the owner's claim) until they check. Run it after changing numbers:

```bash
node tools/sim.mjs 1000
```

Add `--v3`, `--v2` or `--v1` to run an older version's simulator.

Grade cutoffs are fixed school-style (A 90, B 80, C 70, D 60) and are not moved to hit targets. Results at v4 (1,000 runs each). "Careful pages" checks when the numbers and the owner disagree; "reads people" gives the best answer to each request and office card:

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
