# Cutover

A mobile-friendly browser card game about a university website migration.

You run the web team at **Central State University** (fictional). The new CMS launches in 8 weeks, no matter what. Every page on the old site arrives as a card, showing traffic, last updated date, owner, inbound links and whether it holds required content. For each one you decide: **Rebuild**, **Template**, **Redirect**, **Sunset** or **Phase 2**. The team has 40 hours a week. Stakeholders send must-haves, random events eat time, and bad calls come back weeks later as tickets.

At launch you get a grade. It weighs the quality of the pages that matter against coverage, cleanup, goodwill and open tickets. A few strong pages beat facelifting everything.

Everything in the game is fictional: the university, people, offices, vendors and numbers.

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
| `v2/` | **Latest.** The data lies (source tags, Audit), a 2-minute real-time clock per week (Relaxed mode turns it off), five recurring people with moods, grudges and escalating request chains, loud consequences (email threads, broken-page screenshots, news stories, social posts) that favor the week before launch, and 8 surprise cards. |
| `v1/` | MVP: 8 weeks, 60 pages, 15 stakeholder requests, 15 events, delayed consequences, launch report, local high scores. |

To start a new version, copy the latest folder (`cp -r v2 v3`), then in the copy:

1. Change the storage namespace in `v3/js/storage.js` (`cutover.v3.`) so saves never collide.
2. Update the version labels in `v3/index.html` and the share text in `v3/js/scoring.js`.
3. Add a row to the table in the root `index.html`.

## Saving

Progress autosaves to `localStorage` after every decision, and reopening the page resumes on the exact card (v2 also saves the clock every few seconds). Keys are namespaced per version: `cutover.v1.*` and `cutover.v2.*`, each with `save`, `scores` (top 5) and `prefs` (orientation done, Relaxed mode).

## Deploy (GitHub Pages)

Pages deploys straight from the development branch. Nothing is merged to `main`.

1. Repo **Settings → Pages**.
2. **Source:** Deploy from a branch.
3. **Branch:** `claude/loving-knuth-gu278x`, folder **/ (root)**. Save.

Every push to that branch redeploys. The site is at `https://<user>.github.io/cutover/`, with each version at `/cutover/v1/`, `/cutover/v2/` and so on. All paths are relative, so the `/cutover/` subpath works. `.nojekyll` makes Pages serve the files as-is.

## Editing content

All text and numbers are in plain data files, so you can edit them without touching game logic. For v2:

| File | What's in it |
|---|---|
| `v2/data/pages.js` | The 60-page inventory, plus `AUTHORED_LIES`: what certain cards always claim |
| `v2/data/characters.js` | The five recurring people (traits, thank-yous, grudge lines) and their 3-step request chains |
| `v2/data/artifacts.js` | Every problem ticket and its loud artifacts (email threads, screenshots, news, social posts) |
| `v2/data/surprises.js` | Surprise cards and what each option does |
| `v2/data/events.js` | Random events and the escalation event |
| `v2/data/text.js` | Action feedback, orientation, launch memo |
| `v2/js/config.js` | Every tunable number: hours, audit cost, lie rates, clock length, penalties, grade cutoffs |

v1 has the same layout, with `stakeholders.js` in place of `characters.js`, `artifacts.js` and `surprises.js`.

## Balance check

`tools/sim.mjs` plays seeded runs of the latest version with several bot strategies and prints the score spread. Bots see what a player sees: the reported data, until they audit. The clock isn't simulated. Run it after changing numbers:

```bash
node tools/sim.mjs 1000
```

Add `--v1` to run the v1 simulator instead.

Results at v2 (1,000 runs each):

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
