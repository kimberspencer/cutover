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
| `v1/` | MVP: 8 weeks, 60 pages, 15 stakeholder requests, 15 events, delayed consequences, launch report, local high scores. |

To start a new version, copy the latest folder (`cp -r v1 v2`), then in the copy:

1. Change the storage namespace in `v2/js/storage.js` (`cutover.v2.`) so saves never collide.
2. Update the version labels in `v2/index.html` and the share text in `v2/js/scoring.js`.
3. Add a row to the table in the root `index.html`.

## Saving

Progress autosaves to `localStorage` after every decision, and reopening the page resumes on the exact card. Keys are namespaced per version: `cutover.v1.save`, `cutover.v1.scores` (top 5) and `cutover.v1.prefs` (orientation done).

## Deploy (GitHub Pages)

Pages deploys straight from the development branch. Nothing is merged to `main`.

1. Repo **Settings → Pages**.
2. **Source:** Deploy from a branch.
3. **Branch:** `claude/loving-knuth-gu278x`, folder **/ (root)**. Save.

Every push to that branch redeploys. The site is at `https://<user>.github.io/cutover/` and v1 at `/cutover/v1/`. All paths are relative, so the `/cutover/` subpath works. `.nojekyll` makes Pages serve the files as-is.

## Editing content

All text and numbers are in plain data files, so you can edit them without touching game logic:

| File | What's in it |
|---|---|
| `v1/data/pages.js` | The 60-page inventory (one row per page) |
| `v1/data/stakeholders.js` | Offices, contacts and request cards |
| `v1/data/events.js` | Random events and the escalation event |
| `v1/data/text.js` | Action feedback, ticket text, orientation, launch memo |
| `v1/js/config.js` | Every tunable number: hours, costs, quality, penalties, grade cutoffs |

## Balance check

`tools/sim.mjs` plays seeded runs with several bot strategies and prints the score spread. Run it after changing numbers:

```bash
node tools/sim.mjs 1000
```

Results at v1 (1,000 runs each):

| Strategy | Mean score | Typical grade |
|---|---|---|
| Template everything | ~45 | D |
| Rebuild everything | ~61 | C |
| Careful player (rebuild what matters, clear the junk) | ~75 | B, sometimes A |
| Random | ~2 | F |
