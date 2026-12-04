// Delayed consequences: bad calls schedule problems for later weeks.
// Major problems prefer to land in weeks 7–8. When a problem lands it
// interrupts play with a loud artifact, then becomes a fix-or-ignore ticket.
import { CONFIG } from "./config.js";
import { random, randInt } from "./rng.js";
import { PAGE_BY_ID } from "../data/pages.js";
import { PROBLEMS, MAJOR } from "../data/artifacts.js";

export function schedule(s, type, data = {}) {
  const def = CONFIG.problems[type];
  const [lo, hi] = def.delay;
  let due = s.week + randInt(s, lo, hi);
  if (data.due) due = data.due;
  else if (MAJOR.has(type) && s.week < 7 && random(s) < CONFIG.lateBias) due = Math.max(due, randInt(s, 7, CONFIG.weeks));
  due = Math.max(due, s.week + (lo === 0 ? 0 : 1));
  let penalty = def.penalty;
  if (type === "broken_links" && data.pageId && PAGE_BY_ID[data.pageId].inbound >= def.bigInbound) penalty = def.bigPenalty;
  const n = PROBLEMS[type].artifacts.length;
  s.problems.push({
    uid: s.serial++,
    type,
    pageId: data.pageId || null,
    targetId: data.targetId || null,
    label: data.label || null,          // e.g. surprise title, or original problem for news
    dueWeek: due,
    status: "pending",                  // pending | queued | fixed | ignored
    penalty,
    fix: def.fix,
    artifact: randInt(s, 0, n - 1),
    major: MAJOR.has(type),
  });
}

function hasOpen(s, type, pageId) {
  return s.problems.some((p) => p.type === type && p.pageId === pageId && p.status !== "fixed");
}

const GONE = ["redirect", "sunset"];

export function onPageDecision(s, page, action) {
  if (action === "sunset") {
    if (page.inbound > 0) schedule(s, "broken_links", { pageId: page.id });
    if (page.required) schedule(s, "compliance", { pageId: page.id });
  }
  if (action === "redirect") {
    if (page.required) schedule(s, "compliance", { pageId: page.id });
    if (page.parent && GONE.includes(s.decisions[page.parent]?.action) && !hasOpen(s, "chain", page.id)) {
      schedule(s, "chain", { pageId: page.id, targetId: page.parent });
    }
  }
  if (action === "template" && page.required && page.complexity === "high") {
    schedule(s, "audit", { pageId: page.id });
  }
  if (GONE.includes(action)) {
    for (const [id, d] of Object.entries(s.decisions)) {
      if (d.action === "redirect" && PAGE_BY_ID[id]?.parent === page.id && !hasOpen(s, "chain", id)) {
        schedule(s, "chain", { pageId: id, targetId: page.id });
      }
    }
  }
}

export function onFix(s, problem) {
  const d = problem.pageId && s.decisions[problem.pageId];
  if (problem.type === "compliance" && d) { d.action = "template"; d.restored = true; }
  if (problem.type === "audit" && d) d.remediated = true;
}

// Ignoring a major problem can bring it back as a news story in launch week.
export function onIgnore(s, problem) {
  if (!problem.major || problem.type === "news") return;
  if (random(s) < CONFIG.resurfaceChance) {
    schedule(s, "news", { label: problemLabel(problem), due: Math.max(CONFIG.weeks, s.week + 1) });
  }
}

export function problemLabel(p) {
  if (p.label) return p.label;
  if (p.pageId) return PAGE_BY_ID[p.pageId].title;
  return PROBLEMS[p.type].title;
}

export function dueProblems(s, week) {
  return s.problems.filter((p) => p.status === "pending" && p.dueWeek <= week);
}
