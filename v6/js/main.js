// Screens, input and saving. The rules live in state.js.
// v6 rule: don't make the player think. Show results with motion, color and the
// meters, not sentences.
import { CONFIG } from "./config.js";
import { newSeed } from "./rng.js";
import * as G from "./state.js";
import * as UI from "./ui.js";
import * as store from "./storage.js";
import { computeScore } from "./scoring.js";
import { shortTips, HEADLINES } from "./report.js";
import { PEOPLE, PEOPLE_IDS, CAST, CLOSING } from "../data/people.js";
import { HELP } from "../data/text.js";

const $ = (sel) => document.querySelector(sel);
const screen = () => $("#screen");
const esc = UI.esc;

let s = null;
// What the last choice changed, shown on the next screen(s): the score before it
// (bars slide from there), mood shifts (faces bounce, one line in words) and the
// hours before it (battery cells drain).
let fx = {};

function save() { if (s) store.saveGame(s); }
const live = () => computeScore(s.decisions);

/* ---------- modal (menu and help only) ---------- */

let lastFocus = null;
function openModal(title, html) {
  lastFocus = document.activeElement;
  const m = $("#modal");
  m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="mt">
    <div class="sheet-head"><h2 id="mt">${esc(title)}</h2><button class="btn small" data-act="closeModal">Close</button></div>
    <div class="sheet-body">${html}</div></div>`;
  m.hidden = false;
  (m.querySelector("[data-autofocus]") || m.querySelector("button")).focus();
}
function closeModal() {
  const m = $("#modal");
  if (m.hidden) return;
  m.hidden = true;
  m.innerHTML = "";
  lastFocus?.focus?.();
}

function showMenu() {
  const inRun = s && s.screen !== "report";
  openModal("Menu", `<div class="stack">
    <button class="btn" data-act="help" data-autofocus>How to play</button>
    ${inRun ? `<button class="btn" data-act="quit">Save and quit</button>
    <button class="btn danger" data-act="restart">Start over</button>` : ""}
    <a class="btn" href="../">All versions</a>
  </div>`);
}

/* ---------- title ---------- */

function showTitle() {
  closeModal();
  s = null;
  const saved = store.loadGame();
  const canContinue = saved && saved.screen !== "report";
  screen().innerHTML = `
    <section class="hero">
      <h1>Cutover</h1>
      <p class="lead">Four weeks to launch a website. Everyone wants something.</p>
      <div class="stack">
        ${canContinue ? `<button class="btn primary" data-act="continue">Continue <small>Week ${saved.week}</small></button>` : ""}
        <button class="btn ${canContinue ? "" : "primary"}" data-act="cast">New game</button>
        <button class="btn" data-act="help">How to play</button>
      </div>
    </section>
    <section class="panel"><h2>Past launches</h2>${UI.scoresHtml(store.getScores())}</section>
    <p class="foot">All fictional. <a href="../">All versions</a></p>`;
  focusMain();
}

/* ---------- the game ---------- */

// The whole cast on one screen, your name field in your own box. One tap to start.
function showCast() {
  closeModal();
  s = null;
  const prefs = store.getPrefs();
  screen().innerHTML = `<section class="meet">
    <h1>Meet your coworkers</h1>
    <p class="lead">🎥 A documentary crew is following your team.</p>
    <form id="nameForm" autocomplete="off">
      ${UI.castList(CAST, prefs.name || "")}
      <button class="btn primary start" type="submit">Start</button>
    </form>
  </section>`;
  focusMain();
}

function beginGame(name) {
  closeModal();
  store.setPrefs({ name: name.trim() });
  s = G.newGame(newSeed(), { name });
  fx = {};
  save();
  render();
}

function render() {
  closeModal();
  if (!s) return showTitle();
  if (s.screen === "week") renderWeek();
  else if (s.screen === "talk") renderTalk();
  else if (s.screen === "weekEnd") renderWeekEnd();
  else if (s.screen === "closing") renderClosing();
  else renderReport();
  focusMain();
}

function focusMain() {
  const h = screen().querySelector("h1, h2");
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  window.scrollTo(0, 0);
}

// The mood words show once, on the first screen after the choice. The faces
// bounce, the bars slide and the battery drains on the next card, so you see
// all of it even when a talking head comes first.
function takeShift() { const sh = fx.shift || {}; fx.shift = null; fx.bounce = sh; return sh; }
function takeBounce() { const b = fx.bounce || fx.shift || {}; fx.bounce = null; return b; }
function takeOnce(k) { const v = fx[k]; fx[k] = undefined; return v; }

function renderWeek() {
  const card = G.currentCard(s);
  const moods = G.moods(s);
  let cardHtml, extra = {};
  if (card.kind === "page") cardHtml = UI.pageCard(G.pageView(s, card.id), { canCheck: G.canCheck(s, card) });
  else if (card.kind === "person") {
    const st = G.personStep(s, card);
    cardHtml = UI.personCard(card.who, st.key, st.data);
    extra.personName = PEOPLE[card.who].short;
  } else cardHtml = UI.officeCard(card.id);
  const fresh = fx.shift || {};
  const bounce = takeBounce();
  fx.shift = null;
  const now = live();
  screen().innerHTML = `${UI.hud(s, moods, { shift: bounce, notes: Object.keys(fresh).length > 0, before: takeOnce("before"), now, prev: takeOnce("prev") || now })}
    <div class="cardwrap">${cardHtml}</div>
    ${UI.choiceButtons(card, G.choicesFor(s, card), extra)}`;
}

function renderTalk() {
  const t = s.talk;
  const next = s.after === "weekEnd" ? "Finish the week" : s.after === "closing" ? "Launch day" : "Next";
  screen().innerHTML = `<section class="talk">
    ${UI.shiftNotes(takeShift(), G.moods(s))}
    <h1 class="sr-only">${esc(PEOPLE[t.who].short)}, to the camera</h1>
    ${UI.talkingHead(t.who, t.line, s.name)}
    <button class="btn primary" data-act="endTalk">${next}</button>
  </section>`;
}

function renderWeekEnd() {
  const now = live();
  const moods = G.moods(s);
  screen().innerHTML = `<section class="panel center weekend">
    <h1>Week ${s.week} done</h1>
    ${UI.meters(now, takeOnce("prev") || now)}
    ${UI.moodChips(moods, fx.shift || fx.bounce || {})}
    ${UI.shiftNotes(takeShift(), moods)}
    ${s.hours ? `<p class="carry">🔋 +${s.hours} hour${s.hours === 1 ? "" : "s"} carry over</p>` : ""}
    <button class="btn primary" data-act="nextWeek">Start week ${s.week + 1}${s.week + 1 === CONFIG.weeks ? " · last week" : ""}</button>
  </section>`;
}

function renderClosing() {
  const m = s.result.moods;
  const heads = ["kit", ...PEOPLE_IDS.filter((id) => id !== "kit")]
    .map((id) => UI.talkingHead(id, CLOSING[id][G.closingBucket(m[id])], s.name)).join("");
  screen().innerHTML = `<section class="closing">
    <p class="kicker">🚀 Launch day</p>
    <h1>How did ${esc(s.name)} do?</h1>
    <div class="heads-list">${heads}</div>
    <button class="btn primary" data-act="toReport">See your grade</button>
  </section>`;
}

function renderReport() {
  const r = s.result;
  if (!r.saved) {
    const id = `${s.seed}-${Date.now()}`;
    store.addScore({ id, score: r.score, grade: r.grade, date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) });
    r.saved = id;
    save();
  }
  const zero = { parts: { pages: { score: 0 }, people: { score: 0 }, cleanup: { score: 0 } }, grade: r.grade, exact: r.exact };
  const tipList = shortTips(s.decisions, s.hours).map((t) =>
    `<li><span><b>${esc(t.what)}</b><small>${esc(t.fix)}</small></span>${t.pts ? `<span class="pts">+${t.pts}</span>` : ""}</li>`).join("");
  screen().innerHTML = `<section class="panel report">
      <p class="kicker">Launch report</p>
      <div class="overall">${UI.gradeBadge(r.grade, "huge pop")}<div><h1>${r.score} <span>of 100</span></h1><p>${esc(HEADLINES[r.grade])}</p></div></div>
      ${UI.meters(r, zero, { final: true })}
    </section>
    ${tipList ? `<section class="panel"><h2>Next time</h2><ol class="next">${tipList}</ol></section>` : ""}
    <div class="stack"><button class="btn primary" data-act="playAgain">Play again</button><button class="btn" data-act="title">Title screen</button></div>
    <section class="panel"><h2>Past launches</h2>${UI.scoresHtml(store.getScores(), r.saved)}</section>`;
}

/* ---------- cost preview on the battery ---------- */

// Pressing, hovering or focusing a choice lights the cells it would use.
function preview(el) {
  const cells = screen().querySelector(".battery .cells");
  if (!cells) return;
  clearPreview();
  const cost = Number(el.dataset.cost || 0), hours = Number(cells.dataset.hours);
  const list = cells.querySelectorAll("i");
  for (let i = Math.max(0, hours - cost); i < hours; i++) list[i]?.classList.add("p");
  const count = screen().querySelector(".bcount b");
  if (count && cost) { count.textContent = Math.max(0, hours - cost); count.parentElement.classList.add("prev"); }
  if (el.disabled) cells.closest(".battery").classList.add("short");
}
function clearPreview() {
  const b = screen().querySelector(".battery");
  if (!b) return;
  b.classList.remove("short");
  b.querySelectorAll("i.p").forEach((i) => i.classList.remove("p"));
  const count = screen().querySelector(".bcount b");
  if (count) { count.textContent = b.querySelector(".cells").dataset.hours; count.parentElement.classList.remove("prev"); }
}
const costEl = (e) => e.target.closest?.("[data-cost]");
document.addEventListener("pointerdown", (e) => { const el = costEl(e); if (el) preview(el); });
document.addEventListener("pointerover", (e) => { const el = costEl(e); if (el && e.pointerType === "mouse") preview(el); });
document.addEventListener("pointerout", (e) => { const el = costEl(e); if (el && !el.contains(e.relatedTarget)) clearPreview(); });
document.addEventListener("pointercancel", clearPreview);
document.addEventListener("focusin", (e) => { const el = costEl(e); if (el && el.matches(":focus-visible")) preview(el); });
document.addEventListener("focusout", (e) => { if (costEl(e)) clearPreview(); });

/* ---------- input ---------- */

// Remember what things looked like before a choice, so the next screen can animate.
function beforeChoice() { return { hours: s.hours, moods: G.moods(s), score: live() }; }
function afterChoice(b) {
  const m1 = G.moods(s);
  fx.shift = Object.fromEntries(PEOPLE_IDS.filter((id) => m1[id] !== b.moods[id]).map((id) => [id, m1[id] - b.moods[id]]));
  fx.before = b.hours;
  fx.prev = b.score;
}

const actions = {
  continue: () => { s = store.loadGame(); fx = {}; render(); },
  cast: () => showCast(),
  playAgain: () => beginGame(s?.name || store.getPrefs().name || ""),
  endTalk: () => { G.endTalk(s); save(); render(); },
  toReport: () => { s.screen = "report"; save(); render(); },
  title: () => { s = null; showTitle(); },
  help: () => openModal("How to play", HELP),
  menu: () => showMenu(),
  closeModal: () => closeModal(),
  quit: () => { save(); s = null; showTitle(); },
  restart: () => { store.clearGame(); showCast(); },
  check: () => {
    if (!s) return;
    const b = beforeChoice();
    if (G.choose(s, "check")) { afterChoice(b); save(); renderWeek(); }
  },
  choose: (el) => {
    if (!s || s.screen !== "week") return;
    const b = beforeChoice();
    if (G.choose(s, el.dataset.key)) { afterChoice(b); save(); render(); }
  },
  nextWeek: () => { G.nextWeek(s); fx = {}; save(); render(); },
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (el && !el.disabled && actions[el.dataset.act]) { e.preventDefault(); actions[el.dataset.act](el); return; }
  if (e.target.id === "modal") closeModal();
});

document.addEventListener("submit", (e) => {
  if (e.target.id !== "nameForm") return;
  e.preventDefault();
  beginGame(e.target.elements.name.value);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") return closeModal();
  if (!$("#modal").hidden || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!s || s.screen !== "week") return;
  const btns = [...screen().querySelectorAll(".choice")];
  const n = Number(e.key);
  if (n >= 1 && n <= btns.length && !btns[n - 1].disabled) actions.choose(btns[n - 1]);
  else if (e.key.toLowerCase() === "c" && screen().querySelector("[data-act=check]:not([disabled])")) actions.check();
});

/* ---------- boot ---------- */

showTitle();
