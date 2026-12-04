// Balance simulator for the latest version (v2). `--v1` runs the v1 sim.
// Bots see what the player sees: reported data until they audit.
// Usage: node tools/sim.mjs [runs] [--v1]
if (process.argv.includes("--v1")) {
  process.argv = process.argv.filter((a) => a !== "--v1");
  await import("./sim-v1.mjs");
  process.exit(0);
}
const { newGame, currentCard, choicesFor, choose, nextWeek, requestFor } = await import("../v2/js/state.js");
const { visibleFacts, isShaky } = await import("../v2/js/truth.js");
const { PAGE_BY_ID } = await import("../v2/data/pages.js");

const RUNS = Number(process.argv[2] || 1000);
const enabled = (ch, k) => ch.find((x) => x.key === k && x.enabled);
function first(ch, prefs) {
  for (const k of prefs) if (enabled(ch, k)) return k;
  return ch.find((x) => x.enabled).key;
}

function other(s, card, ch) {
  if (card.kind === "request") {
    const r = requestFor(card);
    if (r.risk) return "decline";
    if (r.declineRisk && enabled(ch, "accept")) return "accept";
    return s.mood[card.ref] <= 0 && r.cost <= 4 ? first(ch, ["accept", "decline"]) : "decline";
  }
  if (card.kind === "problem") return first(ch, ["fix", "ignore"]);
  if (card.kind === "surprise") return first(ch, ch.map((c) => c.key)); // first affordable option is the "careful" one
  return ch[0].key;
}

// A sensible player who believes the card.
function sensible(s, card, ch, f) {
  const keep = f.required || f.visits >= 800 || f.priority === "Critical" && f.visits >= 200;
  if (!keep) return first(ch, f.inbound > 20 ? ["redirect", "sunset", "phase2"] : ["sunset", "redirect", "phase2"]);
  const big = f.visits >= 5000;
  if (f.required || big || (f.complexity === "high" && f.visits >= 2000)) {
    const pagesLeft = s.stack.filter((c) => c.kind === "page").length;
    const cost = ch.find((c) => c.key === "rebuild").hours;
    if (s.hours - cost >= pagesLeft * 1.5) return first(ch, ["rebuild", "template", "phase2"]);
    return f.complexity === "high" ? "phase2" : first(ch, ["template", "phase2"]);
  }
  if (f.complexity === "high") return "phase2";
  return first(ch, ["template", "phase2"]);
}

const STRATEGIES = {
  "template-all": (s, card, ch) => card.kind === "page" ? first(ch, ["template", "phase2"]) : card.kind === "request" ? first(ch, ["accept", "decline"]) : other(s, card, ch),
  "rebuild-all": (s, card, ch) => card.kind === "page" ? first(ch, ["rebuild", "template", "phase2"]) : card.kind === "request" ? "decline" : other(s, card, ch),
  random: (s, card, ch) => { const ok = ch.filter((c) => c.enabled); return ok[Math.floor(Math.random() * ok.length)].key; },
  trusting: (s, card, ch) => card.kind === "page" ? sensible(s, card, ch, visibleFacts(s, card.ref)) : other(s, card, ch),
  auditor: (s, card, ch) => {
    if (card.kind !== "page") return other(s, card, ch);
    const f = visibleFacts(s, card.ref);
    const plan = sensible(s, card, ch, f);
    if (!f.audited && enabled(ch, "audit") && s.hours >= 6) {
      const src = f.src;
      // Audit when a shaky field is the one driving an expensive or risky call.
      const shakyVisits = isShaky(src.visits), shakyReq = isShaky(src.required), shakyLen = isShaky(src.complexity), shakyLinks = isShaky(src.inbound);
      const upd = PAGE_BY_ID[card.ref].updated; // the last-updated date is always true
      const odd = shakyVisits && ((f.visits >= 5000 && upd < "2021") || (f.visits < 800 && upd >= "2024"));
      if (plan === "rebuild" && (odd || (shakyLen && f.complexity !== "high"))) return "audit";
      if ((plan === "sunset" || plan === "redirect") && (shakyReq || shakyLinks || odd)) return "audit";
      if (plan === "template" && shakyLen && f.visits >= 2000) return "audit";
    }
    return plan;
  },
};

function play(strategy, seed) {
  const s = newGame(seed);
  let guard = 0;
  while (s.screen !== "launch" && guard++ < 5000) {
    if (s.screen === "weekEnd") { nextWeek(s); continue; }
    const card = currentCard(s);
    const ch = choicesFor(s, card);
    const key = strategy(s, card, ch);
    if (!choose(s, key)) throw new Error(`choice rejected: ${key} on ${card.kind}:${card.ref}`);
  }
  if (s.screen !== "launch") throw new Error("run did not finish");
  return s.result;
}

const pct = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];
for (const [name, strat] of Object.entries(STRATEGIES)) {
  const res = [];
  for (let i = 0; i < RUNS; i++) res.push(play(strat, 1000 + i));
  const scores = res.map((r) => r.score).sort((a, b) => a - b);
  const grades = {};
  for (const r of res) grades[r.grade] = (grades[r.grade] || 0) + 1;
  const avg = (f) => (res.reduce((n, r) => n + f(r), 0) / res.length).toFixed(2);
  console.log(`${name.padEnd(13)} mean ${avg((r) => r.score).padStart(6)}  p10 ${pct(scores, .1)}  p50 ${pct(scores, .5)}  p90 ${pct(scores, .9)}  ` +
    `Q ${avg((r) => r.quality)} C ${avg((r) => r.coverage)} G ${avg((r) => r.goodwill)} pen ${avg((r) => r.penalties)} news ${avg((r) => r.news)} audits ${avg((r) => r.audits)}  ` +
    Object.entries(grades).sort().map(([g, n]) => `${g}:${n}`).join(" "));
}
