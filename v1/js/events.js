// Random event draws.
import { CONFIG } from "./config.js";
import { random, pick, weightedPick } from "./rng.js";
import { EVENTS, ESCALATION } from "../data/events.js";

export const EVENT_BY_ID = Object.fromEntries([...EVENTS, ESCALATION].map((e) => [e.id, e]));

export function drawEvent(s, week) {
  if (random(s) >= CONFIG.eventChance) return null;
  const pool = EVENTS.filter((e) =>
    !s.eventsUsed.includes(e.id) && week >= (e.minWeek || 1) && week <= (e.maxWeek || CONFIG.weeks));
  if (!pool.length) return null;
  const ev = weightedPick(s, pool, (e) => e.weight || 1);
  s.eventsUsed.push(ev.id);
  return { kind: "event", ref: ev.id, office: ev.offices ? pick(s, ev.offices) : null };
}
