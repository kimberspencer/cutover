// HTML for every screen. Anything that looks like a button is a <button> or a link.
import { CONFIG } from "./config.js";
import { USE_LABEL } from "../data/pages.js";
import { PEOPLE, PEOPLE_IDS } from "../data/people.js";
import { OFFICE_BY_ID } from "../data/office.js";
import { ACTIONS, MOOD } from "../data/text.js";

export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- the top of the week screen ---------- */

export function moodChips(moods) {
  return `<ul class="moods" aria-label="How people feel">${PEOPLE_IDS.map((id) => {
    const m = MOOD[moods[id]];
    return `<li class="mood m${moods[id]}"><span class="face" aria-hidden="true">${m.face}</span><span><b>${esc(PEOPLE[id].short)}</b><small>${m.word}</small></span></li>`;
  }).join("")}</ul>`;
}

export function hud(s, moods) {
  const cards = s.weeks[s.week - 1];
  const dots = cards.map((_, i) => `<span class="dot ${i < s.slot ? "done" : i === s.slot ? "now" : ""}"></span>`).join("");
  return `<section class="hud">
    <div class="hud-row">
      <div class="week"><span class="label">Week</span> <b>${s.week}</b> <span class="of">of ${CONFIG.weeks}</span></div>
      <div class="hours ${s.hours < 2 ? "low" : ""}"><b>${s.hours}</b> <span>hour${s.hours === 1 ? "" : "s"} left</span></div>
    </div>
    <div class="progress" aria-label="Card ${s.slot + 1} of ${cards.length} this week">${dots}</div>
    ${moodChips(moods)}
  </section>`;
}

/* ---------- cards ---------- */

function useMeter(use) {
  return `<span class="meter" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i < use ? "on" : ""}"></i>`).join("")}</span>`;
}

export function pageCard(v, { canCheck = false } = {}) {
  const p = v.page;
  const tags = [];
  if (p.required) tags.push(`<li class="tag legal"><b>⚖️ Required by law.</b> Deleting it or leaving it for later causes legal trouble.</li>`);
  if (p.big) tags.push(`<li class="tag big"><b>📏 Big page.</b> A rebuild takes ${CONFIG.cost.rebuildBig}h instead of ${CONFIG.cost.rebuild}h, and a quick copy comes out rough.</li>`);
  const claim = v.checked
    ? `<div class="checked" role="status"><b>🔍 Checked.</b> ${esc(v.checkText)}</div>`
    : `<figure class="claim"><blockquote>“${esc(v.claim)}”</blockquote><figcaption>${esc(p.owner)}, who owns the page</figcaption></figure>
       ${v.disagree ? `<p class="mismatch">The visit numbers and the owner don't agree.</p>` : ""}
       <button class="btn check" data-act="check" ${canCheck ? "" : "disabled"}>🔍 Check it <span class="cost">${CONFIG.cost.check}h</span></button>`;
  return `<article class="gcard page" aria-labelledby="ct">
    <div class="gc-head"><span class="icon" aria-hidden="true">${p.icon}</span><div><p class="eyebrow">Page on the old site</p><h2 id="ct">${esc(p.title)}</h2></div></div>
    <p class="what">${esc(p.what)}</p>
    <div class="visits"><span class="label">Who uses it</span>${useMeter(v.use)}<b>${USE_LABEL[v.use]}</b>${v.checked ? "" : `<small>old visit counter</small>`}</div>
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

// A line to the camera. "[pause]" becomes a small stage direction and
// "{name}" becomes the player's name.
export function lineHtml(line, name) {
  return esc(line)
    .replace(/\[([^\]]+)\]/g, (_, d) => `<span class="beat">${d}</span>`)
    .replace(/\{name\}/g, () => esc(name));
}

function lowerThird(nameText, title) {
  return `<p class="l3"><b>${esc(nameText)}</b><span>${esc(title)}</span></p>`;
}

export function talkingHead(who, line, name) {
  const pe = PEOPLE[who];
  return `<figure class="th">
    <div class="th-frame"><span class="th-face" aria-hidden="true">${pe.face}</span><blockquote><p>“${lineHtml(line, name)}”</p></blockquote></div>
    <figcaption>${lowerThird(pe.name, pe.title)}</figcaption>
  </figure>`;
}

export function introCard(c, name) {
  const pe = PEOPLE[c.id] || {};
  const who = c.id === "you" ? name : pe.name;
  const title = c.title || pe.title;
  return `<article class="gcard intro" aria-labelledby="ct">
    <div class="gc-head"><span class="icon" aria-hidden="true">${c.face || pe.face}</span><div><p class="eyebrow">${esc(title)}</p><h2 id="ct">${esc(who)}</h2></div></div>
    <dl class="facts">
      <dt>The job</dt><dd>${esc(c.job)}</dd>
      <dt>Around the office</dt><dd>${esc(c.trait)}</dd>
    </dl>
    <figure class="th small">
      <div class="th-frame"><blockquote><p>“${lineHtml(c.line, name)}”</p></blockquote></div>
      <figcaption>${lowerThird(who, title)}</figcaption>
    </figure>
  </article>`;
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
    const cost = c.enabled ? `${c.hours}h` : `Need ${c.hours}h`;
    return `<button class="btn choice c-${c.key}" data-act="choose" data-key="${c.key}" ${c.enabled ? "" : "disabled"}>
      <span class="ci" aria-hidden="true">${icon}</span>
      <span class="ct"><b>${esc(label)}</b>${desc ? `<small>${esc(desc)}</small>` : ""}</span>
      <span class="cost">${cost}</span>
      <kbd aria-hidden="true">${i + 1}</kbd>
    </button>`;
  }).join("")}</div>`;
}

export function tipBox(text, id) {
  return `<aside class="tip" role="note"><p><b>Tip.</b> ${esc(text)}</p><button class="btn small" data-act="tipDone" data-tip="${id}">Got it</button></aside>`;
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
