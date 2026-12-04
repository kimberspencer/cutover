// Balance simulator: plays many seeded runs per strategy, prints grade spread.
// Usage: node tools/sim.mjs [runs] --v1
import { newGame, currentCard, choicesFor, choose, nextWeek, REQUEST_BY_ID, problemByUid } from "../v1/js/state.js";
import { PAGE_BY_ID } from "../v1/data/pages.js";

const RUNS = Number(process.argv[2] || 1000);

function firstEnabled(ch, prefs) {
  for (const k of prefs) { const c = ch.find((x) => x.key === k && x.enabled); if (c) return k; }
  return ch.find((x) => x.enabled).key;
}

const STRATEGIES = {
  "template-all": (s, card, ch) => {
    if (card.kind === "page") return firstEnabled(ch, ["template", "phase2"]);
    if (card.kind === "request") return firstEnabled(ch, ["accept", "decline"]);
    if (card.kind === "problem") return firstEnabled(ch, ["fix", "ignore"]);
    return ch[0].key;
  },
  "rebuild-all": (s, card, ch) => {
    if (card.kind === "page") return firstEnabled(ch, ["rebuild", "template", "phase2"]);
    if (card.kind === "request") return "decline";
    if (card.kind === "problem") return firstEnabled(ch, ["fix", "ignore"]);
    return ch[0].key;
  },
  "sunset-all": (s, card, ch) => {
    if (card.kind === "page") return firstEnabled(ch, ["sunset", "phase2"]);
    if (card.kind === "request") return "decline";
    if (card.kind === "problem") return "ignore";
    return ch[0].key;
  },
  random: (s, card, ch) => {
    const ok = ch.filter((c) => c.enabled);
    return ok[Math.floor(Math.random() * ok.length)].key;
  },
  "good-player": (s, card, ch) => {
    if (card.kind === "page") {
      const p = PAGE_BY_ID[card.ref];
      if (!p.keep) return firstEnabled(ch, p.inbound > 20 ? ["redirect", "sunset", "phase2"] : ["sunset", "redirect", "phase2"]);
      const big = p.visits >= 5000;
      if (p.required || big || p.complexity === "high" && p.visits >= 2000) {
        // Keep some budget for the rest of the stack.
        const pagesLeft = s.stack.filter((c) => c.kind === "page").length;
        const cost = ch.find((c) => c.key === "rebuild").hours;
        if (s.hours - cost >= pagesLeft * 1.5) return firstEnabled(ch, ["rebuild", "template", "phase2"]);
        return p.complexity === "high" ? firstEnabled(ch, ["phase2"]) : firstEnabled(ch, ["template", "phase2"]);
      }
      if (p.complexity === "high") return firstEnabled(ch, ["phase2"]);
      return firstEnabled(ch, ["template", "phase2"]);
    }
    if (card.kind === "request") {
      const r = REQUEST_BY_ID[card.ref];
      if (r.risk || r.cost > 4) return "decline";
      return s.goodwill[r.office] <= 0 ? firstEnabled(ch, ["accept", "decline"]) : "decline";
    }
    if (card.kind === "problem") return firstEnabled(ch, ["fix", "ignore"]);
    return ch[0].key;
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
    `Q ${avg((r) => r.quality)} C ${avg((r) => r.coverage)} G ${avg((r) => r.goodwill)} pen ${avg((r) => r.penalties)}  ` +
    Object.entries(grades).sort().map(([g, n]) => `${g}:${n}`).join(" "));
}
