// Builds each week's stack of cards.
import { CONFIG } from "./config.js";
import { randInt, shuffle } from "./rng.js";
import { dueProblems, problemLabel } from "./consequences.js";
import { drawEvent } from "./events.js";
import { dueRequests, changeMood, grudgeText } from "./characters.js";
import { SURPRISES } from "../data/surprises.js";
import { PAGE_BY_ID } from "../data/pages.js";

export const SURPRISE_BY_ID = Object.fromEntries(SURPRISES.map((x) => [x.id, x]));

// Pick which surprises appear this run, and when.
export function planSurprises(s) {
  const [lo, hi] = CONFIG.surprisesPerRun;
  const n = randInt(s, lo, hi);
  const picks = shuffle(s, SURPRISES).slice(0, n + 1); // one spare in case a gate fails
  s.surprisePlan = picks.map((x) => ({ id: x.id, week: randInt(s, x.minWeek, x.maxWeek), used: false }));
  s.surpriseTarget = n;
}

function surpriseReady(s, sp) {
  const def = SURPRISE_BY_ID[sp.id];
  if (def.requires === "sunset") {
    const hit = Object.entries(s.decisions).find(([id, d]) => d.action === "sunset" && PAGE_BY_ID[id].keep);
    if (!hit) return false;
    s.surpriseCtx = { ...(s.surpriseCtx || {}), sunsetTitle: PAGE_BY_ID[hit[0]].title, sunsetPath: PAGE_BY_ID[hit[0]].path };
  }
  return true;
}

export function buildStack(s, week) {
  const card = (c) => ({ uid: s.serial++, ...c });

  const pages = s.deck.splice(0, CONFIG.pagesPerWeek).map((id) => card({ kind: "page", ref: id }));
  const requests = dueRequests(s, week, CONFIG.maxRequestsPerWeek)
    .map((c) => card({ kind: "request", ref: c, step: s.chains[c].step }));

  const surprises = [];
  const shown = s.surprisePlan.filter((x) => x.used).length;
  for (const sp of s.surprisePlan) {
    if (sp.used || sp.week > week || shown + surprises.length >= s.surpriseTarget) continue;
    if (!surpriseReady(s, sp)) { sp.week = week + 1; continue; }
    sp.used = true;
    surprises.push(card({ kind: "surprise", ref: sp.id }));
  }

  let stack = shuffle(s, [...pages, ...requests, ...surprises]);
  const home = stack.findIndex((c) => c.ref === "home");
  if (home > 0) stack.unshift(stack.splice(home, 1)[0]);

  const ev = drawEvent(s, week);
  if (ev) stack.splice(randInt(s, 0, Math.min(2, stack.length)), 0, card(ev));

  // Problems arrive mid-week as interrupts, not at the top of the pile.
  const [lo, hi] = CONFIG.interruptSlot;
  for (const p of dueProblems(s, week)) {
    p.status = "queued";
    if (p.type === "compliance") changeMood(s, "compliance", -2, grudgeText("compliance", problemLabel(p)));
    const at = Math.min(stack.length, randInt(s, lo, hi));
    stack.splice(at, 0, card({ kind: "problem", ref: p.uid, interrupt: !p.seen }));
  }
  return stack;
}
