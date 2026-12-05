// Screens, input and saving. The rules live in state.js.
import { CONFIG } from "./config.js";
import { newSeed } from "./rng.js";
import * as G from "./state.js";
import * as UI from "./ui.js";
import * as store from "./storage.js";
import { launchScenes, reportCard, tips, HEADLINES } from "./report.js";
import { PEOPLE, PEOPLE_IDS, CAST, CLOSING } from "../data/people.js";
import { TIPS, HELP } from "../data/text.js";

const $ = (sel) => document.querySelector(sel);
const screen = () => $("#screen");
const esc = UI.esc;

let s = null;
let scenes = null;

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
        <button class="btn ${canContinue ? "" : "primary"}" data-act="setup">Start a new launch <small>About 6 minutes</small></button>
        <button class="btn" data-act="help">How to play</button>
      </div>
    </section>
    <section class="panel"><h2>Your past launches</h2>${UI.scoresHtml(store.getScores())}</section>
    <p class="foot">Everything here is fictional: the university, the people and the websites. <a href="../">All versions</a></p>`;
  focusMain();
}

/* ---------- the game ---------- */

function showSetup() {
  closeModal();
  s = null;
  const prefs = store.getPrefs();
  screen().innerHTML = `<section class="panel">
    <p class="kicker">Before week 1</p>
    <h1>What's your name?</h1>
    <p>Your coworkers will use it. Mostly kindly.</p>
    <form id="nameForm" class="stack" autocomplete="off">
      <label class="field"><span>First name</span>
        <input id="name" name="name" maxlength="20" value="${esc(prefs.name || "")}" placeholder="${G.DEFAULT_NAME}" autocapitalize="words" enterkeyhint="go"></label>
      <button class="btn primary" type="submit" data-intro="1">Meet your coworkers</button>
      ${prefs.introSeen ? `<button class="btn" type="submit" data-intro="0">Skip the introductions</button>` : ""}
    </form>
  </section>`;
  focusMain();
}

function beginGame(name, intro = true) {
  closeModal();
  store.setPrefs({ name: name.trim() });
  s = G.newGame(newSeed(), { name, intro });
  scenes = null;
  save();
  render();
}

function render() {
  closeModal();
  if (!s) return showTitle();
  if (s.screen === "intro") renderIntro();
  else if (s.screen === "week") renderWeek();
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

function tipFor(card) {
  const seen = store.getPrefs().tips || [];
  const want = (id) => !seen.includes(id) ? id : null;
  if (card.kind === "page") {
    const v = G.pageView(s, card.id);
    return want("page") || (v.page.required && want("required")) || (v.disagree && want("disagree")) || null;
  }
  return want(card.kind);
}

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
  const tip = tipFor(card);
  screen().innerHTML = `${UI.hud(s, moods)}
    ${s.last ? `<p class="last" role="status">✓ ${esc(s.last)}</p>` : ""}
    ${tip ? UI.tipBox(TIPS[tip], tip) : ""}
    <div class="cardwrap">${cardHtml}</div>
    ${UI.choiceButtons(card, G.choicesFor(s, card), extra)}
    ${G.choicesFor(s, card).some((c) => !c.enabled) ? `<p class="hint">Not enough hours for some choices. Leftover hours carry over, and each week adds ${CONFIG.hoursPerWeek}.</p>` : ""}`;
}

function renderIntro() {
  const i = s.intro;
  const c = CAST[i];
  const last = i === CAST.length - 1;
  screen().innerHTML = `<section class="meet">
    <p class="kicker">Meet your coworkers · ${i + 1} of ${CAST.length}</p>
    <h1 class="sr-only">Meet your coworkers</h1>
    ${i === 0 ? `<p class="lead">The documentary crew is filming Web Services at Central State University for the four weeks before the new website launches. Here's who's in it.</p>` : ""}
    ${UI.introCard(c, s.name)}
    <div class="stack">
      <button class="btn primary" data-act="nextIntro">${last ? "Start week 1" : "Next"}</button>
      ${last ? "" : `<button class="btn" data-act="skipIntro">Skip to week 1</button>`}
    </div>
  </section>`;
}

function renderTalk() {
  const t = s.talk;
  const next = s.after === "weekEnd" ? "Finish the week" : s.after === "reveal" ? "Go to launch day" : "Next card";
  screen().innerHTML = `<section class="talk">
    <p class="last" role="status">✓ ${esc(t.note)}</p>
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
    <p>${s.hours ? `<b>${s.hours} hour${s.hours === 1 ? "" : "s"}</b> carry over. ` : ""}Week ${s.week + 1} adds ${CONFIG.hoursPerWeek} more.${s.week + 1 === CONFIG.weeks ? " It's the last week before launch." : ""}</p>
    ${UI.moodChips(G.moods(s))}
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
  continue: () => { s = store.loadGame(); scenes = null; render(); },
  setup: () => showSetup(),
  playAgain: () => beginGame(s?.name || store.getPrefs().name || "", false),
  nextIntro: () => { G.nextIntro(s); if (s.screen === "week") store.setPrefs({ introSeen: true }); save(); render(); },
  skipIntro: () => { G.nextIntro(s, true); store.setPrefs({ introSeen: true }); save(); render(); },
  endTalk: () => { G.endTalk(s); if (s.screen === "reveal") scenes = null; save(); render(); },
  toReport: () => { s.screen = "report"; save(); render(); },
  title: () => { s = null; showTitle(); },
  help: () => openModal("How to play", HELP),
  menu: () => showMenu(),
  closeModal: () => closeModal(),
  quit: () => { save(); s = null; showTitle(); },
  restart: () => { store.clearGame(); showSetup(); },
  check: () => { if (s && G.choose(s, "check")) { save(); renderWeek(); } },
  choose: (el) => {
    if (!s || s.screen !== "week") return;
    if (G.choose(s, el.dataset.key)) {
      if (s.screen === "reveal") scenes = null;
      save();
      render();
    }
  },
  tipDone: (el) => {
    const tips = store.getPrefs().tips || [];
    store.setPrefs({ tips: [...tips, el.dataset.tip] });
    el.closest(".tip").remove();
  },
  nextWeek: () => { G.nextWeek(s); save(); render(); },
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
  const intro = e.submitter ? e.submitter.dataset.intro !== "0" : true;
  beginGame(e.target.elements.name.value, intro);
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
