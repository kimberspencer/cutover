// The game engine. No DOM here, so tools/sim.mjs can play it in Node.
import { CONFIG } from "./config.js";
import { random, shuffle } from "./rng.js";
import { PAGES, PAGE_BY_ID, DRAW, kindOf, VISITS, USE_LABEL } from "../data/pages.js";
import { PEOPLE, PEOPLE_IDS } from "../data/people.js";
import { SURPRISES, SURPRISE_BY_ID } from "../data/surprises.js";
import { computeScore, moodsFrom } from "./scoring.js";

export const SCHEMA = 3;

/* ---------- a new run ---------- */

export function newGame(seed) {
  const s = {
    schema: SCHEMA, seed, rng: seed >>> 0,
    week: 1, slot: 0, hours: CONFIG.hoursPerWeek,
    screen: "week", weeks: [], truth: {}, checked: {}, decisions: [],
    answers: {}, last: null, reveal: 0, result: null, checks: 0,
  };

  // Pages: a fixed mix of kinds, so every run has real choices in it.
  const pages = [];
  for (const [kind, n] of Object.entries(DRAW)) {
    pages.push(...shuffle(s, PAGES.filter((p) => kindOf(p) === kind)).slice(0, n).map((p) => p.id));
  }
  for (const id of pages) s.truth[id] = rollTruth(s, PAGE_BY_ID[id]);

  // People: first requests in weeks 1–2, follow-ups two weeks later.
  // Surprises fill the weeks that have one fewer request.
  const pattern = random(s) < 0.5 ? [1, 1, 2] : [1, 2, 2];
  const firstWeeks = shuffle(s, pattern);
  const weeks = Array.from({ length: CONFIG.weeks }, () => []);
  PEOPLE_IDS.forEach((who, i) => {
    weeks[firstWeeks[i] - 1].push({ kind: "person", who, step: 1 });
    weeks[firstWeeks[i] + 1].push({ kind: "person", who, step: 2 });
  });
  const surprises = shuffle(s, SURPRISES).slice(0, 2).map((x) => x.id);
  const light = weeks.map((w, i) => i).filter((i) => weeks[i].length < 2);
  light.slice(0, 2).forEach((wi, k) => weeks[wi].push({ kind: "surprise", id: surprises[k] }));

  // Pages fill the rest. The required page never waits until the last week.
  let pool = shuffle(s, pages);
  const reqIdx = pool.findIndex((id) => PAGE_BY_ID[id].required);
  const [req] = pool.splice(reqIdx, 1);
  const reqWeek = Math.floor(random(s) * (CONFIG.weeks - 1));
  weeks[reqWeek].push({ kind: "page", id: req });
  for (const w of weeks) while (w.length < CONFIG.cardsPerWeek && pool.length) w.push({ kind: "page", id: pool.shift() });

  s.weeks = weeks.map((w, i) => {
    const cards = shuffle(s, w);
    // Week 1 opens with a page, so the first card teaches the basics.
    if (i === 0) {
      const p = cards.findIndex((c) => c.kind === "page");
      cards.unshift(cards.splice(p, 1)[0]);
    }
    // A follow-up must come after its first request in the same week (never happens
    // with this layout, but keep the order safe anyway).
    return cards;
  });
  return s;
}

function rollTruth(s, page) {
  if (page.noLie) return "honest";
  const r = random(s);
  const t = CONFIG.truth;
  return r < t.honest ? "honest" : r < t.honest + t.ownerWrong ? "ownerWrong" : "numbersWrong";
}

/* ---------- what the player sees ---------- */

export function currentCard(s) {
  return s.weeks[s.week - 1]?.[s.slot] || null;
}

export function cardsLeftInWeek(s) {
  return s.weeks[s.week - 1].length - s.slot;
}

// Wrong numbers are off by a lot, so a careful reader can spot the mismatch.
function flipUse(u) { return u >= 2 ? u - 2 : u + 2; }

// The usage level and owner claim as shown on the card.
export function pageView(s, id) {
  const p = PAGE_BY_ID[id];
  const mode = s.truth[id];
  const checked = !!s.checked[id];
  const shownUse = checked || mode !== "numbersWrong" ? p.use : flipUse(p.use);
  const claimHigh = mode === "ownerWrong" ? p.use < 2 : p.use >= 2;
  return {
    page: p, checked, mode,
    use: shownUse, useLabel: USE_LABEL[shownUse],
    claim: p.claims[claimHigh ? "high" : "low"], claimHigh,
    disagree: !checked && claimHigh !== (shownUse >= 2),
    checkText: checked ? checkText(p, mode) : null,
  };
}

function checkText(p, mode) {
  const n = (p.visits || VISITS[p.use]).toLocaleString("en-US");
  if (mode === "numbersWrong") return `The old visit counter was broken for this page. Real figure: about ${n} visits a month. The owner was right.`;
  if (mode === "ownerWrong") return `The numbers were right and the owner wasn't. About ${n} visits a month.`;
  return `The numbers and the owner are both right. About ${n} visits a month.`;
}

export function rebuildCost(p) { return p.big ? CONFIG.cost.rebuildBig : CONFIG.cost.rebuild; }

export function personStep(s, card) {
  const key = card.step === 1 ? 1 : s.answers[card.who] === "yes" ? "2a" : "2d";
  return { key, data: PEOPLE[card.who].steps[key] };
}

export function choicesFor(s, card) {
  const can = (h) => h <= s.hours;
  if (card.kind === "page") {
    const p = PAGE_BY_ID[card.id];
    const list = [
      { key: "rebuild", hours: rebuildCost(p) },
      { key: "copy", hours: CONFIG.cost.copy },
      { key: "delete", hours: CONFIG.cost.delete },
      { key: "later", hours: 0 },
    ];
    return list.map((c) => ({ ...c, enabled: can(c.hours) }));
  }
  if (card.kind === "person") {
    const { data } = personStep(s, card);
    return [
      { key: "yes", hours: data.cost, enabled: can(data.cost) },
      { key: "no", hours: 0, enabled: true },
    ];
  }
  const sur = SURPRISE_BY_ID[card.id];
  return sur.options.map((o, i) => ({ key: `opt${i}`, label: o.label, hours: o.cost, enabled: can(o.cost) }));
}

export function canCheck(s, card) {
  return card.kind === "page" && !s.checked[card.id] && s.hours >= CONFIG.cost.check;
}

export function moods(s) { return moodsFrom(s.decisions); }

/* ---------- decisions ---------- */

const PAST = { rebuild: "Rebuilt", copy: "Quick-copied", delete: "Deleted", later: "Left for later" };

export function choose(s, key) {
  const card = currentCard(s);
  if (!card || s.screen !== "week") return null;

  if (key === "check") {
    if (!canCheck(s, card)) return null;
    s.hours -= CONFIG.cost.check;
    s.checked[card.id] = true;
    s.checks++;
    return { kind: "check" };
  }

  const choice = choicesFor(s, card).find((c) => c.key === key);
  if (!choice || !choice.enabled) return null;
  s.hours -= choice.hours;

  if (card.kind === "page") {
    const p = PAGE_BY_ID[card.id];
    s.decisions.push({ kind: "page", id: card.id, choice: key, cost: choice.hours, mode: s.truth[card.id], checked: !!s.checked[card.id], week: s.week });
    s.last = `${PAST[key]}: ${p.title}${choice.hours ? ` · ${choice.hours}h` : ""}`;
  } else if (card.kind === "person") {
    const { key: step, data } = personStep(s, card);
    if (card.step === 1) s.answers[card.who] = key;
    s.decisions.push({ kind: "person", who: card.who, step, choice: key, cost: choice.hours, week: s.week });
    s.last = data[key].note;
  } else {
    const i = Number(key.slice(3));
    s.decisions.push({ kind: "surprise", id: card.id, choice: i, cost: choice.hours, week: s.week });
    s.last = SURPRISE_BY_ID[card.id].options[i].note;
  }

  s.slot++;
  if (s.slot >= s.weeks[s.week - 1].length) {
    if (s.week >= CONFIG.weeks) finishRun(s);
    else s.screen = "weekEnd";
  }
  return { kind: card.kind };
}

export function nextWeek(s) {
  if (s.screen !== "weekEnd") return;
  s.week++;
  s.slot = 0;
  s.hours += CONFIG.hoursPerWeek;
  s.last = null;
  s.screen = "week";
}

function finishRun(s) {
  s.result = computeScore(s.decisions, { hoursLeft: s.hours, checks: s.checks });
  s.screen = "reveal";
  s.reveal = 0;
}

// The week that just ended, in plain words.
export function weekSummary(s) {
  const mine = s.decisions.filter((d) => d.week === s.week);
  const count = (c) => mine.filter((d) => d.kind === "page" && d.choice === c).length;
  const parts = [];
  const words = { rebuild: "rebuilt", copy: "quick-copied", delete: "deleted", later: "left for later" };
  for (const c of ["rebuild", "copy", "delete", "later"]) {
    const n = count(c);
    if (n) parts.push(`${words[c]} ${n} page${n > 1 ? "s" : ""}`);
  }
  const yes = mine.filter((d) => d.kind === "person" && d.choice === "yes").map((d) => PEOPLE[d.who].short);
  const no = mine.filter((d) => d.kind === "person" && d.choice === "no").map((d) => PEOPLE[d.who].short);
  if (yes.length) parts.push(`said yes to ${yes.join(" and ")}`);
  if (no.length) parts.push(`said no to ${no.join(" and ")}`);
  return parts;
}
