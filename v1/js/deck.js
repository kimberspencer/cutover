// Builds each week's stack of cards.
import { CONFIG } from "./config.js";
import { randInt, shuffle } from "./rng.js";
import { dueProblems } from "./consequences.js";
import { drawEvent } from "./events.js";

export function buildStack(s, week) {
  const card = (c) => ({ uid: s.serial++, ...c });

  const pages = s.deck.splice(0, CONFIG.pagesPerWeek).map((id) => card({ kind: "page", ref: id }));

  const [lo, hi] = CONFIG.requestsPerWeek;
  const nReq = week === 1 ? lo : randInt(s, lo, hi);
  const requests = s.requestPool.splice(0, nReq).map((id) => card({ kind: "request", ref: id }));

  const problems = dueProblems(s, week).map((p) => {
    p.status = "queued";
    return card({ kind: "problem", ref: p.uid });
  });

  // Week 1 opens on the homepage so the stakes are clear.
  let stack = shuffle(s, [...pages, ...requests]);
  const home = stack.findIndex((c) => c.ref === "home");
  if (home > 0) stack.unshift(stack.splice(home, 1)[0]);
  stack = [...problems, ...stack];

  const ev = drawEvent(s, week);
  if (ev) stack.splice(randInt(s, 0, Math.min(2, stack.length)), 0, card(ev));
  return stack;
}
