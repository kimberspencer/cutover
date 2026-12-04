// Recurring characters: mood, grudges and request chains.
import { CONFIG } from "./config.js";
import { randInt, pick } from "./rng.js";
import { CHARACTERS, CHAINS, PATRON, GRUDGE } from "../data/characters.js";

export const CHAR_IDS = Object.keys(CHARACTERS);

export function initCharacters(s) {
  s.mood = Object.fromEntries(CHAR_IDS.map((c) => [c, CONFIG.startMood]));
  s.grudges = Object.fromEntries(CHAR_IDS.map((c) => [c, []]));
  s.escalated = {};
  // Spread the first request of each chain over weeks 1–3.
  const weeks = [1, 1, 2, 2, 3];
  s.chains = {};
  CHAR_IDS.forEach((c, i) => {
    s.chains[c] = { step: "1", due: weeks[(i + randInt(s, 0, 4)) % 5], done: false, history: [] };
  });
}

export function patronOf(page) {
  return PATRON[page.owner] || null;
}

export function fill(str, vars) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

export function shortNames() {
  return Object.fromEntries(CHAR_IDS.map((c) => [c, CHARACTERS[c].short]));
}

export function changeMood(s, c, delta, grudgeText) {
  if (!c || !(c in s.mood)) return;
  s.mood[c] = Math.max(-5, Math.min(CONFIG.moodCap, s.mood[c] + delta));
  if (delta < 0 && grudgeText) s.grudges[c].push({ week: s.week, text: grudgeText });
}

export function grudgeText(kind, title) {
  return fill(GRUDGE[kind], { title });
}

// The line a character opens with when they hold a grudge.
export function quoteBack(s, c) {
  const g = s.grudges[c];
  if (!g.length) return null;
  const last = g[g.length - 1];
  const txt = `${last.text} in week ${last.week}`;
  return fill(CHARACTERS[c].quote, { grudge: c === "ad" ? txt.toUpperCase() : txt });
}

export function thanks(s, c) {
  return pick(s, CHARACTERS[c].thanks);
}

export function chainStep(c, step) {
  return CHAINS[c][step];
}

// Requests due this week, at most `max`. Overflow slides to next week.
export function dueRequests(s, week, max) {
  const due = CHAR_IDS.filter((c) => !s.chains[c].done && s.chains[c].due <= week && !s.chains[c].queued);
  const take = due.slice(0, max);
  for (const c of due.slice(max)) s.chains[c].due = week + 1;
  for (const c of take) s.chains[c].queued = true;
  return take;
}

// Advance a chain after the player answers. accepted: bool.
export function advanceChain(s, c, accepted) {
  const ch = s.chains[c];
  ch.queued = false;
  ch.history.push({ step: ch.step, accepted, week: s.week });
  const n = Number(ch.step[0]);
  if (n >= 3) { ch.done = true; return; }
  ch.step = `${n + 1}${accepted ? "a" : "d"}`;
  ch.due = s.week + randInt(s, 1, 2);
  if (ch.due > CONFIG.weeks) ch.done = true;
}

export function goodwillIndex(s) {
  return CHAR_IDS.reduce((n, c) => n + Math.max(0, Math.min(1, (s.mood[c] + 3) / 5)), 0) / CHAR_IDS.length;
}
