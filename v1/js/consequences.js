// Delayed consequences: bad calls schedule problem cards for later weeks.
// A problem's penalty counts at launch unless it was fixed.
import { CONFIG } from "./config.js";
import { randInt } from "./rng.js";
import { PAGE_BY_ID } from "../data/pages.js";

export function schedule(s, type, data = {}) {
  const def = CONFIG.problems[type];
  const [lo, hi] = def.delay;
  let penalty = def.penalty;
  if (type === "broken_links" && data.pageId && PAGE_BY_ID[data.pageId].inbound >= def.bigInbound) {
    penalty = def.bigPenalty;
  }
  s.problems.push({
    uid: s.serial++,
    type,
    pageId: data.pageId || null,
    targetId: data.targetId || null,
    dueWeek: s.week + randInt(s, lo, hi),
    status: "pending", // pending | queued | fixed | ignored
    penalty,
    fix: def.fix,
  });
}

function hasOpen(s, type, pageId) {
  return s.problems.some((p) => p.type === type && p.pageId === pageId && p.status !== "fixed");
}

function statusOf(s, id) {
  return s.decisions[id]?.action;
}

const GONE = ["redirect", "sunset"];

// Called after a page decision is recorded.
export function onPageDecision(s, page, action) {
  if (action === "sunset") {
    if (page.inbound > 0) schedule(s, "broken_links", { pageId: page.id });
    if (page.required) schedule(s, "compliance", { pageId: page.id });
  }
  if (action === "redirect") {
    if (page.required) schedule(s, "compliance", { pageId: page.id });
    if (page.parent && GONE.includes(statusOf(s, page.parent)) && !hasOpen(s, "chain", page.id)) {
      schedule(s, "chain", { pageId: page.id, targetId: page.parent });
    }
  }
  if (action === "template" && page.required && page.complexity === "high") {
    schedule(s, "audit", { pageId: page.id });
  }
  // Anything already redirected to this page now points into a chain.
  if (GONE.includes(action)) {
    for (const [id, d] of Object.entries(s.decisions)) {
      if (d.action === "redirect" && PAGE_BY_ID[id]?.parent === page.id && !hasOpen(s, "chain", id)) {
        schedule(s, "chain", { pageId: id, targetId: page.id });
      }
    }
  }
}

// Apply the effect of fixing a problem.
export function onFix(s, problem) {
  const d = problem.pageId && s.decisions[problem.pageId];
  if (problem.type === "compliance" && d) { d.action = "template"; d.restored = true; }
  if (problem.type === "audit" && d) d.remediated = true;
}

export function dueProblems(s, week) {
  return s.problems.filter((p) => p.status === "pending" && p.dueWeek <= week);
}

export function openProblems(s) {
  return s.problems.filter((p) => p.status !== "fixed");
}
