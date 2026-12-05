// The launch score, worked out from the list of decisions alone, so the report
// can replay any decision the other way and say what it would have changed.
import { CONFIG, gradeFor } from "./config.js";
import { PAGE_BY_ID, kindOf } from "../data/pages.js";
import { PEOPLE, PEOPLE_IDS } from "../data/people.js";
import { OFFICE_BY_ID } from "../data/office.js";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function isJunk(p) { return kindOf(p) === "junk"; }
export function pageWeight(p) { return Math.max(p.use, 1) * (p.required ? CONFIG.requiredWeight : 1); }
export function pageQuality(p, choice) {
  if (choice === "copy") return p.big ? CONFIG.quality.copyBig : CONFIG.quality.copy;
  return CONFIG.quality[choice];
}
// The answer or option a request or office decision picked.
export function optionOf(d) {
  return d.kind === "person" ? PEOPLE[d.who].steps[d.step][d.choice] : OFFICE_BY_ID[d.id].options[d.choice];
}

const missing = (choice) => choice === "delete" || choice === "later";

// What a decision does to people's moods, in order.
function moodEffects(d) {
  if (d.kind === "person") return PEOPLE[d.who].steps[d.step][d.choice].mood || {};
  if (d.kind === "office") return OFFICE_BY_ID[d.id].options[d.choice].mood || {};
  const p = PAGE_BY_ID[d.id];
  const fx = {};
  if (p.who) fx[p.who] = d.choice === "rebuild" ? 1 : missing(d.choice) ? -1 : 0;
  if (p.required && missing(d.choice)) fx.theo = (fx.theo || 0) - 1;
  return fx;
}

export function moodsFrom(decisions) {
  const m = Object.fromEntries(PEOPLE_IDS.map((id) => [id, 0]));
  for (const d of decisions) {
    for (const [who, v] of Object.entries(moodEffects(d))) m[who] = clamp(m[who] + v, CONFIG.mood.min, CONFIG.mood.max);
  }
  return m;
}

export function computeScore(decisions, extra = {}) {
  let wSum = 0, qSum = 0, legal = 0, damage = 0;
  const junk = [];
  const stats = { rebuilt: 0, copied: 0, rough: 0, missingImportant: 0, important: 0, junk: 0, junkCleared: 0, legalPages: [], damageFrom: [], yes: 0, asks: 0, yesCost: 0 };

  for (const d of decisions) {
    if (d.kind === "page") {
      const p = PAGE_BY_ID[d.id];
      if (isJunk(p)) {
        junk.push(CONFIG.cleanup[d.choice]);
        stats.junk++;
        if (d.choice === "delete") stats.junkCleared++;
        continue;
      }
      const w = pageWeight(p);
      wSum += w;
      qSum += w * pageQuality(p, d.choice);
      stats.important++;
      if (d.choice === "rebuild") stats.rebuilt++;
      if (d.choice === "copy") { stats.copied++; if (p.big) stats.rough++; }
      if (missing(d.choice)) stats.missingImportant++;
      if (p.required && missing(d.choice)) { legal++; stats.legalPages.push(`${p.title} missing`); }
    } else {
      const fx = optionOf(d);
      legal += fx.legal || 0;
      if (fx.legal) stats.legalPages.push(fx.legalNote);
      damage += fx.damage || 0;
      if (fx.damage) stats.damageFrom.push(d.kind === "person" ? `saying ${d.choice} to ${PEOPLE[d.who].short}'s "${PEOPLE[d.who].steps[d.step].title}"` : `"${OFFICE_BY_ID[d.id].options[d.choice].label}"`);
      // A yes that left someone worse off.
      if (d.kind === "person" && d.choice === "yes" && Object.values(fx.mood || {}).some((v) => v < 0)) stats.yesCost++;
      if (d.kind === "person") { stats.asks++; if (d.choice === "yes") stats.yes++; }
    }
  }

  const moods = moodsFrom(decisions);
  const pagesRaw = (wSum ? (100 * qSum) / wSum : 100) - CONFIG.legalHit * legal - damage;
  const pages = clamp(pagesRaw, 0, 100);
  const cleanup = junk.length ? (100 * junk.reduce((a, b) => a + b, 0)) / junk.length : 100;
  const people = (100 * PEOPLE_IDS.reduce((n, id) => n + (moods[id] - CONFIG.mood.min) / (CONFIG.mood.max - CONFIG.mood.min), 0)) / PEOPLE_IDS.length;
  const W = CONFIG.weights;
  const total = W.pages * pages + W.cleanup * cleanup + W.people * people;
  // Unfloored, so "what would have helped" still counts below zero.
  const raw = W.pages * pagesRaw + W.cleanup * cleanup + W.people * people;
  const score = Math.round(total);
  return {
    score, exact: total, raw, grade: gradeFor(score),
    parts: {
      pages: { score: Math.round(pages), grade: gradeFor(pages) },
      cleanup: { score: Math.round(cleanup), grade: gradeFor(cleanup) },
      people: { score: Math.round(people), grade: gradeFor(people) },
    },
    legal, damage, moods, stats, ...extra,
  };
}

/* ---------- replaying a decision the other way ---------- */

function alternatives(d) {
  if (d.kind === "page") return ["rebuild", "copy", "delete", "later"].filter((c) => c !== d.choice);
  if (d.kind === "person") return [d.choice === "yes" ? "no" : "yes"];
  return OFFICE_BY_ID[d.id].options.map((_, i) => i).filter((i) => i !== d.choice);
}

function swapped(decisions, i, choice) {
  const out = decisions.map((x) => ({ ...x }));
  out[i].choice = choice;
  // A different first answer means the follow-up request was the other one.
  const d = out[i];
  if (d.kind === "person" && d.step === 1) {
    const f = out.find((x) => x.kind === "person" && x.who === d.who && x.step !== 1);
    if (f) f.step = choice === "yes" ? "2a" : "2d";
  }
  return out;
}

export function costOf(d, choice) {
  if (d.kind === "page") {
    const p = PAGE_BY_ID[d.id];
    return choice === "rebuild" ? (p.big ? CONFIG.cost.rebuildBig : CONFIG.cost.rebuild) : CONFIG.cost[choice];
  }
  if (d.kind === "person") {
    const step = d.step;
    return choice === "yes" ? PEOPLE[d.who].steps[step].cost : 0;
  }
  return OFFICE_BY_ID[d.id].options[choice].cost;
}

// For each decision, the best other choice and how many points it would have added.
export function regrets(decisions) {
  const base = computeScore(decisions).raw;
  return decisions.map((d, i) => {
    let best = null;
    for (const c of alternatives(d)) {
      const delta = computeScore(swapped(decisions, i, c)).raw - base;
      if (!best || delta > best.delta) best = { choice: c, delta };
    }
    return { i, d, ...best };
  });
}
