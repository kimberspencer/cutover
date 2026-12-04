// Game state and rules. No DOM in here: the sim script runs this in Node.
import { CONFIG } from "./config.js";
import { shuffle, pick } from "./rng.js";
import { PAGES, PAGE_BY_ID } from "../data/pages.js";
import { OFFICES, REQUESTS } from "../data/stakeholders.js";
import { FEEDBACK, ACTION_INFO, PROBLEM_TEXT } from "../data/text.js";
import { buildStack } from "./deck.js";
import { onPageDecision, onFix, schedule } from "./consequences.js";
import { EVENT_BY_ID } from "./events.js";
import { computeResult } from "./scoring.js";

export const SCHEMA = 1;
export const REQUEST_BY_ID = Object.fromEntries(REQUESTS.map((r) => [r.id, r]));
const PAGE_ACTIONS = ["rebuild", "template", "redirect", "sunset", "phase2"];

export function newGame(seed) {
  const s = {
    schema: SCHEMA,
    seed,
    rng: seed | 0,
    serial: 1,
    screen: "week",
    week: 0,
    hours: 0,
    decisions: {},
    problems: [],
    goodwill: Object.fromEntries(Object.keys(OFFICES).map((o) => [o, CONFIG.startGoodwill])),
    escalated: {},
    eventsUsed: [],
    stack: [],
    weekLog: null,
    history: [],
    stats: { accepted: 0, declined: 0, eventHours: 0, bonusHours: 0, autoDeferred: 0 },
    last: null,
    result: null,
  };
  const ids = shuffle(s, PAGES.map((p) => p.id).filter((id) => id !== "home"));
  s.deck = ["home", ...ids];
  s.requestPool = shuffle(s, REQUESTS.map((r) => r.id));
  startWeek(s, 1);
  return s;
}

function startWeek(s, n) {
  s.week = n;
  s.hours = CONFIG.capacity;
  s.weekLog = { rebuild: 0, template: 0, redirect: 0, sunset: 0, phase2: 0, accepted: 0, declined: 0,
                fixed: 0, ignored: 0, hoursUsed: 0, eventHours: 0, autoDeferred: 0 };
  s.stack = [...(s.carry || []), ...buildStack(s, n)];
  s.carry = [];
  s.screen = "week";
}

export function currentCard(s) {
  return s.stack[0] || null;
}

export function problemByUid(s, uid) {
  return s.problems.find((p) => p.uid === uid);
}

export function pageCost(page, action) {
  const c = CONFIG.cost[action];
  return typeof c === "object" ? c[page.complexity] : c;
}

// What can the player do with this card? [{key, label, hours, enabled, reason}]
export function choicesFor(s, card) {
  if (!card) return [];
  if (card.kind === "page") {
    const page = PAGE_BY_ID[card.ref];
    return PAGE_ACTIONS.map((key) => {
      const hours = pageCost(page, key);
      let enabled = hours <= s.hours;
      let reason = enabled ? "" : "Not enough hours";
      if (page.id === "home" && (key === "redirect" || key === "sunset")) {
        enabled = false; reason = "You cannot do that to the homepage";
      }
      return { key, label: ACTION_INFO[key].label, hours, enabled, reason };
    });
  }
  if (card.kind === "request") {
    const r = REQUEST_BY_ID[card.ref];
    return [
      { key: "accept", label: "Accept", hours: r.cost, enabled: r.cost <= s.hours, reason: r.cost <= s.hours ? "" : "Not enough hours" },
      { key: "decline", label: "Decline", hours: 0, enabled: true },
    ];
  }
  if (card.kind === "problem") {
    const p = problemByUid(s, card.ref);
    const t = PROBLEM_TEXT[p.type];
    return [
      { key: "fix", label: t.fix, hours: p.fix, enabled: p.fix <= s.hours, reason: p.fix <= s.hours ? "" : "Not enough hours" },
      { key: "ignore", label: t.ignore, hours: 0, enabled: true },
    ];
  }
  if (card.kind === "event") {
    const ev = EVENT_BY_ID[card.ref];
    return ev.options.map((o, i) => ({ key: "opt" + i, label: o.label, hours: o.hours, enabled: true }));
  }
  return [];
}

function spend(s, h) {
  const used = Math.min(h, s.hours);
  s.hours = Math.max(0, s.hours - h);
  s.weekLog.hoursUsed += used;
  return used;
}

export function changeGoodwill(s, office, delta) {
  if (!office || !(office in s.goodwill)) return;
  s.goodwill[office] = Math.min(CONFIG.goodwillCap, s.goodwill[office] + delta);
}

function checkEscalations(s) {
  for (const [office, g] of Object.entries(s.goodwill)) {
    if (g <= CONFIG.escalateAt && !s.escalated[office]) {
      s.escalated[office] = s.week;
      s.stack.unshift({ uid: s.serial++, kind: "event", ref: "escalation", office });
    }
  }
}

function feedbackLine(s, key) {
  return pick(s, FEEDBACK[key]);
}

function decidePage(s, page, action) {
  spend(s, pageCost(page, action));
  s.decisions[page.id] = { action, week: s.week };
  s.weekLog[action]++;
  if (action === "rebuild") changeGoodwill(s, page.owner, 1);
  if (action === "phase2") changeGoodwill(s, page.owner, -1);
  if (action === "sunset" && page.visits >= 1000) changeGoodwill(s, page.owner, -1);
  onPageDecision(s, page, action);
}

// Resolve the top card with a choice key. Returns {stamp, message}.
export function choose(s, key) {
  const card = s.stack[0];
  if (!card) return null;
  const choice = choicesFor(s, card).find((c) => c.key === key);
  if (!choice || !choice.enabled) return null;
  s.stack.shift();
  let stamp = ACTION_INFO[key]?.stamp || "NOTED";
  let message;

  if (card.kind === "page") {
    decidePage(s, PAGE_BY_ID[card.ref], key);
    message = feedbackLine(s, key);
  } else if (card.kind === "request") {
    const r = REQUEST_BY_ID[card.ref];
    if (key === "accept") {
      spend(s, r.cost);
      changeGoodwill(s, r.office, r.gain);
      if (r.risk) schedule(s, r.risk);
      s.stats.accepted++; s.weekLog.accepted++;
    } else {
      changeGoodwill(s, r.office, -r.loss);
      s.stats.declined++; s.weekLog.declined++;
    }
    message = feedbackLine(s, key);
  } else if (card.kind === "problem") {
    const p = problemByUid(s, card.ref);
    if (key === "fix") {
      spend(s, p.fix);
      p.status = "fixed";
      onFix(s, p);
      s.weekLog.fixed++;
    } else {
      p.status = "ignored";
      s.weekLog.ignored++;
    }
    message = feedbackLine(s, key);
  } else if (card.kind === "event") {
    const ev = EVENT_BY_ID[card.ref];
    const opt = ev.options[Number(key.slice(3))];
    if (opt.hours > 0) {
      const used = spend(s, opt.hours);
      s.weekLog.eventHours += used;
      s.stats.eventHours += used;
    } else if (opt.hours < 0) {
      s.hours += -opt.hours;
      s.stats.bonusHours += -opt.hours;
    }
    for (const [o, d] of Object.entries(opt.goodwill || {})) changeGoodwill(s, o === "$office" ? card.office : o, d);
    stamp = opt.hours < 0 ? "BONUS" : "LOGGED";
    message = opt.note;
  }

  checkEscalations(s);
  s.last = { stamp, message, kind: card.kind, ref: card.ref };

  if (s.stack.length && s.hours <= 0) wrapWeek(s);
  else if (!s.stack.length) endWeek(s);
  return s.last;
}

// Out of hours: everything left is deferred, declined or carried over.
function wrapWeek(s) {
  for (const card of s.stack) {
    if (card.kind === "page") {
      decidePage(s, PAGE_BY_ID[card.ref], "phase2");
      s.weekLog.autoDeferred++;
      s.stats.autoDeferred++;
    } else if (card.kind === "request") {
      changeGoodwill(s, REQUEST_BY_ID[card.ref].office, -REQUEST_BY_ID[card.ref].loss);
      s.weekLog.declined++; s.stats.declined++;
    } else if (card.kind === "problem") {
      const p = problemByUid(s, card.ref);
      p.status = "pending";
      p.dueWeek = s.week + 1;
    }
  }
  s.stack = [];
  checkEscalations(s);
  // Escalations raised while out of hours land at the top of next week.
  s.carry = s.stack.filter((c) => c.kind === "event");
  s.stack = [];
  endWeek(s);
}

function endWeek(s) {
  s.history.push({ week: s.week, ...s.weekLog, hoursLeft: s.hours });
  s.screen = "weekEnd";
}

export function nextWeek(s) {
  if (s.screen !== "weekEnd") return;
  if (s.week >= CONFIG.weeks) {
    s.screen = "launch";
    s.result = computeResult(s);
  } else {
    startWeek(s, s.week + 1);
  }
}

export function pageStatus(s, id) {
  return s.decisions[id]?.action || null;
}
