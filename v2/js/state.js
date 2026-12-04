// Game state and rules. No DOM in here: the sim script runs this in Node.
import { CONFIG } from "./config.js";
import { shuffle, pick, randInt } from "./rng.js";
import { PAGES, PAGE_BY_ID } from "../data/pages.js";
import { CHARACTERS } from "../data/characters.js";
import { PROBLEMS } from "../data/artifacts.js";
import { FEEDBACK, ACTION_INFO } from "../data/text.js";
import { buildStack, planSurprises, SURPRISE_BY_ID } from "./deck.js";
import { onPageDecision, onFix, onIgnore, schedule } from "./consequences.js";
import { EVENT_BY_ID } from "./events.js";
import { computeResult } from "./scoring.js";
import { buildReported, discrepancies } from "./truth.js";
import {
  initCharacters, patronOf, changeMood, grudgeText, chainStep, advanceChain, thanks, fill, shortNames, CHAR_IDS,
} from "./characters.js";

export const SCHEMA = 2;
const PAGE_ACTIONS = ["rebuild", "template", "redirect", "sunset", "phase2"];

export function newGame(seed, opts = {}) {
  const s = {
    schema: SCHEMA,
    seed,
    rng: seed | 0,
    serial: 1,
    relaxed: !!opts.relaxed,
    screen: "week",
    week: 0,
    hours: 0,
    hoursDebt: 0,
    clockMs: CONFIG.clockSeconds * 1000,
    decisions: {},
    audited: {},
    problems: [],
    eventsUsed: [],
    stack: [],
    carry: [],
    weekLog: null,
    history: [],
    memoNotes: [],
    stats: { accepted: 0, declined: 0, eventHours: 0, bonusHours: 0, autoDeferred: 0, audits: 0, liesCaught: 0, clockOuts: 0 },
    last: null,
    result: null,
  };
  s.reported = buildReported(s);
  initCharacters(s);
  planSurprises(s);
  const ids = shuffle(s, PAGES.map((p) => p.id).filter((id) => id !== "home"));
  s.deck = ["home", ...ids];
  startWeek(s, 1);
  return s;
}

function startWeek(s, n) {
  s.week = n;
  s.hours = Math.max(0, CONFIG.capacity - s.hoursDebt);
  s.weekLog = { rebuild: 0, template: 0, redirect: 0, sunset: 0, phase2: 0, accepted: 0, declined: 0, audits: 0,
                fixed: 0, ignored: 0, hoursUsed: 0, eventHours: 0, autoDeferred: 0, debt: s.hoursDebt, wrap: null };
  s.hoursDebt = 0;
  s.clockMs = CONFIG.clockSeconds * 1000;
  s.stack = [...s.carry, ...buildStack(s, n)];
  s.carry = [];
  s.screen = "week";
}

export const currentCard = (s) => s.stack[0] || null;
export const problemByUid = (s, uid) => s.problems.find((p) => p.uid === uid);

export function pageCost(page, action) {
  const c = CONFIG.cost[action];
  return typeof c === "object" ? c[page.complexity] : c;
}

export function estimateCost(s, page, action) {
  if (action !== "rebuild" || s.audited[page.id]) return pageCost(page, action);
  return CONFIG.cost.rebuild[s.reported[page.id].complexity];
}

export function requestFor(card) {
  return chainStep(card.ref, card.step);
}

const can = (s, h) => h <= s.hours;
const why = (ok) => (ok ? "" : "Not enough hours");

// [{key, label, hours, enabled, reason}]
export function choicesFor(s, card) {
  if (!card) return [];
  if (card.kind === "page") {
    const page = PAGE_BY_ID[card.ref];
    const out = [];
    const audited = !!s.audited[page.id];
    out.push({ key: "audit", label: audited ? "Audited" : "Audit", hours: audited ? null : CONFIG.auditCost,
               enabled: !audited && can(s, CONFIG.auditCost), reason: audited ? "Already audited" : why(can(s, CONFIG.auditCost)), secondary: true });
    for (const key of PAGE_ACTIONS) {
      // Rebuild cost is an estimate from the length you can see. The truth bills later.
      const hours = estimateCost(s, page, key);
      let enabled = can(s, hours);
      let reason = why(enabled);
      if (page.id === "home" && (key === "redirect" || key === "sunset")) { enabled = false; reason = "You cannot do that to the homepage"; }
      out.push({ key, label: ACTION_INFO[key].label, hours, enabled, reason });
    }
    return out;
  }
  if (card.kind === "request") {
    const r = requestFor(card);
    return [
      { key: "accept", label: "Accept", hours: r.cost, enabled: can(s, r.cost), reason: why(can(s, r.cost)) },
      { key: "decline", label: "Decline", hours: 0, enabled: true },
    ];
  }
  if (card.kind === "problem") {
    const p = problemByUid(s, card.ref);
    const t = PROBLEMS[p.type];
    return [
      { key: "fix", label: t.fix, hours: p.fix, enabled: can(s, p.fix), reason: why(can(s, p.fix)) },
      { key: "ignore", label: t.ignore, hours: 0, enabled: true },
    ];
  }
  if (card.kind === "event") {
    return EVENT_BY_ID[card.ref].options.map((o, i) => ({ key: "opt" + i, label: o.label, hours: o.hours, enabled: true }));
  }
  if (card.kind === "surprise") {
    return SURPRISE_BY_ID[card.ref].options.map((o, i) => ({ key: "opt" + i, label: o.label, hours: o.hours, enabled: can(s, o.hours), reason: why(can(s, o.hours)) }));
  }
  return [];
}

function spend(s, h) {
  const used = Math.min(h, s.hours);
  s.hours = Math.max(0, s.hours - h);
  s.weekLog.hoursUsed += used;
  return used;
}

function checkEscalations(s) {
  for (const c of CHAR_IDS) {
    if (s.mood[c] <= CONFIG.escalateAt && !s.escalated[c]) {
      s.escalated[c] = s.week;
      s.stack.unshift({ uid: s.serial++, kind: "event", ref: "escalation", char: c });
    }
  }
}

const textVars = (s) => ({ ...shortNames(), ...(s.surpriseCtx || {}) });

function decidePage(s, page, action, auto = false) {
  const est = estimateCost(s, page, action);
  const real = pageCost(page, action);
  spend(s, real);
  s.overrun = real > est ? real - est : 0;
  s.decisions[page.id] = { action, week: s.week, audited: !!s.audited[page.id] };
  s.weekLog[action]++;
  const c = patronOf(page);
  let line = null;
  if (c) {
    if (action === "rebuild") { changeMood(s, c, 1); line = `${CHARACTERS[c].short}: “${thanks(s, c)}”`; }
    else if (page.keep && (action === "phase2" || action === "sunset")) changeMood(s, c, -1, grudgeText(auto ? "phase2" : action, page.title));
    else if (page.keep && action === "redirect" && page.visits >= 2000) changeMood(s, c, -1, grudgeText("redirect", page.title));
  }
  onPageDecision(s, page, action);
  return line;
}

function applyMood(s, mood, card) {
  for (const [k, d] of Object.entries(mood || {})) changeMood(s, k === "$char" ? card.char : k, d, d < 0 ? (card.grudge || null) : null);
}

function applySurprise(s, def, opt, paid = true) {
  if (paid && opt.hours) spend(s, opt.hours);
  if (opt.nextWeekHours) s.hoursDebt += opt.nextWeekHours;
  for (const [c, d] of Object.entries(opt.mood || {})) changeMood(s, c, d, d < 0 ? opt.grudge?.[c] || grudgeText("surprise", def.title) : null);
  for (const [c, txt] of Object.entries(opt.grudge || {})) if (!(opt.mood || {})[c]) s.grudges[c].push({ week: s.week, text: txt });
  if (opt.problem) {
    const p = typeof opt.problem === "string" ? { type: opt.problem } : opt.problem;
    schedule(s, p.type, { label: def.title, due: p.delay ? s.week + randInt(s, p.delay[0], p.delay[1]) : undefined });
  }
  if (opt.checkStatement) {
    const d = s.decisions.a11ystmt?.action;
    if (d !== "rebuild" && d !== "template") schedule(s, "a11y_letter", { label: def.title });
  }
  for (const type of opt.fixOpen || []) {
    for (const p of s.problems) if (p.type === type && p.status !== "fixed") { p.status = "fixed"; onFix(s, p); }
  }
  if (opt.memo) s.memoNotes.push(opt.memo);
  return fill(opt.note, textVars(s));
}

// Resolve the top card with a choice key. Returns {stamp, message}.
export function choose(s, key) {
  const card = s.stack[0];
  if (!card) return null;
  const choice = choicesFor(s, card).find((c) => c.key === key);
  if (!choice || !choice.enabled) return null;

  // Auditing keeps the card on the table.
  if (card.kind === "page" && key === "audit") {
    spend(s, CONFIG.auditCost);
    s.audited[card.ref] = true;
    s.stats.audits++; s.weekLog.audits++;
    const n = Object.keys(discrepancies(s, card.ref)).length;
    if (n) s.stats.liesCaught++;
    s.last = { stamp: "AUDITED", message: n ? `Audit complete. ${n} field${n > 1 ? "s were" : " was"} wrong. Of course ${n > 1 ? "they were" : "it was"}.` : "Audit complete. Everything checks out. Suspicious, honestly.", kind: "audit", ref: card.ref };
    if (s.hours <= 0) wrapWeek(s, "hours");
    return s.last;
  }

  s.stack.shift();
  let stamp = ACTION_INFO[key]?.stamp || "NOTED";
  let message;

  if (card.kind === "page") {
    message = decidePage(s, PAGE_BY_ID[card.ref], key) || pick(s, FEEDBACK[key]);
    if (s.overrun) message = `It took ${pageCost(PAGE_BY_ID[card.ref], key)}h, not ${pageCost(PAGE_BY_ID[card.ref], key) - s.overrun}h. The page was longer than the owner said. ` + message;
  } else if (card.kind === "request") {
    const r = requestFor(card);
    const c = card.ref;
    if (key === "accept") {
      spend(s, r.cost);
      changeMood(s, c, r.gain);
      if (r.risk) schedule(s, r.risk, { label: r.title });
      s.stats.accepted++; s.weekLog.accepted++;
      message = `${CHARACTERS[c].short}: “${thanks(s, c)}”`;
    } else {
      changeMood(s, c, -r.loss, grudgeText("decline", r.title));
      if (r.declineRisk) schedule(s, r.declineRisk, { label: r.title });
      s.stats.declined++; s.weekLog.declined++;
      message = pick(s, FEEDBACK.decline);
    }
    advanceChain(s, c, key === "accept");
  } else if (card.kind === "problem") {
    const p = problemByUid(s, card.ref);
    p.seen = true;
    if (key === "fix") { spend(s, p.fix); p.status = "fixed"; onFix(s, p); s.weekLog.fixed++; }
    else { p.status = "ignored"; onIgnore(s, p); s.weekLog.ignored++; }
    message = pick(s, FEEDBACK[key]);
  } else if (card.kind === "event") {
    const opt = EVENT_BY_ID[card.ref].options[Number(key.slice(3))];
    if (opt.hours > 0) { const used = spend(s, opt.hours); s.weekLog.eventHours += used; s.stats.eventHours += used; }
    else if (opt.hours < 0) { s.hours += -opt.hours; s.stats.bonusHours += -opt.hours; }
    applyMood(s, opt.mood, { ...card, grudge: card.ref === "deancall" ? "you let my call go to voicemail" : null });
    stamp = opt.hours < 0 ? "BONUS" : "LOGGED";
    message = opt.note;
  } else if (card.kind === "surprise") {
    const def = SURPRISE_BY_ID[card.ref];
    message = applySurprise(s, def, def.options[Number(key.slice(3))]);
    stamp = "DECIDED";
  }

  checkEscalations(s);
  s.last = { stamp, message, kind: card.kind, ref: card.ref };
  if (s.stack.length && s.hours <= 0) wrapWeek(s, "hours");
  else if (!s.stack.length) endWeek(s);
  return s.last;
}

// Mark an interrupt's artifact as seen (UI calls this after the pop-up).
export function markSeen(s) {
  const card = s.stack[0];
  if (card?.kind === "problem") { card.interrupt = false; problemByUid(s, card.ref).seen = true; }
}

// The clock ran out.
export function timeUp(s) {
  if (s.screen !== "week" || s.relaxed) return;
  s.stats.clockOuts++;
  wrapWeek(s, "clock");
}

// Out of hours or out of time: everything left is deferred, ignored or carried.
function wrapWeek(s, reason) {
  for (const card of s.stack) {
    if (card.kind === "page") {
      decidePage(s, PAGE_BY_ID[card.ref], "phase2", true);
      s.weekLog.autoDeferred++; s.stats.autoDeferred++;
    } else if (card.kind === "request") {
      const r = requestFor(card);
      changeMood(s, card.ref, -r.loss, grudgeText("timeout", r.title));
      if (r.declineRisk) schedule(s, r.declineRisk, { label: r.title });
      advanceChain(s, card.ref, false);
      s.weekLog.declined++; s.stats.declined++;
    } else if (card.kind === "problem") {
      const p = problemByUid(s, card.ref);
      p.status = "pending";
      p.dueWeek = s.week + 1;
    } else if (card.kind === "surprise") {
      const def = SURPRISE_BY_ID[card.ref];
      applySurprise(s, def, def.options[def.timeout ?? def.options.length - 1], false);
    }
  }
  s.stack = [];
  s.weekLog.wrap = reason;
  checkEscalations(s);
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
