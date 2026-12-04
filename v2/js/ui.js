// Rendering helpers. Everything returns HTML strings; main.js wires clicks
// through data-act attributes.
import { CONFIG } from "./config.js";
import { PAGE_BY_ID, truePriority } from "../data/pages.js";
import { OFFICES, CHARACTERS } from "../data/characters.js";
import { PROBLEMS } from "../data/artifacts.js";
import { ACTION_INFO, LENGTH_LABEL, PRIORITY_QUOTE } from "../data/text.js";
import { EVENT_BY_ID } from "./events.js";
import { SURPRISE_BY_ID } from "./deck.js";
import { requestFor, problemByUid } from "./state.js";
import { problemVars } from "./scoring.js";
import { visibleFacts, discrepancies, isShaky } from "./truth.js";
import { patronOf, quoteBack, fill as fillVars, shortNames, CHAR_IDS } from "./characters.js";

export const $ = (sel) => document.querySelector(sel);

export function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export const fmtN = (n) => Number(n).toLocaleString("en-US");
export const fmtH = (h) => (Number.isInteger(h) ? String(h) : h.toFixed(1)) + "h";
export const fmtClock = (ms) => { const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
export const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const fill = (str, vars) => String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));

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
  const n = Math.max(-3, Math.min(3, g)) + 3;
  return "■".repeat(n) + "□".repeat(6 - n);
}

/* ---------- chrome ---------- */

export function toolbar(crumbs) {
  return `<div class="crumbs">${crumbs.map(esc).join(" › ")}</div><div class="saved" id="saved">Last saved 2 seconds ago</div>`;
}

export function hud(s) {
  const pct = Math.max(0, Math.min(100, (s.hours / CONFIG.capacity) * 100));
  const left = CONFIG.weeks - s.week;
  const launch = left === 0 ? "Launch is Friday" : left === 1 ? "Launch week minus one" : `Launch in ${left + 1} weeks`;
  const unhappy = CHAR_IDS.filter((c) => s.mood[c] < 0).length;
  const clock = s.relaxed
    ? `<div class="hours small muted">Relaxed mode: no clock</div>`
    : `<div class="hours"><span class="small">Clock</span>
        <div class="meter clockm" id="clockmeter" role="timer" aria-label="Time left this week"><i id="clockfill" style="width:${(s.clockMs / (CONFIG.clockSeconds * 1000)) * 100}%"></i></div>
        <span class="num" id="clocknum">${fmtClock(s.clockMs)}</span></div>`;
  return `<section class="panel hud${left <= 1 ? " late" : ""}" aria-label="Status">
    <span class="wk">Week ${s.week} of ${CONFIG.weeks}</span>
    <button class="linkbtn" data-act="stakeholders">People${unhappy ? ` · <b style="color:var(--bad)">${unhappy} unhappy</b>` : ""}</button>
    <span class="launch">${launch}</span>
    <div class="hours"><span class="small">Team hours</span>
      <div class="meter${pct < 25 ? " low" : ""}" role="meter" aria-valuemin="0" aria-valuemax="${CONFIG.capacity}" aria-valuenow="${s.hours}" aria-label="Team hours left"><i style="width:${pct}%"></i></div>
      <span class="num">${fmtH(s.hours)} / ${CONFIG.capacity}</span></div>
    ${clock}
  </section>`;
}

export function updateClock(s) {
  const f = $("#clockfill"), n = $("#clocknum"), m = $("#clockmeter");
  if (!f) return;
  const ms = s.clockMs;
  f.style.width = `${(ms / (CONFIG.clockSeconds * 1000)) * 100}%`;
  n.textContent = fmtClock(ms);
  m.classList.toggle("warn", ms <= CONFIG.clockWarnSeconds * 1000);
}

/* ---------- cards ---------- */

function tabs(active, extra = "") {
  return `<div class="tabs"><span class="tab on">${esc(active)}</span>${extra}</div>`;
}

function srcTag(src) {
  if (!src) return "";
  const shaky = isShaky(src);
  return `<span class="src${shaky ? " shaky" : ""}" title="${shaky ? "Shaky source" : "Reliable source"}">${shaky ? "⚠ " : ""}${esc(src)}</span>`;
}

function shownVal(field, v) {
  if (field === "visits" || field === "inbound") return fmtN(v);
  if (field === "required") return v ? `<span class="pill req">⚠ Required: ${esc(v)}</span>` : `<span class="muted">None</span>`;
  if (field === "complexity") return esc(LENGTH_LABEL[v]);
  if (field === "priority") return `<span class="pill ${v === "Critical" ? "warn" : v === "Can go" ? "draft" : "info"}">${esc(v)}</span>`;
  return esc(v);
}

// facts: what to display. opts.diff: {field: wrongValue} after an audit.
export function pageCard(page, facts, opts = {}) {
  const owner = OFFICES[page.owner];
  const parent = page.parent ? PAGE_BY_ID[page.parent] || { path: "/" + page.parent } : null;
  const diff = opts.diff || {};
  const audited = !!facts.audited;
  const row = (label, field) => {
    const val = diff[field] !== undefined
      ? `<s class="lie">${diff[field] === null ? "None" : field === "complexity" ? esc(LENGTH_LABEL[diff[field]].split(" (")[0]) : field === "required" || field === "priority" ? esc(diff[field]) : fmtN(diff[field])}</s> ${shownVal(field, facts[field])}`
      : shownVal(field, facts[field]);
    const tag = audited ? `<span class="src ok">✔ Audited${diff[field] !== undefined ? " · was wrong" : ""}</span>` : srcTag(facts.src?.[field]);
    return `<dt>${label}</dt><dd>${val}<div>${tag}</div></dd>`;
  };
  const patron = opts.patron ? `<dt>Patron</dt><dd>${esc(CHARACTERS[opts.patron].short)} <span class="sub">(${mood(opts.mood)})</span></dd>` : "";
  return `<article class="panel card" aria-labelledby="cardtitle">
    ${tabs("Edit Record", '<span class="tab">Revisions</span><span class="tab">SEO</span>')}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(page.title)}</h2>${audited ? '<span class="pill ok">Audited</span>' : '<span class="pill draft">Legacy</span>'}</div>
      <div class="path">${esc(page.path)}</div>
      <dl class="fields">
        <dt>Owner</dt><dd>${esc(owner.name)}</dd>
        ${patron}
        <dt>Owner says</dt><dd>${shownVal("priority", facts.priority)}${diff.priority !== undefined ? ` <span class="sub">(claimed <s class="lie">${esc(diff.priority)}</s>)</span>` : ` <span class="sub">${esc(PRIORITY_QUOTE[facts.priority])}</span>`}</dd>
        ${row("Visits / mo", "visits")}
        <dt>Last updated</dt><dd>${esc(page.updated)} <span class="sub">(${age(page.updated)})</span></dd>
        ${row("Inbound links", "inbound")}
        ${row("Required", "required")}
        ${row("Page length", "complexity")}
        <dt>Redirects to</dt><dd>${parent ? esc(parent.path) : '<span class="muted">n/a (top level)</span>'}</dd>
      </dl>
    </div>
  </article>`;
}

function gamePageCard(s, id) {
  const page = PAGE_BY_ID[id];
  const facts = visibleFacts(s, id);
  const c = patronOf(page);
  return pageCard(page, facts, { diff: facts.audited ? discrepancies(s, id) : {}, patron: c, mood: c ? s.mood[c] : 0 });
}

export function requestCard(charId, r, s, step) {
  const ch = CHARACTERS[charId];
  const n = step ? Number(step[0]) : null;
  const escalated = step && step.endsWith("d");
  const grudge = s ? quoteBack(s, charId) : null;
  const g = s ? s.mood[charId] : null;
  return `<article class="panel card" aria-labelledby="cardtitle">
    ${tabs("Request", `<span class="tab">Thread (${n ? 4 * n + 3 : 14})</span>`)}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(r.title)}</h2><span class="pill ${escalated ? "req" : "info"}">${escalated ? "Escalated" : "Must-have"}</span></div>
      <div class="ticket">From: ${esc(ch.name)}, ${esc(ch.title)}${r.cc ? `<br>Cc: ${esc(r.cc)}` : ""}${n ? `<br>Request ${n} of 3` : ""}</div>
      ${grudge ? `<div class="grudge">${esc(grudge)}</div>` : ""}
      <div class="quote">${esc(r.body)}</div>
      <dl class="fields">
        <dt>Estimate</dt><dd>${fmtH(r.cost)}</dd>
        ${g === null ? "" : `<dt>Mood</dt><dd><span class="dots" aria-hidden="true">${dots(g)}</span> <span class="sub">${mood(g)}</span></dd>`}
        ${s ? `<dt>Known for</dt><dd class="sub" style="font-family:var(--sans)">${esc(ch.trait)}</dd>` : ""}
      </dl>
    </div>
  </article>`;
}

export function problemCard(s, p) {
  const t = PROBLEMS[p.type];
  const vars = problemVars(p);
  const page = p.pageId ? PAGE_BY_ID[p.pageId] : null;
  return `<article class="panel card" aria-labelledby="cardtitle">
    ${tabs("Ticket", '<span class="tab">Watchers (9)</span>')}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(fill(t.title, vars))}</h2><span class="pill ${p.major ? "req" : "warn"}">${p.major ? "Priority: Critical" : "Priority: High"}</span></div>
      <div class="ticket">#${10400 + p.uid} · opened by Help Desk${page ? ` · ${esc(page.path)}` : ""}${p.label && !page ? ` · re: ${esc(p.label)}` : ""}</div>
      <div class="quote">${esc(fill(t.body, vars))}</div>
      <dl class="fields">
        <dt>If fixed</dt><dd>${fmtH(p.fix)}</dd>
        <dt>If ignored</dt><dd>Carried into launch <span class="sub">${p.major ? "(and it may not stay quiet)" : "(it will be in the report)"}</span></dd>
      </dl>
      <p class="small center" style="margin:8px 0 0"><button class="linkbtn" data-act="viewArtifact">View the evidence again</button></p>
    </div>
  </article>`;
}

export function eventCard(card) {
  const ev = EVENT_BY_ID[card.ref];
  const c = card.char ? CHARACTERS[card.char] : null;
  const vars = c ? { contact: c.short } : {};
  return `<article class="panel card" aria-labelledby="cardtitle">
    ${tabs("System Notice")}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(fill(ev.title, vars))}</h2><span class="pill warn">Event</span></div>
      <p>${esc(fill(ev.body, vars))}</p>
    </div>
  </article>`;
}

export function surpriseCard(s, card) {
  const def = SURPRISE_BY_ID[card.ref];
  const vars = { ...shortNames(), ...(s.surpriseCtx || {}) };
  return `<article class="panel card surprise" aria-labelledby="cardtitle">
    ${tabs("Surprise", '<span class="tab">Unplanned</span>')}
    <div class="body">
      <div class="rectitle"><h2 id="cardtitle" tabindex="-1">${esc(def.title)}</h2><span class="pill req">Not in the plan</span></div>
      <div class="ticket">${esc(def.from)} · ${esc(fill(def.path, vars))}</div>
      <div class="quote">${esc(fill(def.body, vars))}</div>
      <dl class="fields">${def.options.map((o) => `<dt>${esc(o.label)}</dt><dd>${o.hours ? fmtH(o.hours) : o.nextWeekHours ? `−${o.nextWeekHours}h next week` : "0h"}</dd>`).join("")}</dl>
    </div>
  </article>`;
}

export function cardHtml(s, card) {
  if (card.kind === "page") return gamePageCard(s, card.ref);
  if (card.kind === "request") return requestCard(card.ref, requestFor(card), s, card.step);
  if (card.kind === "problem") return problemCard(s, problemByUid(s, card.ref));
  if (card.kind === "event") return eventCard(card);
  if (card.kind === "surprise") return surpriseCard(s, card);
  return "";
}

/* ---------- loud artifacts ---------- */

const ARTIFACT_TITLE = { email: "New mail (Reply All)", screenshot: "Screenshot attached", news: "Breaking", social: "Trending on campus" };

export function artifactFor(p) {
  const t = PROBLEMS[p.type];
  return t.artifacts[p.artifact % t.artifacts.length];
}
export function artifactTitle(p) {
  return ARTIFACT_TITLE[artifactFor(p).format];
}

function browserFrame(url, inner, caption) {
  return `<figure class="shot"><div class="browser"><div class="bar"><span class="dotsx">● ● ●</span><span class="addr">centralstate.edu${esc(url === "/" ? "" : url)}</span></div>
    <div class="view">${inner}</div></div><figcaption>${esc(caption)}</figcaption></figure>`;
}

const VIEWS = {
  "404": () => `<div class="v404"><div class="big">404</div><p>The page you are looking for has been migrated.</p><p class="small">🐦 The heron could not find it either.</p></div>`,
  loop: () => `<div class="verr"><div class="big">⟳</div><p><b>This page isn't working</b></p><p class="small">centralstate.edu redirected you too many times.</p><p class="small mono">ERR_TOO_MANY_REDIRECTS</p></div>`,
  mangled: () => `<div class="vmangled"><p class="mono">{{page.title}}</p><p>Lorem ipsum ##SECTION_2## <u>click here</u> <u>click here</u> <u>click here</u></p><div class="smear">TABLE 1 TABLE 2 TABLE 3 all of it in one line no headings Policy 4.2(b) see appendix</div><p class="mono small">[object Object]</p></div>`,
  carousel: () => `<div class="vcar"><div class="slide">SLIDE 4 OF 7: “Innovation, Reimagined, Together”</div><div class="pips">○ ○ ○ ● ○ ○ ○</div><p class="small">(no pause button)</p></div>`,
  plugin: () => `<div class="verr"><div class="big">🧩</div><p><b>This plugin is not supported</b></p><p class="small">Bridge-Load Simulator 2008 requires a plugin your browser removed years ago.</p></div>`,
  journey: () => `<div class="vjourney"><button class="journeybtn" tabindex="-1">Journey</button><p class="small muted">That's the whole navigation.</p></div>`,
  form: () => `<div class="vform"><h4>Support Heron Fest 2015!</h4><p class="small">See you next spring!</p><div class="fakefield">Card number ▢▢▢▢ ▢▢▢▢ ▢▢▢▢ ▢▢▢▢</div><div class="fakebtn">Give now</div></div>`,
  undefined: () => `<div class="vundef"><p><b>Homecoming Weekend</b><br>undefined, undefined · undefined</p><p><b>Fall Commencement</b><br>undefined · Location: undefined</p><p><b>undefined</b><br>undefined</p></div>`,
};

export function artifactHtml(s, p) {
  const a = artifactFor(p);
  const vars = { ...problemVars(p), title: p.type === "news" ? (p.label || problemVars(p).title) : problemVars(p).title };
  const f = (x) => esc(fill(x, vars));
  if (a.format === "email") {
    const msgs = a.thread.map((m, i) => `<div class="mail"><div class="mh"><b>${f(m.from)}</b>${m.cc ? `<span class="cc">cc: ${m.cc.map(f).join(", ")}</span>` : ""}<span class="when">${["9:02 AM", "9:14 AM", "10:47 AM", "11:58 AM", "4:55 PM", "4:56 PM"][i] || ""}</span></div><p>${f(m.body)}</p></div>`).join("");
    return `<div class="art email"><div class="subj">${f(a.subject)}</div>${msgs}</div>`;
  }
  if (a.format === "screenshot") return `<div class="art">${browserFrame(fill(a.url, vars), VIEWS[a.view]?.() || "", fill(a.caption, vars))}</div>`;
  if (a.format === "news") {
    return `<div class="art news"><div class="masthead">${f(a.outlet)}</div><div class="section">${f(a.section)}</div>
      <h3 class="headline">${f(a.headline)}</h3><p class="dek">${f(a.dek)}</p><div class="byline">${f(a.byline)} · Week ${s.week}</div>
      <blockquote>“${f(a.quote)}”<cite>— ${f(a.quoteBy)}</cite></blockquote></div>`;
  }
  if (a.format === "social") {
    return `<div class="art social">${a.posts.map((x) => `<div class="post"><div class="who"><span class="avatar" aria-hidden="true">${esc(x.name[0])}</span><b>${f(x.name)}</b> <span class="handle">${esc(x.handle)}</span></div><p>${f(x.text)}</p><div class="meta">♥ ${fmtN(x.likes)} · ↩ ${fmtN(x.replies)}</div></div>`).join("")}</div>`;
  }
  return "";
}

/* ---------- action bar ---------- */

export function actionBar(choices, hint = "") {
  const n = choices.length;
  const btns = choices.map((c) => {
    const h = c.hours === undefined || c.hours === null ? "" :
      c.hours < 0 ? `+${fmtH(-c.hours)}` : c.hours === 0 ? "0h" : `−${fmtH(c.hours)}`;
    const title = c.reason || ACTION_INFO[c.key]?.help || "";
    return `<button class="btn${c.primary ? " primary" : ""}${c.secondary ? " audit" : ""}" data-act="${esc(c.act || "choose")}" data-arg="${esc(c.key)}"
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
  toastTimer = setTimeout(() => t.classList.remove("on"), 3600);
}

/* ---------- modal ---------- */

let onModalClose = null;
export function openModal(title, html, opts = {}) {
  const m = $("#modal");
  onModalClose = opts.onClose || null;
  m.innerHTML = `<div class="panel${opts.loud ? " loud" : ""}" role="dialog" aria-modal="true" aria-labelledby="modaltitle">
    <div class="wintitle"><span id="modaltitle">${esc(title)}</span><button data-act="closeModal" aria-label="Close">✕</button></div>
    <div class="body">${html}</div></div>`;
  m.hidden = false;
  (m.querySelector("[data-autofocus]") || m.querySelector("button"))?.focus();
  opts.onOpen?.();
}
export function closeModal() {
  const m = $("#modal");
  if (m.hidden) return;
  m.hidden = true;
  m.innerHTML = "";
  const cb = onModalClose;
  onModalClose = null;
  cb?.();
}
export const modalOpen = () => !$("#modal").hidden;

export function stakeholdersHtml(s) {
  const rows = CHAR_IDS.map((c) => {
    const ch = CHARACTERS[c];
    const g = s.grudges[c].slice(-3).reverse();
    return `<tr><td><b>${esc(ch.name)}</b><div class="muted small">${esc(ch.title)}</div><div class="small">${esc(ch.trait)}</div>
      ${g.length ? `<div class="small" style="margin-top:4px"><b>Remembers:</b><ul class="grudges">${g.map((x) => `<li>Week ${x.week}: ${esc(x.text)}</li>`).join("")}</ul></div>` : ""}</td>
      <td><span class="dots" aria-hidden="true">${dots(s.mood[c])}</span><div class="mood">${mood(s.mood[c])}</div></td></tr>`;
  }).join("");
  return `<p class="small">Five people care about this migration more than anyone should. Mood rises when you rebuild their pages and accept their requests. It falls when you defer or delete their pages, or decline them. They remember. At the bottom, they escalate.</p>
    <table class="grid"><tr><th>Person</th><th>Mood</th></tr>${rows}</table>`;
}

export function helpHtml() {
  const c = CONFIG.cost;
  const row = (k, cost) => `<tr><td><b>${ACTION_INFO[k].label}</b></td><td class="n">${cost}</td><td>${esc(ACTION_INFO[k].help)}</td></tr>`;
  return `<p>You run the web team at Central State University. The new CMS launches in ${CONFIG.weeks} weeks, no matter what. Each week your team has <b>${CONFIG.capacity} hours</b> and <b>${CONFIG.clockSeconds / 60} minutes</b> of real time. Every page on the old site arrives as a card.</p>
  <table class="grid"><tr><th>Action</th><th>Hours</th><th>What it does</th></tr>
    ${row("audit", CONFIG.auditCost)}${row("rebuild", `${c.rebuild.low}–${c.rebuild.high}`)}${row("template", c.template)}${row("redirect", c.redirect)}${row("sunset", c.sunset)}${row("phase2", c.phase2)}
  </table>
  <h3 style="margin-top:10px">The data lies</h3>
  <p class="small">Every number has a source tag. <span class="src">Analytics</span> and <span class="src">Legal register</span> are usually right. <span class="src shaky">⚠ Owner says</span>, <span class="src shaky">⚠ Crawl 2019</span> and broken analytics tags often aren't. Owners say everything is critical. <b>Audit</b> to see the truth. Rebuild estimates come from the length you can see, so a 'short' page can bill you for a long one.</p>
  <h3>The clock</h3>
  <p class="small">Each week has a real-time clock. When it runs out, everything left is pushed to Phase 2 and the people waiting on you notice. The clock pauses while a pop-up is open. Prefer no clock? Turn on Relaxed mode before you start a run.</p>
  <h3>People and consequences</h3>
  <p class="small">Five recurring people send requests in chains. Decline one and the next ask gets bigger. They remember. Bad calls come back later as emails, screenshots, news stories and posts, often the week before launch. Ignore a big one and it may make the news.</p>
  <h3>Launch</h3>
  <p class="small">The launch score weighs <b>quality</b> of the pages that matter (by real traffic), <b>coverage</b> of required content, top pages and cleanup, and the five people's <b>goodwill</b>. Open tickets subtract. A few strong pages beat facelifting everything.</p>
  <p class="small muted">Progress saves automatically after every decision, including the clock.</p>`;
}

export function scoresHtml(scores, highlight) {
  if (!scores.length) return `<p class="muted small">No launches yet. The bar is on the floor.</p>`;
  return `<table class="grid"><tr><th>#</th><th>Grade</th><th>Score</th><th>Date</th></tr>${scores.map((x, i) =>
    `<tr${highlight && x.id === highlight ? ' style="background:var(--warn-bg)"' : ""}><td>${i + 1}</td><td><b>${esc(x.grade)}</b>${x.relaxed ? ' <span class="pill draft">Relaxed</span>' : ""}</td><td class="n">${x.score}</td><td>${esc(x.date)}</td></tr>`).join("")}</table>`;
}

export { truePriority, fillVars };
