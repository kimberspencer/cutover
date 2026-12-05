// Screens, input and saving. The rules live in state.js.
import { CONFIG } from "./config.js";
import { newSeed } from "./rng.js";
import * as G from "./state.js";
import * as UI from "./ui.js";
import * as store from "./storage.js";
import { launchScenes, reportCard, tips, HEADLINES } from "./report.js";
import { PEOPLE, PEOPLE_IDS, CAST, CLOSING } from "../data/people.js";
import { FIRST_CARD, HELP } from "../data/text.js";

const $ = (sel) => document.querySelector(sel);
const screen = () => $("#screen");
const esc = UI.esc;

let s = null;
let scenes = null;
// What the last choice changed, shown once on the next screen: mood shifts
// (faces bounce, a line in words) and hours (cups drain on the next card).
let fx = {};

function save() { if (s) store.saveGame(s); }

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
    ${inRun ? `<button class="btn" data-act="quit">Save and go to the title screen</button>
    <button class="btn danger" data-act="restart">Start a new launch</button>` : ""}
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
      <p class="kicker">Central State University · Web Services · a fictional office</p>
      <h1>Cutover</h1>
      <p class="lead">A documentary crew is following a two-person web team through the ${CONFIG.weeks} weeks before the university's new website launches. You're one of the two. Everyone else wants something.</p>
      <ul class="rules">
        <li><span aria-hidden="true">🔨</span><p><b>Pages people use</b> deserve a proper rebuild.</p></li>
        <li><span aria-hidden="true">🗑️</span><p><b>Junk nobody reads</b> should be deleted.</p></li>
        <li><span aria-hidden="true">⚖️</span><p><b>Pages the law requires</b> have to make it.</p></li>
        <li><span aria-hidden="true">🙋</span><p><b>Your coworkers</b> will ask for things. Yes costs hours, and sometimes more.</p></li>
      </ul>
      <div class="stack">
        ${canContinue ? `<button class="btn primary" data-act="continue">Continue <small>Week ${saved.week} of ${CONFIG.weeks}</small></button>` : ""}
        <button class="btn ${canContinue ? "" : "primary"}" data-act="cast">Start a new launch <small>About 6 minutes</small></button>
        <button class="btn" data-act="help">How to play</button>
      </div>
    </section>
    <section class="panel"><h2>Your past launches</h2>${UI.scoresHtml(store.getScores())}</section>
    <p class="foot">Everything here is fictional: the university, the people and the websites. <a href="../">All versions</a></p>`;
  focusMain();
}

/* ---------- the game ---------- */

// The whole cast on one page, with your name field in your own row. One tap to start.
function showCast() {
  closeModal();
  s = null;
  const prefs = store.getPrefs();
  screen().innerHTML = `<section class="meet">
    <p class="kicker">Central State University · Web Services</p>
    <h1>Meet your coworkers</h1>
    <p class="lead">A documentary crew is following your team for the four weeks before the new website launches.</p>
    <form id="nameForm" autocomplete="off">
      ${UI.castList(CAST, prefs.name || "")}
      <button class="btn primary start" type="submit">Start week 1</button>
    </form>
  </section>`;
  focusMain();
}

function beginGame(name) {
  closeModal();
  store.setPrefs({ name: name.trim() });
  s = G.newGame(newSeed(), { name });
  scenes = null;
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
  else if (s.screen === "reveal") renderReveal();
  else if (s.screen === "closing") renderClosing();
  else renderReport();
  focusMain();
}

function focusMain() {
  const h = screen().querySelector("h1, h2");
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  window.scrollTo(0, 0);
}

// Take the last choice's effects for this screen. Mood shifts show once;
// the cup drain waits for the next card.
// The words show on the first screen after the choice; the faces in the mood row
// bounce on the next card too, so you see whose face changed.
function takeShift() { const sh = fx.shift || {}; fx.shift = null; fx.bounce = sh; return sh; }
function takeBounce() { const b = fx.bounce || fx.shift || {}; fx.bounce = null; return b; }
function takeDrain() { const b = fx.before; fx.before = undefined; return b; }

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
  const first = s.week === 1 && s.slot === 0;
  const fresh = fx.shift || {};
  const bounce = takeBounce();
  fx.shift = null;
  screen().innerHTML = `${UI.hud(s, moods, { shift: bounce, notes: Object.keys(fresh).length > 0, before: takeDrain() })}
    ${s.last ? `<p class="last" role="status">✓ ${esc(s.last)}</p>` : ""}
    ${first ? `<p class="first">${esc(FIRST_CARD)}</p>` : ""}
    <div class="cardwrap">${cardHtml}</div>
    ${UI.choiceButtons(card, G.choicesFor(s, card), extra)}
    ${G.choicesFor(s, card).some((c) => !c.enabled) ? `<p class="hint">Not enough coffee for some choices. Leftover cups carry over, and each week adds ${CONFIG.hoursPerWeek}.</p>` : ""}`;
}

function renderTalk() {
  const t = s.talk;
  const next = s.after === "weekEnd" ? "Finish the week" : s.after === "reveal" ? "Go to launch day" : "Next card";
  screen().innerHTML = `<section class="talk">
    <p class="last" role="status">✓ ${esc(t.note)}</p>
    ${UI.shiftNotes(takeShift(), G.moods(s))}
    <h1 class="sr-only">${esc(PEOPLE[t.who].short)}, to the camera</h1>
    ${UI.talkingHead(t.who, t.line, s.name)}
    <button class="btn primary" data-act="endTalk">${next}</button>
  </section>`;
}

function renderClosing() {
  const m = s.result.moods;
  const heads = ["kit", ...PEOPLE_IDS.filter((id) => id !== "kit")]
    .map((id) => UI.talkingHead(id, CLOSING[id][G.closingBucket(m[id])], s.name)).join("");
  screen().innerHTML = `<section class="closing">
    <p class="kicker">After the launch</p>
    <h1>Any last thoughts?</h1>
    <p>The documentary crew asked everyone one last question: how did ${esc(s.name)} do?</p>
    <div class="heads-list">${heads}</div>
    <button class="btn primary" data-act="toReport">See your grade</button>
  </section>`;
}

function renderWeekEnd() {
  const parts = G.weekSummary(s);
  const said = parts.length ? `You ${parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts.at(-1) : parts[0]}.` : "";
  screen().innerHTML = `<section class="panel center">
    <p class="big" aria-hidden="true">✅</p>
    <h1>Week ${s.week} done</h1>
    ${s.last ? `<p class="last" role="status">✓ ${esc(s.last)}</p>` : ""}
    <p>${esc(said)}</p>
    <p>${s.hours ? `<b>${s.hours} cup${s.hours === 1 ? "" : "s"} of coffee</b> carry over. ` : ""}Week ${s.week + 1} adds ${CONFIG.hoursPerWeek} more.${s.week + 1 === CONFIG.weeks ? " It's the last week before launch." : ""}</p>
    ${UI.moodChips(G.moods(s), fx.shift || {})}
    ${UI.shiftNotes(takeShift(), G.moods(s))}
    <button class="btn primary" data-act="nextWeek">Start week ${s.week + 1}</button>
  </section>`;
}

function renderReveal() {
  scenes = scenes || launchScenes(s.decisions);
  const i = Math.min(s.reveal, scenes.length - 1);
  const sc = scenes[i];
  screen().innerHTML = `<section class="reveal">
    <p class="kicker">Launch day · ${i + 1} of ${scenes.length}</p>
    <h1>${i === 0 ? "The new website is live." : sc.tone === "good" ? "Meanwhile…" : "Later that day…"}</h1>
    <p class="because">${esc(sc.because)}</p>
    ${UI.sceneHtml({ ...sc.scene, serious: sc.serious || sc.scene.serious })}
    <button class="btn primary" data-act="nextScene">Next</button>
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
  const rows = reportCard(r).map((c) => `<li class="cat">
      <div class="cat-head">${UI.gradeBadge(c.grade)}<div><h3>${esc(c.name)}</h3><small>${c.score} of 100 · counts ${Math.round(c.weight * 100)}%</small></div></div>
      <div class="bar"><i style="width:${c.score}%"></i></div>
      <p>${esc(c.why)}</p></li>`).join("");
  const tipList = tips(s.decisions, s.hours).map((t) => `<li>${esc(t)}</li>`).join("");
  screen().innerHTML = `<section class="panel report">
      <p class="kicker">Launch report</p>
      <div class="overall">${UI.gradeBadge(r.grade, "huge")}<div><h1>${r.score} <span>of 100</span></h1><p>${esc(HEADLINES[r.grade])}</p></div></div>
      <ul class="cats">${rows}</ul>
    </section>
    <section class="panel"><h2>What would have scored better</h2><ol class="tips">${tipList}</ol>
      <p class="small">How grades work: A is 90 or more, B is 80, C is 70, D is 60. Important pages count most, then people, then junk.</p></section>
    <div class="stack"><button class="btn primary" data-act="playAgain">Play again</button><button class="btn" data-act="title">Title screen</button></div>
    <section class="panel"><h2>Your past launches</h2>${UI.scoresHtml(store.getScores(), r.saved)}</section>`;
}

/* ---------- input ---------- */

const actions = {
  continue: () => { s = store.loadGame(); scenes = null; fx = {}; render(); },
  cast: () => showCast(),
  playAgain: () => beginGame(s?.name || store.getPrefs().name || ""),
  endTalk: () => { G.endTalk(s); if (s.screen === "reveal") scenes = null; save(); render(); },
  toReport: () => { s.screen = "report"; save(); render(); },
  title: () => { s = null; showTitle(); },
  help: () => openModal("How to play", HELP),
  menu: () => showMenu(),
  closeModal: () => closeModal(),
  quit: () => { save(); s = null; showTitle(); },
  restart: () => { store.clearGame(); showCast(); },
  check: () => {
    const before = s?.hours;
    if (s && G.choose(s, "check")) { fx.before = before; save(); renderWeek(); }
  },
  choose: (el) => {
    if (!s || s.screen !== "week") return;
    const before = s.hours, m0 = G.moods(s);
    if (G.choose(s, el.dataset.key)) {
      const m1 = G.moods(s);
      fx.shift = Object.fromEntries(PEOPLE_IDS.filter((id) => m1[id] !== m0[id]).map((id) => [id, m1[id] - m0[id]]));
      fx.before = before;
      if (s.screen === "reveal") scenes = null;
      save();
      render();
    }
  },
  nextWeek: () => { G.nextWeek(s); fx = {}; save(); render(); },
  nextScene: () => {
    if (s.reveal < scenes.length - 1) s.reveal++;
    else s.screen = "closing";
    save();
    render();
  },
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
