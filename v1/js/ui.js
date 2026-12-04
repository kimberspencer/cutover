// Rendering helpers. Everything returns HTML strings; main.js wires clicks
// through data-act attributes.
import { CONFIG } from "./config.js";
import { PAGE_BY_ID } from "../data/pages.js";
import { OFFICES } from "../data/stakeholders.js";
import { ACTION_INFO, PROBLEM_TEXT, LENGTH_LABEL } from "../data/text.js";
import { EVENT_BY_ID } from "./events.js";
import { REQUEST_BY_ID, problemByUid } from "./state.js";
import { problemVars } from "./scoring.js";

export const $ = (sel) => document.querySelector(sel);

export function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export const fmtN = (n) => Number(n).toLocaleString("en-US");
export const fmtH = (h) => (Number.isInteger(h) ? String(h) : h.toFixed(1)) + "h";
export const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function fill(str, vars) {
  return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
}

const NOW = { y: 2026, m: 12 };
function age(updated) {
  const [y, m] = updated.split("-").map(Number);
  const months = (NOW.y - y) * 12 + (NOW.m - m);
  if (months < 1) return "this month";
  if (months < 12) return `${months} mo ago`;
  const yrs = Math.floor(months / 12);
  return `${yrs} yr${yrs > 1 ? "s" : ""} ago`;
}

export function mood(g) {
  if (g >= 3) return "Delighted";
  if (g === 2) return "Pleased";
  if (g === 1) return "Cautiously optimistic";
  if (g === 0) return "Neutral";
  if (g === -1) return "Concerned";
  if (g === -2) return "Escalation-adjacent";
  return "Escalated";
}
function dots(g) {
  const n = Math.max(-3, Math.min(3, g)) + 3; // 0..6
  return "■".repeat(n) + "□".repeat(6 - n);
}

/* ---------- chrome ---------- */

export function toolbar(crumbs) {
  return `<div class="crumbs">${crumbs.map(esc).join(" › ")}</div><div class="saved" id="saved">Last saved 2 seconds ago</div>`;
}

export function hud(s) {
  const pct = Math.max(0, Math.min(100, (s.hours / CONFIG.capacity) * 100));
  const left = CONFIG.weeks - s.week;
  const launch = left === 0 ? "Launch is Friday" : `Launch in ${left + 1} weeks`;
  const unhappy = Object.values(s.goodwill).filter((g) => g < 0).length;
  return `<section class="panel hud" aria-label="Status">
    <span class="wk">Week ${s.week} of ${CONFIG.weeks}</span>
    <button class="linkbtn" data-act="stakeholders">Stakeholders${unhappy ? ` · <b style="color:var(--bad)">${unhappy} unhappy</b>` : ""}</button>
    <span class="launch">${launch}</span>
    <div class="hours"><span class="small">Team hours</span>
      <div class="meter${pct < 25 ? " low" : ""}" role="meter" aria-valuemin="0" aria-valuemax="${CONFIG.capacity}" aria-valuenow="${s.hours}" aria-label="Team hours left"><i style="width:${pct}%"></i></div>
      <span class="num">${fmtH(s.hours)} / ${CONFIG.capacity}</span></div>
  </section>`;
}

/* ---------- cards ---------- */

function tabs(active, extra = "") {
  return `<div class="tabs"><span class="tab on">${esc(active)}</span>${extra}</div>`;
}

export function pageCard(page) {
  const owner = OFFICES[page.owner];
  const parent = page.parent ? PAGE_BY_ID[page.parent] || { path: "/" + page.parent } : null;
  const req = page.required
    ? `<span class="pill req">⚠ Required: ${esc(page.required)}</span>`
    : `<span class="muted">None</span>`;
  return `<article class="panel card" aria-labelledby="cardtitle">
    ${tabs("Edit Record", '<span class="tab">Revisions</span><span class="tab">SEO</span>')}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(page.title)}</h2><span class="pill draft">Legacy</span></div>
      <div class="path">${esc(page.path)}</div>
      <dl class="fields">
        <dt>Owner</dt><dd>${esc(owner.name)}<div class="sub">${esc(owner.contact)}, ${esc(owner.role)}</div></dd>
        <dt>Visits / mo</dt><dd>${fmtN(page.visits)}</dd>
        <dt>Last updated</dt><dd>${esc(page.updated)} <span class="sub">(${age(page.updated)})</span></dd>
        <dt>Inbound links</dt><dd>${fmtN(page.inbound)}</dd>
        <dt>Required</dt><dd>${req}</dd>
        <dt>Page length</dt><dd>${esc(LENGTH_LABEL[page.complexity])}</dd>
        <dt>Redirects to</dt><dd>${parent ? esc(parent.path) : '<span class="muted">n/a (top level)</span>'}</dd>
      </dl>
    </div>
  </article>`;
}

export function requestCard(r, s) {
  const o = OFFICES[r.office];
  const g = s ? s.goodwill[r.office] : null;
  return `<article class="panel card" aria-labelledby="cardtitle">
    ${tabs("Request", '<span class="tab">Thread (14)</span>')}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(r.title)}</h2><span class="pill info">Must-have</span></div>
      <div class="ticket">From: ${esc(o.contact)}, ${esc(o.role)}</div>
      <div class="quote">${esc(r.body)}</div>
      <dl class="fields">
        <dt>Office</dt><dd>${esc(o.name)}</dd>
        <dt>Estimate</dt><dd>${fmtH(r.cost)}</dd>
        ${g === null ? "" : `<dt>Goodwill</dt><dd><span class="dots" aria-hidden="true">${dots(g)}</span> <span class="sub">${mood(g)}</span></dd>`}
      </dl>
    </div>
  </article>`;
}

export function problemCard(s, p) {
  const t = PROBLEM_TEXT[p.type];
  const vars = problemVars(p);
  const page = p.pageId ? PAGE_BY_ID[p.pageId] : null;
  return `<article class="panel card" aria-labelledby="cardtitle">
    ${tabs("Ticket", '<span class="tab">Watchers (9)</span>')}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(t.title)}</h2><span class="pill warn">Priority: High</span></div>
      <div class="ticket">#${10400 + p.uid} · opened by Help Desk${page ? ` · ${esc(page.path)}` : ""}</div>
      <div class="quote">${esc(fill(t.body, vars))}</div>
      <dl class="fields">
        <dt>If fixed</dt><dd>${fmtH(p.fix)}</dd>
        <dt>If ignored</dt><dd>Carried into launch <span class="sub">(it will be in the report)</span></dd>
      </dl>
    </div>
  </article>`;
}

export function eventCard(card) {
  const ev = EVENT_BY_ID[card.ref];
  const o = card.office ? OFFICES[card.office] : null;
  const vars = o ? { contact: o.contact, office: o.name } : {};
  return `<article class="panel card" aria-labelledby="cardtitle">
    ${tabs("System Notice")}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(fill(ev.title, vars))}</h2><span class="pill warn">Event</span></div>
      <p>${esc(fill(ev.body, vars))}</p>
    </div>
  </article>`;
}

export function cardHtml(s, card) {
  if (card.kind === "page") return pageCard(PAGE_BY_ID[card.ref]);
  if (card.kind === "request") return requestCard(REQUEST_BY_ID[card.ref], s);
  if (card.kind === "problem") return problemCard(s, problemByUid(s, card.ref));
  if (card.kind === "event") return eventCard(card);
  return "";
}

/* ---------- action bar ---------- */

export function actionBar(choices, hint = "") {
  const n = choices.length;
  const btns = choices.map((c) => {
    const h = c.hours === undefined || c.hours === null ? "" :
      c.hours < 0 ? `+${fmtH(-c.hours)}` : c.hours === 0 ? "0h" : `−${fmtH(c.hours)}`;
    const title = c.reason || ACTION_INFO[c.key]?.help || "";
    return `<button class="btn${c.primary ? " primary" : ""}" data-act="${esc(c.act || "choose")}" data-arg="${esc(c.key)}"
      ${c.enabled === false ? "disabled" : ""} title="${esc(title)}" aria-label="${esc(c.label)}${h ? ", " + esc(h) : ""}${c.reason ? ", " + esc(c.reason) : ""}">
      ${esc(c.label)}${h ? `<span class="h">${esc(h)}</span>` : ""}</button>`;
  }).join("");
  return `<div class="hint" id="hint">${esc(hint)}</div><div class="inner n${n}">${btns}</div>`;
}

/* ---------- stamp + toast ---------- */

export function stamp(text, bonus) {
  const wrap = $("#cardwrap");
  const card = wrap?.querySelector(".card");
  if (!wrap || !card) return 0;
  wrap.insertAdjacentHTML("beforeend", `<div class="stamp${bonus ? " bonus" : ""}" aria-hidden="true">${esc(text)}</div>`);
  if (reducedMotion()) return 150;
  setTimeout(() => card.classList.add("out"), 260);
  return 560;
}

let toastTimer;
export function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 3200);
}

/* ---------- modal ---------- */

export function openModal(title, html) {
  const m = $("#modal");
  m.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-labelledby="modaltitle">
    <div class="wintitle"><span id="modaltitle">${esc(title)}</span><button data-act="closeModal" aria-label="Close">✕</button></div>
    <div class="body">${html}</div></div>`;
  m.hidden = false;
  m.querySelector("button")?.focus();
}
export function closeModal() {
  const m = $("#modal");
  m.hidden = true;
  m.innerHTML = "";
}

export function stakeholdersHtml(s) {
  const rows = Object.entries(OFFICES).map(([id, o]) => {
    const g = s.goodwill[id];
    return `<tr><td>${esc(o.name)}<div class="muted small">${esc(o.contact)}</div></td>
      <td><span class="dots" aria-hidden="true">${dots(g)}</span><div class="mood">${mood(g)}</div></td></tr>`;
  }).join("");
  return `<p class="small">Goodwill rises when you accept requests and rebuild an office's pages. It falls when you decline, defer or delete their pages. Offices at the bottom escalate.</p>
    <table class="grid"><tr><th>Office</th><th>Goodwill</th></tr>${rows}</table>`;
}

export function helpHtml() {
  const c = CONFIG.cost;
  const row = (k, cost) => `<tr><td><b>${ACTION_INFO[k].label}</b></td><td class="n">${cost}</td><td>${esc(ACTION_INFO[k].help)}</td></tr>`;
  return `<p>You run the web team at Central State University. The new CMS launches in ${CONFIG.weeks} weeks, no matter what. Each week your team has <b>${CONFIG.capacity} hours</b>. Every page on the old site arrives as a card. Decide what happens to it.</p>
  <table class="grid"><tr><th>Action</th><th>Hours</th><th>What it does</th></tr>
    ${row("rebuild", `${c.rebuild.low}–${c.rebuild.high}`)}${row("template", c.template)}${row("redirect", c.redirect)}${row("sunset", c.sunset)}${row("phase2", c.phase2)}
  </table>
  <h3 style="margin-top:10px">Reading a card</h3>
  <p class="small"><b>Visits</b> are what matter most. <b>Inbound links</b> break if the page disappears. <b>Required</b> content (policy, accreditation, accessibility) has to survive the move. <b>Page length</b> hints at how badly a template will mangle it.</p>
  <h3>Consequences</h3>
  <p class="small">Bad calls don't announce themselves. They come back a week or three later as tickets. Fix them (hours) or ignore them (they count against you at launch). Run out of hours and the rest of the week's pages are pushed to Phase 2.</p>
  <h3>Launch</h3>
  <p class="small">The launch score weighs <b>quality</b> of the pages that matter (by traffic), <b>coverage</b> of required content, top pages and cleanup of old junk, and stakeholder <b>goodwill</b>. Open tickets subtract. A few strong pages beat facelifting everything.</p>
  <p class="small muted">Progress saves automatically after every decision.</p>`;
}

export function scoresHtml(scores, highlight) {
  if (!scores.length) return `<p class="muted small">No launches yet. The bar is on the floor.</p>`;
  return `<table class="grid"><tr><th>#</th><th>Grade</th><th>Score</th><th>Date</th></tr>${scores.map((x, i) =>
    `<tr${highlight && x.id === highlight ? ' style="background:var(--warn-bg)"' : ""}><td>${i + 1}</td><td><b>${esc(x.grade)}</b></td><td class="n">${x.score}</td><td>${esc(x.date)}</td></tr>`).join("")}</table>`;
}
