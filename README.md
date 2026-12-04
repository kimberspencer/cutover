# Cutover

A mobile-friendly browser card game about a university website migration.

**Central State University** (fictional) is moving its whole website to a new system. Launch is in 4 weeks and your small team can't move everything. Each card is a page from the old site, a request from one of three people, or a surprise. For a page you choose: **Rebuild it properly**, **Quick copy-paste**, **Delete it** or **Leave it for later**. Every choice costs hours. On launch day you see what your choices caused, then a report card explains your grade in plain words.

A run takes about 5 minutes. Everything in the game is fictional: the university, people, offices, vendors and numbers.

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
| `v3/` | **Latest.** Redesigned for people who have never worked on a website: 4 weeks of 4 cards, plain-language page cards (what it is, who uses it, the owner's claim, an optional 1-hour check), three recurring people with two-step stories, two surprises, a launch-day reveal of what your choices caused, and a report card with three graded categories and tips. Bright, modern look. No clock. |
| `v2/` | Archived. The data lies (source tags, Audit), a 2-minute real-time clock per week (Relaxed mode turns it off), five recurring people with moods, grudges and escalating request chains, loud consequences (email threads, broken-page screenshots, news stories, social posts) that favor the week before launch, and 8 surprise cards. |
| `v1/` | MVP: 8 weeks, 60 pages, 15 stakeholder requests, 15 events, delayed consequences, launch report, local high scores. |

To start a new version, copy the latest folder (`cp -r v3 v4`), then in the copy:

1. Change the storage namespace in `v4/js/storage.js` (`cutover.v4.`) so saves never collide.
2. Update the version label in `v4/index.html`.
3. Add a row to the table in the root `index.html`.

## Saving

Progress autosaves to `localStorage` after every decision, and reopening the page resumes on the exact card (v2 also saves the clock every few seconds). Keys are namespaced per version (`cutover.v1.*`, `cutover.v2.*`, `cutover.v3.*`), each with `save`, `scores` (top 5) and `prefs`.

## Deploy (GitHub Pages)

Pages deploys straight from the development branch. Nothing is merged to `main`.

1. Repo **Settings → Pages**.
2. **Source:** Deploy from a branch.
3. **Branch:** `claude/loving-knuth-gu278x`, folder **/ (root)**. Save.

Every push to that branch redeploys. The site is at `https://<user>.github.io/cutover/`, with each version at `/cutover/v1/`, `/cutover/v2/` and so on. All paths are relative, so the `/cutover/` subpath works. `.nojekyll` makes Pages serve the files as-is.

## Editing content

All text and numbers are in plain data files, so you can edit them without touching game logic. For v3:

| File | What's in it |
|---|---|
| `v3/data/pages.js` | The 24-page pool (each run draws 8), with each owner's claims and the launch-day scenes for each page |
| `v3/data/people.js` | Dusty, Brenda and Theo: their two-step requests, mood changes and scenes |
| `v3/data/surprises.js` | The five surprises and what each option does |
| `v3/data/text.js` | Button labels, coach tips and the How to play text |
| `v3/js/config.js` | Every tunable number: hours, costs, how often claims are wrong, score weights, grade cutoffs |

Launch-day emails never list the sender in their own Cc line (`ccList` in `v3/js/ui.js`). The Sexual Misconduct & Equity Policy page is flagged `serious` and only ever gets plain, joke-free scenes.

## Balance check

`tools/sim.mjs` plays seeded runs of the latest version with several bot strategies and prints the score spread. Bots see what a player sees (the visit numbers and the owner's claim) until they check. Run it after changing numbers:

```bash
node tools/sim.mjs 1000
```

Add `--v2` or `--v1` to run an older version's simulator.

v3 grade cutoffs are fixed school-style (A 90, B 80, C 70, D 60) and are not moved to hit targets; hours and costs are tuned instead. Results at v3 (1,000 runs each):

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
