// Balance simulator for the latest version (v6).
// Bots see what a player sees: the numbers and the owner's claim, until they check.
// Usage: node tools/sim.mjs [runs] [--v5 | --v4 | --v3 | --v2 | --v1]
for (const v of ["v1", "v2", "v3", "v4", "v5"]) {
  if (process.argv.includes(`--${v}`)) {
    process.argv = process.argv.filter((a) => a !== `--${v}`);
    await import(`./sim-${v}.mjs`);
    process.exit(0);
  }
}

const G = await import("../v6/js/state.js");
const { PAGE_BY_ID } = await import("../v6/data/pages.js");
const { regrets } = await import("../v6/js/scoring.js");

const RUNS = Number(process.argv[2] || 1000);
const ok = (ch, k) => ch.find((c) => c.key === k && c.enabled);
const firstOk = (ch, keys) => keys.find((k) => ok(ch, k)) || "later";

function pageByUse(ch, use, required) {
  if (required || use >= 2) return firstOk(ch, ["rebuild", "copy", "later"]);
  if (use === 1) return firstOk(ch, ["copy", "later"]);
  return firstOk(ch, ["delete", "later"]);
}

// Page play for the bots that care about people: check mismatches, then go by use.
function carefulPage(s, card, ch) {
  const v = G.pageView(s, card.id);
  if (v.disagree && G.canCheck(s, card)) return "check";
  return pageByUse(ch, v.use, v.page.required);
}

// Requests and office cards.
const freeOption = (ch) => ch.filter((c) => c.hours === 0).at(-1)?.key || ch.at(-1).key;
const yesAll = (s, card, ch) => card.kind === "person" ? (ok(ch, "yes") ? "yes" : "no") : (ch[0].enabled ? "opt0" : freeOption(ch));
const noAll = (s, card, ch) => card.kind === "person" ? "no" : freeOption(ch);

// Someone who reads people well: the best answer to each request, judged by hand.
const READS = { 1: { dusty: "no", brenda: "yes", theo: "yes" }, "2a": { dusty: "no", brenda: "no", theo: "no" }, "2d": { dusty: "yes", brenda: "yes", theo: "yes" } };
const OFFICE_PICK = { fridge: 0, cake: 0, signup: 0, meeting: 2, replyall: 0, calendar: 0, vendor: 0 };
function readsPeople(s, card, ch) {
  if (card.kind === "person") {
    const want = READS[G.personStep(s, card).key][card.who];
    return want === "yes" && !ok(ch, "yes") ? "no" : want;
  }
  const k = `opt${OFFICE_PICK[card.id]}`;
  return ok(ch, k) ? k : freeOption(ch);
}

const STRATEGIES = {
  "copy everything, yes to all": (s, card, ch) => card.kind === "page" ? firstOk(ch, ["copy", "later"]) : yesAll(s, card, ch),
  "rebuild everything, yes to all": (s, card, ch) => card.kind === "page" ? firstOk(ch, ["rebuild", "copy", "later"]) : yesAll(s, card, ch),
  "careful pages, yes to all": (s, card, ch) => card.kind === "page" ? carefulPage(s, card, ch) : yesAll(s, card, ch),
  "careful pages, no to all": (s, card, ch) => card.kind === "page" ? carefulPage(s, card, ch) : noAll(s, card, ch),
  "careful pages, reads people": (s, card, ch) => card.kind === "page" ? carefulPage(s, card, ch) : readsPeople(s, card, ch),
  "perfect pages, reads people": (s, card, ch) => {
    if (card.kind !== "page") return readsPeople(s, card, ch);
    const p = PAGE_BY_ID[card.id];
    return pageByUse(ch, p.use, p.required);
  },
  random: (s, card, ch) => {
    const en = ch.filter((c) => c.enabled);
    return en[Math.floor(Math.random() * en.length)].key;
  },
};

function play(seed, strat) {
  const s = G.newGame(seed, { name: "Sim" });
  let guard = 0;
  while (s.screen !== "closing" && guard++ < 300) {
    if (s.screen === "talk") { G.endTalk(s); continue; }
    if (s.screen === "weekEnd") { G.nextWeek(s); continue; }
    const card = G.currentCard(s);
    const key = strat(s, card, G.choicesFor(s, card));
    if (!G.choose(s, key)) throw new Error(`bad choice ${key}`);
  }
  return s;
}

const GRADES = ["A", "B", "C", "D", "F"];
console.log(`v6 · ${RUNS} runs per strategy\n`);
console.log("strategy".padEnd(32), "mean", " min", " max", "  pages clean people", "  " + GRADES.map((g) => g.padStart(4)).join(""), "  left  talks");
for (const [name, strat] of Object.entries(STRATEGIES)) {
  const scores = [], parts = { pages: 0, cleanup: 0, people: 0 }, grades = {};
  let left = 0, talks = 0;
  for (let i = 0; i < RUNS; i++) {
    const s = play(1000 + i, strat);
    const r = s.result;
    scores.push(r.score);
    for (const k in parts) parts[k] += r.parts[k].score;
    grades[r.grade] = (grades[r.grade] || 0) + 1;
    left += s.hours;
    talks += s.talks || 0;
  }
  const mean = scores.reduce((a, b) => a + b, 0) / RUNS;
  console.log(
    name.padEnd(32), mean.toFixed(1).padStart(4), String(Math.min(...scores)).padStart(4), String(Math.max(...scores)).padStart(4),
    "  " + ["pages", "cleanup", "people"].map((k) => (parts[k] / RUNS).toFixed(0).padStart(5)).join(" "),
    "  " + GRADES.map((g) => (((grades[g] || 0) / RUNS) * 100).toFixed(0).padStart(3) + "%").join(""),
    "  " + (left / RUNS).toFixed(1).padStart(4), "  " + (talks / RUNS).toFixed(1),
  );
}

// Sanity check: the report's "what would have done better" runs without error.
regrets(play(7, STRATEGIES.random).decisions);
