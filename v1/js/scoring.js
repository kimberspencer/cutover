// Launch-day scoring, grade, post-mortem memo and share text.
import { CONFIG } from "./config.js";
import { PAGES, PAGE_BY_ID } from "../data/pages.js";
import { OFFICES } from "../data/stakeholders.js";
import { MEMO, PROBLEM_TEXT } from "../data/text.js";

const MIGRATED = ["rebuild", "template"];

export function weightOf(page) {
  return Math.pow(Math.max(page.visits, 1), CONFIG.trafficExponent) * (page.required ? CONFIG.requiredWeight : 1);
}

export function pageQuality(page, d) {
  const Q = CONFIG.quality;
  if (!d) return 0;
  switch (d.action) {
    case "rebuild": return Q.rebuild;
    case "template": {
      if (d.restored) return Q.restored;
      if (d.remediated) return Q.remediated;
      let q = Q.template[page.complexity];
      if (page.visits >= Q.templateBigVisits && page.complexity !== "low") q = Math.min(q, Q.templateBigCap);
      return q;
    }
    case "redirect": return page.required ? 0 : Q.redirect;
    default: return 0;
  }
}

function requiredOk(page, d) {
  if (!d) return false;
  if (d.action === "rebuild") return true;
  if (d.action === "template") return d.restored || d.remediated || page.complexity !== "high";
  return false;
}

export function gradeFor(score) {
  return CONFIG.grades.find(([, min]) => score >= min)[0];
}

export function computeResult(s) {
  const dec = s.decisions;
  const keep = PAGES.filter((p) => p.keep);
  const junk = PAGES.filter((p) => !p.keep);
  const required = PAGES.filter((p) => p.required);
  const top20 = keep.slice().sort((a, b) => b.visits - a.visits).slice(0, 20);

  let wSum = 0, qSum = 0;
  for (const p of keep) { const w = weightOf(p); wSum += w; qSum += w * pageQuality(p, dec[p.id]); }
  const quality = qSum / wSum;

  const openCompliance = new Set(s.problems.filter((p) => p.type === "compliance" && p.status !== "fixed").map((p) => p.pageId));
  const reqShare = required.filter((p) => requiredOk(p, dec[p.id]) && !openCompliance.has(p.id)).length / required.length;
  const topShare = top20.filter((p) => MIGRATED.includes(dec[p.id]?.action)).length / top20.length;
  const junkShare = junk.filter((p) => ["redirect", "sunset"].includes(dec[p.id]?.action)).length / junk.length;
  const coverage = (reqShare + topShare + junkShare) / 3;

  const offices = Object.keys(OFFICES);
  const goodwill = offices.reduce((n, o) => n + Math.max(0, Math.min(1, (s.goodwill[o] + 3) / 5)), 0) / offices.length;

  const open = s.problems.filter((p) => p.status !== "fixed");
  const problemPenalty = open.reduce((n, p) => n + p.penalty, 0);
  const angry = offices.filter((o) => s.goodwill[o] <= CONFIG.escalateAt);
  const escalationPenalty = angry.length * CONFIG.score.escalationPenalty;
  const penalties = problemPenalty + escalationPenalty;

  const W = CONFIG.score;
  const qualityPts = W.quality * quality;
  const coveragePts = W.coverage * coverage;
  const goodwillPts = W.goodwill * goodwill;
  const score = Math.max(0, Math.min(100, Math.round(qualityPts + coveragePts + goodwillPts - penalties)));
  const grade = gradeFor(score);

  const counts = { rebuild: 0, template: 0, redirect: 0, sunset: 0, phase2: 0, unreviewed: 0 };
  for (const p of PAGES) counts[dec[p.id]?.action || "unreviewed"]++;
  const countType = (types) => open.filter((p) => types.includes(p.type)).length;

  return {
    score, grade,
    quality, coverage, goodwill, reqShare, topShare, junkShare,
    qualityPts, coveragePts, goodwillPts, problemPenalty, escalationPenalty, penalties,
    counts,
    openProblems: open.length,
    brokenLinks: countType(["broken_links"]),
    chains: countType(["chain"]),
    compliance: countType(["compliance", "audit"]),
    other: countType(["carousel_a11y", "applet_security", "social_a11y"]),
    angry,
    memo: buildMemo(s, grade, open, counts, angry),
  };
}

function fill(str, vars) {
  return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

function fmt(n) { return n.toLocaleString("en-US"); }

export function problemVars(p) {
  const page = p.pageId ? PAGE_BY_ID[p.pageId] : null;
  const target = p.targetId ? PAGE_BY_ID[p.targetId] : null;
  return {
    title: page?.title, path: page?.path, inbound: page ? fmt(page.inbound) : "",
    required: page?.required, target: target?.path, hops: "two redirects",
  };
}

function buildMemo(s, grade, open, counts, angry) {
  const lines = [];
  for (const p of open) {
    const post = p.status === "pending" && p.dueWeek > CONFIG.weeks;
    lines.push({ sev: p.penalty, text: fill(PROBLEM_TEXT[p.type].memo, problemVars(p)) + (post ? " " + MEMO.extra.postLaunch : "") });
  }
  for (const p of PAGES) {
    const a = s.decisions[p.id]?.action;
    if (!p.keep && a === "rebuild") {
      lines.push({ sev: 3, text: fill(MEMO.extra.rebuiltJunk, { hours: CONFIG.cost.rebuild[p.complexity], title: p.title, visits: fmt(p.visits) }) });
    }
    if (p.keep && p.visits >= 10000 && !MIGRATED.includes(a)) {
      lines.push({ sev: 5, text: fill(MEMO.extra.skippedBig, { title: p.title, visits: fmt(p.visits) }) });
    } else if (p.required && (!a || a === "phase2")) {
      lines.push({ sev: 4, text: fill(MEMO.extra.skippedRequired, { title: p.title, required: p.required }) });
    }
  }
  for (const o of angry) lines.push({ sev: 2, text: fill(MEMO.extra.escalated, { office: OFFICES[o].name }) });
  if (counts.unreviewed) lines.push({ sev: 1, text: fill(MEMO.extra.unreviewed, { count: counts.unreviewed }) });

  lines.sort((a, b) => b.sev - a.sev);
  const points = lines.slice(0, 3).map((l) => l.text);
  const praise = MEMO.praise.slice(0, Math.max(0, 2 - points.length));
  return {
    from: MEMO.from, subject: MEMO.subject,
    opening: MEMO.opening[grade], points, praise,
    closing: MEMO.closing[grade], signoff: MEMO.signoff,
  };
}

export function shareText(r, url) {
  const c = r.counts;
  return [
    `Cutover v1: Central State launch, Grade ${r.grade} (${r.score}/100)`,
    `${c.rebuild} rebuilt · ${c.template} templated · ${c.redirect} redirected · ${c.sunset} sunset · ${c.phase2 + c.unreviewed} Phase 2`,
    `${r.brokenLinks} broken-link reports · ${r.chains} redirect chains · ${r.compliance} compliance flags`,
    url,
  ].filter(Boolean).join("\n");
}
