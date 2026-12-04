// Balance simulator for the latest version (v3).
// Bots see what a player sees: the numbers and the owner's claim, until they check.
// Usage: node tools/sim.mjs [runs] [--v2 | --v1]
if (process.argv.includes("--v1") || process.argv.includes("--v2")) {
  const v = process.argv.includes("--v1") ? "v1" : "v2";
  process.argv = process.argv.filter((a) => a !== "--v1" && a !== "--v2");
  await import(`./sim-${v}.mjs`);
  process.exit(0);
}

const G = await import("../v3/js/state.js");
const { PAGE_BY_ID } = await import("../v3/data/pages.js");
const { regrets } = await import("../v3/js/scoring.js");

const RUNS = Number(process.argv[2] || 1000);
const ok = (ch, k) => ch.find((c) => c.key === k && c.enabled);
const firstOk = (ch, keys) => keys.find((k) => ok(ch, k)) || "later";

function pageByUse(ch, use, required) {
  if (required || use >= 2) return firstOk(ch, ["rebuild", "copy", "later"]);
  if (use === 1) return firstOk(ch, ["copy", "later"]);
  return firstOk(ch, ["delete", "later"]);
}

function others(s, card, ch, reserve) {
  if (card.kind === "person") return ch[0].enabled && s.hours - ch[0].hours >= reserve ? "yes" : "no";
  return ch[0].enabled ? "opt0" : "opt1";
}

const STRATEGIES = {
  "copy everything": (s, card, ch) => card.kind === "page" ? firstOk(ch, ["copy", "later"]) : others(s, card, ch, 0),
  "rebuild everything": (s, card, ch) => card.kind === "page" ? firstOk(ch, ["rebuild", "copy", "later"]) : others(s, card, ch, 0),
  "careful, trusts the numbers": (s, card, ch) => {
    if (card.kind !== "page") return others(s, card, ch, 3);
    const v = G.pageView(s, card.id);
    return pageByUse(ch, v.use, v.page.required);
  },
  "careful, checks mismatches": (s, card, ch) => {
    if (card.kind !== "page") return others(s, card, ch, 3);
    let v = G.pageView(s, card.id);
    if (v.disagree && G.canCheck(s, card)) return "check";
    return pageByUse(ch, v.use, v.page.required);
  },
  "perfect information": (s, card, ch) => {
    if (card.kind !== "page") return others(s, card, ch, 3);
    const p = PAGE_BY_ID[card.id];
    return pageByUse(ch, p.use, p.required);
  },
  random: (s, card, ch) => {
    const en = ch.filter((c) => c.enabled);
    return en[Math.floor(Math.random() * en.length)].key;
  },
};

function play(seed, strat) {
  const s = G.newGame(seed);
  let guard = 0;
  while (s.screen !== "reveal" && guard++ < 200) {
    if (s.screen === "weekEnd") { G.nextWeek(s); continue; }
    const card = G.currentCard(s);
    const key = strat(s, card, G.choicesFor(s, card));
    if (!G.choose(s, key)) throw new Error(`bad choice ${key}`);
  }
  return s;
}

const GRADES = ["A", "B", "C", "D", "F"];
console.log(`v3 · ${RUNS} runs per strategy\n`);
console.log("strategy".padEnd(30), "mean", " min", " max", "  pages clean people", "  " + GRADES.map((g) => g.padStart(4)).join(""), "  left");
for (const [name, strat] of Object.entries(STRATEGIES)) {
  const scores = [], parts = { pages: 0, cleanup: 0, people: 0 }, grades = {};
  let left = 0;
  for (let i = 0; i < RUNS; i++) {
    const s = play(1000 + i, strat);
    const r = s.result;
    scores.push(r.score);
    for (const k in parts) parts[k] += r.parts[k].score;
    grades[r.grade] = (grades[r.grade] || 0) + 1;
    left += s.hours;
  }
  const mean = scores.reduce((a, b) => a + b, 0) / RUNS;
  console.log(
    name.padEnd(30), mean.toFixed(1).padStart(4), String(Math.min(...scores)).padStart(4), String(Math.max(...scores)).padStart(4),
    "  " + ["pages", "cleanup", "people"].map((k) => (parts[k] / RUNS).toFixed(0).padStart(5)).join(" "),
    "  " + GRADES.map((g) => (((grades[g] || 0) / RUNS) * 100).toFixed(0).padStart(3) + "%").join(""),
    "  " + (left / RUNS).toFixed(1),
  );
}

// Sanity check: the report's "what would have done better" runs without error.
regrets(play(7, STRATEGIES.random).decisions);
