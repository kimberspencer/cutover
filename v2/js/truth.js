// What the card says vs. what is true. Built once per run from the seed.
import { CONFIG } from "./config.js";
import { random, randInt } from "./rng.js";
import { PAGES, PAGE_BY_ID, AUTHORED_LIES, truePriority } from "../data/pages.js";

export const SOURCES = {
  visits:     { solid: "Analytics", shaky: ["Analytics (tag broken since 2022)", "Owner estimate"] },
  inbound:    { solid: "Crawl Nov 2026", shaky: ["Crawl 2019"] },
  required:   { solid: "Legal register", shaky: ["Owner says"] },
  complexity: { solid: "Preview", shaky: ["Owner says"] },
};
const LEVELS = ["low", "med", "high"];
const REQ_TYPES = ["Policy", "Accreditation", "Accessibility"];

export function isShaky(src) {
  return !Object.values(SOURCES).some((s) => s.solid === src);
}

function lieValue(s, field, page) {
  switch (field) {
    case "visits": {
      const f = randInt(s, 8, 25);
      const up = page.keep ? random(s) < 0.3 : random(s) < 0.85; // junk looks popular; real pages look dead
      return Math.max(3, Math.round(up ? page.visits * f : page.visits / f));
    }
    case "inbound":
      return random(s) < 0.75 ? Math.round(page.inbound * random(s) * 0.1) : page.inbound * randInt(s, 3, 6) + randInt(s, 5, 40);
    case "required":
      return page.required ? null : REQ_TYPES[randInt(s, 0, 2)];
    case "complexity":
      return LEVELS.filter((l) => l !== page.complexity)[randInt(s, 0, 1)];
  }
}

export function buildReported(s) {
  const out = {};
  for (const page of PAGES) {
    const a = AUTHORED_LIES[page.id] || {};
    const r = { src: {} };
    for (const field of Object.keys(SOURCES)) {
      const shaky = random(s) < CONFIG.sourceOdds[field];
      const src = a.src?.[field] || (shaky ? SOURCES[field].shaky[randInt(s, 0, SOURCES[field].shaky.length - 1)] : SOURCES[field].solid);
      r.src[field] = src;
      if (field in a) { r[field] = a[field]; continue; }
      const lies = random(s) < (isShaky(src) ? CONFIG.lie.shaky : CONFIG.lie.solid);
      r[field] = lies ? lieValue(s, field, page) : page[field];
    }
    // Owners are hopeful. When they're wrong, it's usually upward.
    const tp = truePriority(page);
    if ("priority" in a) r.priority = a.priority;
    else if (random(s) < CONFIG.lie.ownerPriority) r.priority = tp === "Critical" ? (random(s) < 0.5 ? "Normal" : "Can go") : "Critical";
    else r.priority = tp;
    out[page.id] = r;
  }
  return out;
}

// The facts the player currently sees (truth after an audit).
export function visibleFacts(s, id) {
  const page = PAGE_BY_ID[id];
  const r = s.reported[id];
  if (s.audited[id]) {
    return { visits: page.visits, inbound: page.inbound, required: page.required, complexity: page.complexity, priority: truePriority(page), audited: true, src: r.src };
  }
  return { ...r, audited: false };
}

// Field-by-field comparison for the audit reveal.
export function discrepancies(s, id) {
  const page = PAGE_BY_ID[id];
  const r = s.reported[id];
  const diff = {};
  for (const f of ["visits", "inbound", "required", "complexity"]) if (r[f] !== page[f]) diff[f] = r[f];
  if (r.priority !== truePriority(page)) diff.priority = r.priority;
  return diff;
}
