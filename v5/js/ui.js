// HTML for every screen. Anything that looks like a button is a <button> or a link.
import { CONFIG } from "./config.js";
import { mismatchText } from "./state.js";
import { USE_LABEL } from "../data/pages.js";
import { PEOPLE, PEOPLE_IDS } from "../data/people.js";
import { OFFICE_BY_ID } from "../data/office.js";
import { ACTIONS, MOOD } from "../data/text.js";

export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- the top of the week screen ---------- */

// How a mood change reads in words.
export function shiftWords(id, delta, mood) {
  const who = PEOPLE[id].short;
  const now = MOOD[mood].word.toLowerCase();
  return delta > 0 ? `${who} liked that. Now ${now}.` : `${who} didn't love that. Now ${now}.`;
}

// Faces only; the word is for screen readers. "shift" is {person: change} from
// the last choice: those faces bounce.
export function moodChips(moods, shift = {}) {
  return `<ul class="moods" aria-label="How people feel">${PEOPLE_IDS.map((id) => {
    const m = MOOD[moods[id]];
    const d = shift[id] || 0;
    return `<li class="mood m${moods[id]}${d ? (d > 0 ? " up" : " down") : ""}" aria-label="${esc(PEOPLE[id].short)}: ${m.word}"><span class="face" aria-hidden="true">${m.face}</span><b aria-hidden="true">${esc(PEOPLE[id].short)}</b>${d ? `<i class="arrow" aria-hidden="true">${d > 0 ? "▲" : "▼"}</i>` : ""}</li>`;
  }).join("")}</ul>`;
}

// "🙁 Theo didn't love that. Now annoyed." One line per person whose mood moved.
export function shiftNotes(shift, moods) {
  const ids = PEOPLE_IDS.filter((id) => shift[id]);
  if (!ids.length) return "";
  return `<ul class="shifts" role="status">${ids.map((id) => `<li class="${shift[id] > 0 ? "up" : "down"}"><span class="face" aria-hidden="true">${MOOD[moods[id]].face}</span>${esc(shiftWords(id, shift[id], moods[id]))}</li>`).join("")}</ul>`;
}

// One cup per hour. Full cups are what's left this week; drained ones are spent.
// "before" is the hours before the last choice, so those cups visibly drain.
export function cupRows(total, hours, before = hours) {
  const n = Math.max(total, hours);
  const cups = Array.from({ length: n }, (_, i) =>
    `<span class="cup ${i < hours ? "full" : i < before ? "drain" : "empty"}" style="--i:${Math.max(0, i - hours)}"><i></i></span>`);
  const rows = [];
  for (let i = 0; i < cups.length; i += CONFIG.hoursPerWeek) rows.push(`<div class="cup-row${i ? " extra" : ""}">${cups.slice(i, i + CONFIG.hoursPerWeek).join("")}</div>`);
  return `<div class="cups" role="img" aria-label="${hours} hour${hours === 1 ? "" : "s"} left">${rows.join("")}</div>`;
}

export function hud(s, moods, { shift = {}, notes = true, before } = {}) {
  const cards = s.weeks[s.week - 1];
  const dots = cards.map((_, i) => `<span class="dot ${i < s.slot ? "done" : i === s.slot ? "now" : ""}"></span>`).join("");
  return `<section class="hud">
    <div class="hud-row">
      <div class="week"><span class="label">Week</span> <b>${s.week}</b> <span class="of">of ${CONFIG.weeks}</span></div>
      <div class="hours ${s.hours < 2 ? "low" : ""}" aria-hidden="true"><b>${s.hours}</b> hour${s.hours === 1 ? "" : "s"} of coffee left</div>
    </div>
    ${cupRows(s.weekHours ?? CONFIG.hoursPerWeek, s.hours, before)}
    <div class="progress" aria-label="Card ${s.slot + 1} of ${cards.length} this week">${dots}</div>
    ${moodChips(moods, shift)}
    ${notes ? shiftNotes(shift, moods) : ""}
  </section>`;
}

// A cost as small cups: "☕☕☕" (screen readers hear "3 hours").
export function cupCost(h, { need = false } = {}) {
  if (!h) return `<span class="cost free">Free</span>`;
  return `<span class="cost cupcost${need ? " need" : ""}" aria-label="${need ? "needs " : ""}${h} hour${h === 1 ? "" : "s"}">${need ? "Need " : ""}${'<span class="cup mini full"><i></i></span>'.repeat(h)}</span>`;
}

/* ---------- cards ---------- */

function useMeter(use) {
  return `<span class="meter" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i < use ? "on" : ""}"></i>`).join("")}</span>`;
}

export function pageCard(v, { canCheck = false } = {}) {
  const p = v.page;
  const tags = [];
  if (p.required) tags.push(`<li class="tag legal"><b>⚖️ Required by law.</b> Deleting it or leaving it for later causes legal trouble.</li>`);
  if (p.big) tags.push(`<li class="tag big"><b>📏 Big page.</b> A rebuild takes ${CONFIG.cost.rebuildBig} hours instead of ${CONFIG.cost.rebuild}, and a quick copy comes out rough.</li>`);
  const claim = v.checked
    ? `<div class="checked" role="status"><b>🔍 You found out.</b> ${esc(v.checkText)}</div>`
    : `<figure class="claim"><blockquote>“${esc(v.claim)}”</blockquote><figcaption>${esc(p.owner)}, who owns the page</figcaption></figure>
       ${v.disagree ? `<p class="mismatch">${esc(mismatchText(v))}</p>` : ""}
       <button class="btn check" data-act="check" ${canCheck ? "" : "disabled"}>🔍 Find out who's right ${cupCost(CONFIG.cost.check)}</button>`;
  return `<article class="gcard page" aria-labelledby="ct">
    <div class="gc-head"><span class="icon" aria-hidden="true">${p.icon}</span><div><p class="eyebrow">Page on the old site</p><h2 id="ct">${esc(p.title)}</h2></div></div>
    <p class="what">${esc(p.what)}</p>
    <div class="visits"><span class="label">Who uses it</span>${useMeter(v.use)}<b>${USE_LABEL[v.use]}</b></div>
    ${tags.length ? `<ul class="tags">${tags.join("")}</ul>` : ""}
    ${claim}
  </article>`;
}

export function personCard(who, stepKey, data) {
  const pe = PEOPLE[who];
  return `<article class="gcard person" aria-labelledby="ct">
    <div class="gc-head"><span class="icon face" aria-hidden="true">${pe.face}</span><div><p class="eyebrow">${esc(pe.short)} · request ${stepKey === 1 ? 1 : 2} of 2</p><h2 id="ct">${esc(data.title)}</h2></div></div>
    <div class="message">${esc(data.body)}</div>
    ${data.heads ? `<p class="heads"><b>Heads up.</b> ${esc(data.heads)}</p>` : ""}
    <p class="about">${esc(pe.name)}, ${esc(pe.title)}. ${esc(pe.about)}</p>
  </article>`;
}

export function officeCard(id) {
  const x = OFFICE_BY_ID[id];
  return `<article class="gcard office" aria-labelledby="ct">
    <div class="gc-head"><span class="icon" aria-hidden="true">${x.icon}</span><div><p class="eyebrow">Around the office</p><h2 id="ct">${esc(x.title)}</h2></div></div>
    <p class="what">${esc(x.body)}</p>
  </article>`;
}

/* ---------- the documentary bits ---------- */

// A line to the camera, quotes included. "[pause]" becomes a small stage
// direction, and one at the very end goes after the closing quote, so the line
// ends on the silence. "{name}" becomes the player's name.
export function lineHtml(line, name) {
  const m = line.match(/^(.*?)\s*(\[[^\]]+\])\s*$/);
  const [said, tail] = m ? [m[1], m[2]] : [line, ""];
  const fmt = (t) => esc(t)
    .replace(/\[([^\]]+)\]/g, (_, d) => `<span class="beat">${d}</span>`)
    .replace(/\{name\}/g, () => esc(name));
  return `“${fmt(said)}”${tail ? ` ${fmt(tail)}` : ""}`;
}

function lowerThird(nameText, title) {
  return `<p class="l3"><b>${esc(nameText)}</b><span>${esc(title)}</span></p>`;
}

export function talkingHead(who, line, name) {
  const pe = PEOPLE[who];
  return `<figure class="th">
    <div class="th-frame"><span class="th-face" aria-hidden="true">${pe.face}</span><blockquote><p>${lineHtml(line, name)}</p></blockquote></div>
    <figcaption>${lowerThird(pe.name, pe.title)}</figcaption>
  </figure>`;
}

// The whole cast on one screen. Your own row has the name field.
export function castList(cast, name) {
  return `<ul class="cast">${cast.map((c) => {
    const pe = PEOPLE[c.id] || {};
    const title = c.title || pe.title;
    const who = c.id === "you"
      ? `<label class="you-name"><span class="sr-only">Your first name</span><input id="name" name="name" maxlength="20" value="${esc(name)}" placeholder="Your name" autocapitalize="words" enterkeyhint="go" autocomplete="off"></label>`
      : `<b class="cname">${esc(pe.name)}</b>`;
    return `<li class="member${c.id === "you" ? " me" : ""}">
      <span class="cface" aria-hidden="true">${c.face || pe.face}</span>
      <div>${who}<small class="ctitle">${esc(title)}</small>
        <p class="cjob">${esc(c.job)}</p>
        <p class="cline">${lineHtml(c.line, name || "you")}</p></div>
    </li>`;
  }).join("")}</ul>`;
}

/* ---------- choice buttons ---------- */

export function choiceButtons(card, choices, { personName } = {}) {
  return `<div class="choices">${choices.map((c, i) => {
    let icon, label, desc;
    if (card.kind === "page") ({ icon, label, desc } = ACTIONS[c.key]);
    else if (card.kind === "person") {
      ({ icon, label } = ACTIONS[c.key]);
      desc = c.hint || `${personName} will remember.`;
    } else { icon = "ABC"[i]; label = c.label; desc = c.hint || ""; }
    const cost = cupCost(c.hours, { need: !c.enabled });
    return `<button class="btn choice c-${c.key}" data-act="choose" data-key="${c.key}" ${c.enabled ? "" : "disabled"}>
      <span class="ci" aria-hidden="true">${icon}</span>
      <span class="ct"><b>${esc(label)}</b>${desc ? `<small>${esc(desc)}</small>` : ""}</span>
      ${cost}
      <kbd aria-hidden="true">${i + 1}</kbd>
    </button>`;
  }).join("")}</div>`;
}


/* ---------- launch-day scenes ---------- */

// Nobody is ever cc'd on their own email.
export function ccList(from, cc) {
  return (cc || []).filter((x) => x && x !== from);
}

export function sceneHtml(sc) {
  switch (sc.fmt) {
    case "news":
      return `<div class="scene news"><p class="outlet">${esc(sc.outlet)}</p><h3>${esc(sc.headline)}</h3><p>${esc(sc.body)}</p></div>`;
    case "social":
      return `<div class="scene social"><div class="who"><span class="avatar" aria-hidden="true">${esc(sc.name[0])}</span><span><b>${esc(sc.name)}</b><small>${esc(sc.handle)}</small></span></div><p>${esc(sc.text)}</p><p class="likes">♥ ${sc.likes.toLocaleString("en-US")}</p></div>`;
    case "email": {
      const cc = ccList(sc.from, sc.cc);
      return `<div class="scene email"><dl><dt>From</dt><dd>${esc(sc.from)}</dd><dt>To</dt><dd>${esc(sc.to)}</dd>${cc.length ? `<dt>Cc</dt><dd class="cc">${cc.map(esc).join(", ")}</dd>` : ""}<dt>Subject</dt><dd><b>${esc(sc.subject)}</b></dd></dl><p>${esc(sc.body)}</p></div>`;
    }
    default:
      return `<div class="scene note${sc.serious ? " serious" : ""}"><p>${esc(sc.text)}</p></div>`;
  }
}

/* ---------- report and scores ---------- */

export function scoresHtml(list, highlight) {
  if (!list.length) return `<p class="muted">No launches yet.</p>`;
  return `<ol class="scores">${list.map((e) => `<li class="${e.id === highlight ? "me" : ""}"><span class="g g${e.grade}">${e.grade}</span><span><b>${e.score}</b> points</span><small>${esc(e.date)}</small></li>`).join("")}</ol>`;
}

export function gradeBadge(g, cls = "") {
  return `<span class="g g${g} ${cls}">${g}</span>`;
}
