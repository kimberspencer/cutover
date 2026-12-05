// Launch day: which scenes to show, and the plain-words report card. No DOM here.
import { CONFIG } from "./config.js";
import { PAGE_BY_ID, USE_LABEL } from "../data/pages.js";
import { PEOPLE, PEOPLE_IDS } from "../data/people.js";
import { OFFICE_BY_ID } from "../data/office.js";
import { ACTIONS, PAST, MOOD } from "../data/text.js";
import { isJunk, pageWeight, regrets, costOf, optionOf } from "./scoring.js";

/* ---------- launch-day scenes ---------- */

// "You deleted X", "You left X for later".
export function did(choice, title) {
  return choice === "later" ? `left ${title} for later` : `${PAST[choice]} ${title}`;
}

function sceneFor(d) {
  if (d.kind === "page") {
    const p = PAGE_BY_ID[d.id];
    if (isJunk(p)) {
      if (d.choice === "copy" || d.choice === "rebuild") return { scene: p.scenes.kept, because: `Because you ${did(d.choice, p.title)}, which almost nobody used:` };
      return null;
    }
    if (d.choice === "delete" || d.choice === "later") return { scene: p.scenes.missing, because: `Because you ${did(d.choice, p.title)}:`, serious: p.serious };
    if (d.choice === "copy" && p.big && p.scenes.rough) return { scene: p.scenes.rough, because: `Because you quick-copied ${p.title}, a big page:` };
    return null;
  }
  if (d.kind === "person") {
    const step = PEOPLE[d.who].steps[d.step];
    const sc = step[d.choice].scene;
    return sc ? { scene: sc, because: `Because you said ${d.choice} to ${PEOPLE[d.who].short}: "${step.title}"` } : null;
  }
  const opt = OFFICE_BY_ID[d.id].options[d.choice];
  return opt.scene ? { scene: opt.scene, because: `Because you chose "${opt.label}":` } : null;
}

export function launchScenes(decisions) {
  const reg = regrets(decisions);
  const bad = reg
    .map((r) => ({ ...sceneFor(r.d), impact: r.delta }))
    .filter((x) => x.scene)
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 4);

  // One thing that went right: the most important page you rebuilt.
  const good = decisions
    .filter((d) => d.kind === "page" && d.choice === "rebuild" && !isJunk(PAGE_BY_ID[d.id]) && PAGE_BY_ID[d.id].scenes.good)
    .sort((a, b) => pageWeight(PAGE_BY_ID[b.id]) - pageWeight(PAGE_BY_ID[a.id]))[0];
  const out = bad.map(({ scene, because, serious }) => ({ scene, because, serious, tone: "bad" }));
  if (good) {
    const p = PAGE_BY_ID[good.id];
    out.push({ scene: p.scenes.good, because: `And because you rebuilt ${p.title} properly:`, serious: p.serious, tone: "good" });
  } else {
    out.push({ scene: { fmt: "note", text: "The new homepage loaded. People found the things they came for, mostly. Somewhere on campus, someone said 'oh, nice'." }, because: "And one thing went fine:", tone: "good" });
  }
  return out;
}

/* ---------- report card ---------- */

const n = (k, word) => `${k} ${word}${k === 1 ? "" : "s"}`;

export const HEADLINES = {
  A: "A strong launch. The pages people need work, and the people who asked for things feel heard.",
  B: "A good launch with a few rough edges.",
  C: "The site launched. Parts of it are fine.",
  D: "The site launched, technically.",
  F: "The launch happened. People will be talking about it for a while.",
};

export function reportCard(r) {
  const st = r.stats;
  const pages = [];
  pages.push(`You rebuilt ${st.rebuilt} of ${n(st.important, "important page")}.`);
  if (st.copied) pages.push(`${st.copied} got a quick copy${st.rough ? `, and ${st.rough} of those ${st.rough === 1 ? "was a big page that" : "were big pages that"} came out rough` : ""}.`);
  if (st.missingImportant) pages.push(`${n(st.missingImportant, "important page")} ${st.missingImportant === 1 ? "was" : "were"} missing at launch.`);
  if (r.legal) pages.push(`${n(r.legal, "legal problem")}${st.legalPages.length ? ` (${st.legalPages.join("; ")})` : ""}, ${CONFIG.legalHit} points off each.`);
  if (r.damage) pages.push(`Some choices broke parts of the site (${st.damageFrom.join("; ")}): ${r.damage} points off.`);

  const cleanup = [`You deleted ${st.junkCleared} of ${n(st.junk, "junk page")}.`];
  if (st.junkCleared < st.junk) cleanup.push("Junk left for later still clutters things up. Junk moved to the new site cleared nothing and cost hours.");

  const faces = PEOPLE_IDS.map((id) => `${PEOPLE[id].short} ${MOOD[r.moods[id]].face} ${MOOD[r.moods[id]].word.toLowerCase()}`).join(", ");
  const people = [`${faces}.`, `You said yes to ${st.yes} of ${st.asks} requests.`];
  if (st.yesCost) people.push(`${st.yesCost} of those yeses left someone else worse off.`);
  if (r.moods.kit <= -1) people.push("Kit, your teammate, did most of the extra work you agreed to, and it shows.");

  return [
    { key: "pages", name: "Important pages done well", weight: CONFIG.weights.pages, ...r.parts.pages, why: pages.join(" ") },
    { key: "people", name: "Coworkers on your side", weight: CONFIG.weights.people, ...r.parts.people, why: people.join(" ") },
    { key: "cleanup", name: "Junk cleared", weight: CONFIG.weights.cleanup, ...r.parts.cleanup, why: cleanup.join(" ") },
  ];
}

const list = (a) => a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a.at(-1)}` : a[0];

// " It annoyed Brenda and Kit." for a choice that cost someone's goodwill.
function whoLost(d) {
  const fx = optionOf(d);
  const lost = Object.entries(fx.mood || {}).filter(([, v]) => v < 0).map(([id]) => PEOPLE[id].short);
  const bits = [];
  if (lost.length) bits.push(`It annoyed ${list(lost)}.`);
  if (fx.damage) bits.push("It broke part of the site.");
  if (fx.legal) bits.push("It caused a legal problem.");
  return bits.length ? ` ${bits.join(" ")}` : "";
}

const pts = (d) => { const v = Math.round(d); return `about ${v} point${v === 1 ? "" : "s"}`; };

function pageWhy(p, choice) {
  if (isJunk(p)) return ", but almost nobody used it.";
  if (choice === "copy") return p.big ? ", but it's a big page, so the quick copy came out rough." : ". A full rebuild would have served people better.";
  if (choice === "rebuild") return ".";
  if (p.required) return ", but the law requires it.";
  return p.use === 3 ? ", but everyone uses it." : `, but ${USE_LABEL[p.use].toLowerCase()} use it.`;
}

function lieNote(d) {
  if (d.checked || d.mode === "honest") return "";
  return d.mode === "numbersWrong"
    ? " The numbers on the card were wrong. Finding out who's right (1 hour) would have shown it."
    : " The owner was wrong. Finding out who's right (1 hour) would have shown it.";
}

// The 2–3 choices that cost the most, and what would have done better.
export function tips(decisions, hoursLeft) {
  const out = [];
  if (hoursLeft >= 4) out.push(`You finished with ${hoursLeft} hours unused. That's enough to rebuild a page properly. Unused hours don't count for anything at launch.`);
  const reg = regrets(decisions).filter((r) => r.delta >= 1).sort((a, b) => b.delta - a.delta);
  for (const r of reg) {
    if (out.length >= 3) break;
    const d = r.d;
    const cost = costOf(d, r.choice);
    if (d.kind === "page") {
      const p = PAGE_BY_ID[d.id];
      out.push(`You ${did(d.choice, p.title)}${pageWhy(p, d.choice)} "${ACTIONS[r.choice].label}" (${cost}h) would have scored ${pts(r.delta)} more.${lieNote(d)}`);
    } else if (d.kind === "person") {
      const pe = PEOPLE[d.who];
      out.push(`You said ${d.choice} to ${pe.short} ("${pe.steps[d.step].title}").${whoLost(d)} Saying ${r.choice}${r.choice === "yes" ? ` (${cost}h)` : ""} would have scored ${pts(r.delta)} more.`);
    } else {
      const o = OFFICE_BY_ID[d.id];
      out.push(`${o.title}: "${o.options[d.choice].label}".${whoLost(d)} "${o.options[r.choice].label}"${cost ? ` (${cost}h)` : ""} would have scored ${pts(r.delta)} more.`);
    }
  }
  if (!out.length) out.push("Honestly, not much. Every choice you made was the best one available.");
  return out;
}

// The report's "next time" list, short enough to read in a glance:
// what you did, what would have been better, and how many points it was worth.
const SHORT = { rebuild: "Rebuild", copy: "Copy", delete: "Delete", later: "Leave for later" };
export function shortTips(decisions, hoursLeft) {
  const out = [];
  for (const r of regrets(decisions).filter((x) => x.delta >= 1).sort((a, b) => b.delta - a.delta)) {
    if (out.length >= 3) break;
    const d = r.d, pts = Math.round(r.delta);
    if (d.kind === "page") out.push({ what: PAGE_BY_ID[d.id].title, fix: `${SHORT[r.choice]}, not ${SHORT[d.choice].toLowerCase()}`, pts });
    else if (d.kind === "person") out.push({ what: `${PEOPLE[d.who].short}: ${PEOPLE[d.who].steps[d.step].title}`, fix: `Say ${r.choice}`, pts });
    else out.push({ what: OFFICE_BY_ID[d.id].title, fix: OFFICE_BY_ID[d.id].options[r.choice].label, pts });
  }
  if (hoursLeft >= 4) out.push({ what: `${hoursLeft} hours unused`, fix: "Spend them before launch", pts: null });
  return out;
}
