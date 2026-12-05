// HTML for every screen. Anything that looks like a button is a <button> or a link.
import { CONFIG } from "./config.js";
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

// The hours meter: a laptop battery, one cell per hour this week.
// "before" is the hours before the last choice, so those cells visibly drain.
export function battery(total, hours, before = hours) {
  const n = Math.max(total, hours, 1);
  const cells = Array.from({ length: n }, (_, i) =>
    `<i class="${i < hours ? "on" : i < before ? "drain" : ""}" style="--i:${Math.max(0, before - 1 - i)}"></i>`).join("");
  return `<div class="battery${hours < 2 ? " low" : ""}" role="img" aria-label="${hours} of ${n} hours left">
    <div class="cells" style="--n:${n}" data-hours="${hours}">${cells}</div><span class="nub"></span>
  </div>`;
}

// The grade, live: three bars and the letter you're on track for.
// "prev" is the score before the last choice, so the bars slide from there.
const BARS = [["pages", "📄", "Pages"], ["people", "🙂", "Coworkers"], ["cleanup", "🗑️", "Junk"]];
export function meters(now, prev = now, { final = false } = {}) {
  const rows = BARS.map(([k, icon, label]) => {
    const v = now.parts[k].score, p = prev.parts[k].score, d = v - p;
    return `<li class="bar-${k}${d > 0 ? " up" : d < 0 ? " down" : ""}">
      <span class="bl"><span aria-hidden="true">${icon}</span> ${label}</span>
      <span class="track" role="img" aria-label="${label}: ${v} of 100"><i style="--from:${p}%;--to:${v}%"></i></span>
      <span class="delta" aria-hidden="true">${final ? v : d ? `${d > 0 ? "+" : "−"}${Math.abs(d)}` : ""}</span>
    </li>`;
  }).join("");
  const moved = now.grade !== prev.grade ? (now.exact > prev.exact ? " up" : " down") : "";
  return `<div class="meters${final ? " final" : ""}">
    <div class="letter${moved}" aria-label="On track for ${now.grade}"><small>On track for</small>${gradeBadge(now.grade)}</div>
    <ul class="bars">${rows}</ul>
  </div>`;
}

export function hud(s, moods, { shift = {}, notes = true, before, now, prev } = {}) {
  const cards = s.weeks[s.week - 1];
  const dots = cards.map((_, i) => `<span class="dot ${i < s.slot ? "done" : i === s.slot ? "now" : ""}"></span>`).join("");
  return `<section class="hud">
    <div class="hud-row">
      <div class="week"><span class="label">Week</span> <b>${s.week}</b> <span class="of">of ${CONFIG.weeks}</span></div>
      <span class="bcount" aria-hidden="true"><b>${s.hours}</b> of ${Math.max(s.weekHours ?? CONFIG.hoursPerWeek, s.hours)} hours</span>
    </div>
    ${battery(s.weekHours ?? CONFIG.hoursPerWeek, s.hours, before)}
    <div class="progress" aria-label="Card ${s.slot + 1} of ${cards.length} this week">${dots}</div>
    ${meters(now, prev)}
    ${moodChips(moods, shift)}
    ${notes ? shiftNotes(shift, moods) : ""}
  </section>`;
}

/* ---------- cards ---------- */

function useMeter(use) {
  return `<span class="meter" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i < use ? "on" : ""}"></i>`).join("")}</span>`;
}

export function pageCard(v, { canCheck = false } = {}) {
  const p = v.page;
  const tags = [];
  if (p.required) tags.push(`<li class="tag legal">⚖️ The law requires it</li>`);
  if (p.big) tags.push(`<li class="tag big">📏 Big page: a quick copy comes out rough</li>`);
  const claim = v.checked
    ? `<div class="checked" role="status"><b>🔍 You found out.</b> ${esc(v.checkText)}</div>`
    : `<figure class="claim"><blockquote>“${esc(v.claim)}”</blockquote><figcaption>${esc(p.owner)}</figcaption></figure>
       ${v.disagree ? `<p class="mismatch">The numbers and the owner can't both be right.</p>
       <button class="btn check" data-act="check" data-cost="${CONFIG.cost.check}" ${canCheck ? "" : "disabled"}>🔍 Find out who's right</button>` : ""}`;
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
    <div class="gc-head"><span class="icon face" aria-hidden="true">${pe.face}</span><div><p class="eyebrow">${esc(pe.short)}</p><h2 id="ct">${esc(data.title)}</h2></div></div>
    <div class="message">${esc(data.body)}</div>
    ${data.heads ? `<p class="heads">⚠ ${esc(data.heads)}</p>` : ""}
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
    if (!c.enabled) desc = "Not enough hours";
    return `<button class="btn choice c-${c.key}" data-act="choose" data-key="${c.key}" data-cost="${c.hours}" aria-label="${esc(label)}, ${c.hours ? `${c.hours} hour${c.hours === 1 ? "" : "s"}` : "free"}" ${c.enabled ? "" : "disabled"}>
      <span class="ci" aria-hidden="true">${icon}</span>
      <span class="ct"><b>${esc(label)}</b>${desc ? `<small>${esc(desc)}</small>` : ""}</span>
      <kbd aria-hidden="true">${i + 1}</kbd>
    </button>`;
  }).join("")}</div>`;
}


/* ---------- report and scores ---------- */

export function scoresHtml(list, highlight) {
  if (!list.length) return `<p class="muted">No launches yet.</p>`;
  return `<ol class="scores">${list.map((e) => `<li class="${e.id === highlight ? "me" : ""}"><span class="g g${e.grade}">${e.grade}</span><span><b>${e.score}</b> points</span><small>${esc(e.date)}</small></li>`).join("")}</ol>`;
}

export function gradeBadge(g, cls = "") {
  return `<span class="g g${g} ${cls}">${g}</span>`;
}
