// Screen router and controller.
import { CONFIG } from "./config.js";
import { newSeed } from "./rng.js";
import * as G from "./state.js";
import * as store from "./storage.js";
import * as UI from "./ui.js";
import { shareText } from "./scoring.js";
import { TUTORIAL, ACTION_INFO } from "../data/text.js";

const { $, esc, fmtH } = UI;
let s = null;        // the saved game, when one is in play
let tut = null;      // orientation state { i, answered }
let busy = false;

const screen = () => $("#screen");
const bar = () => $("#actionbar");

function setChrome(crumbs, hasBar) {
  $("#toolbar").innerHTML = UI.toolbar(crumbs);
  $("#app").classList.toggle("no-bar", !hasBar);
  bar().hidden = !hasBar;
  if (!hasBar) bar().innerHTML = "";
}

function focusCard() {
  const h = $("#cardtitle");
  if (h) h.focus({ preventScroll: true });
}

function save() {
  if (s) store.saveGame(s);
}

/* ---------- title ---------- */

function showTitle() {
  s = null; tut = null;
  const saved = store.loadGame();
  const canContinue = saved && saved.screen !== "launch";
  setChrome(["Dashboard"], false);
  screen().innerHTML = `
    <section class="panel"><div class="tabs"><span class="tab on">Welcome</span></div><div class="body">
      <h1>Cutover</h1>
      <p><b>Central State University</b> is moving to a new CMS. The launch date is fixed. The team is four people. The old site is ${"60"} pages that nobody has looked at since the last migration.</p>
      <p>You're the head of Web Services. Every page, stakeholder request and crisis lands on your desk as a card. Template it, rebuild it, redirect it, sunset it, or push it to Phase 2.</p>
      <p class="small muted">A few strong pages beat facelifting everything.</p>
      <div class="row">
        ${canContinue ? `<button class="btn primary" data-act="continue">Continue<span class="h">Week ${saved.week} of ${CONFIG.weeks}${saved.screen === "weekEnd" ? " (closed)" : ""}</span></button>` : ""}
        <button class="btn${canContinue ? "" : " primary"}" data-act="newRun">New migration<span class="h">${CONFIG.weeks} weeks · ${CONFIG.capacity}h/week</span></button>
      </div>
      <div class="row" style="margin-top:8px">
        <button class="btn" data-act="orientation">Orientation<span class="h">3 cards, 1 minute</span></button>
        <button class="btn" data-act="help">How to play</button>
      </div>
    </div></section>
    <section class="panel"><div class="tabs"><span class="tab on">Past launches</span></div><div class="body">${UI.scoresHtml(store.getScores())}</div></section>
    <p class="small muted center">Fictional university. Any resemblance to your own migration is a coping mechanism.<br><a href="../">All versions</a></p>`;
}

/* ---------- orientation (week 0) ---------- */

function startOrientation(thenPlay) {
  tut = { i: 0, answered: null, thenPlay };
  renderOrientation();
}

function tutChoices(step) {
  if (step.kind === "page") {
    return ["rebuild", "template", "redirect", "sunset", "phase2"].map((k) => ({
      key: k, label: ACTION_INFO[k].label, hours: G.pageCost(step.page, k), enabled: true,
    }));
  }
  return [
    { key: "accept", label: "Accept", hours: step.request.cost, enabled: true },
    { key: "decline", label: "Decline", hours: 0, enabled: true },
  ];
}

function renderOrientation() {
  const step = TUTORIAL[tut.i];
  setChrome(["Orientation", `Card ${tut.i + 1} of ${TUTORIAL.length}`], true);
  const card = step.kind === "page" ? UI.pageCard(step.page) : UI.requestCard(step.request, null);
  let coach = `<div class="coach"><b>Orientation, week 0.</b> ${esc(step.tip)}</div>`;
  if (tut.answered) {
    const good = step.good.includes(tut.answered);
    coach = `<div class="coach" role="status"><b>${good ? "Nice." : "Hmm."}</b> ${esc(good ? step.right : step.wrong)}</div>`;
  }
  screen().innerHTML = `${coach}<div class="cardwrap" id="cardwrap">${card}</div>
    <p class="small center"><button class="linkbtn" data-act="skipOrientation">Skip orientation</button></p>`;
  if (tut.answered) {
    const last = tut.i === TUTORIAL.length - 1;
    bar().innerHTML = UI.actionBar([{ key: "next", act: "tutNext", label: last ? (tut.thenPlay ? "Start week 1" : "Back to dashboard") : "Next card", primary: true }]);
  } else {
    bar().innerHTML = UI.actionBar(tutChoices(step), "Practice round. Nothing here counts.");
  }
  focusCard();
}

function tutChoose(key) {
  if (busy || tut.answered) return;
  busy = true;
  const wait = UI.stamp(ACTION_INFO[key].stamp);
  setTimeout(() => { tut.answered = key; busy = false; renderOrientation(); }, Math.min(wait, 380));
}

function tutNext() {
  if (tut.i < TUTORIAL.length - 1) { tut.i++; tut.answered = null; renderOrientation(); return; }
  finishOrientation();
}

function finishOrientation() {
  store.setPrefs({ tutorialDone: true });
  const play = tut?.thenPlay;
  tut = null;
  if (play) beginGame(); else showTitle();
}

/* ---------- the game ---------- */

function beginGame() {
  s = G.newGame(newSeed());
  save();
  render();
}

function render() {
  if (!s) return showTitle();
  if (s.screen === "week") return renderWeek();
  if (s.screen === "weekEnd") return renderWeekEnd();
  if (s.screen === "launch") return renderLaunch();
}

function renderWeek() {
  const card = G.currentCard(s);
  setChrome(["Migration", `Week ${s.week}`, `Queue (${s.stack.length} left)`], true);
  const last = s.last ? `<div class="sysmsg" role="status">✔ <b>${esc(s.last.stamp)}</b> · ${esc(s.last.message)}</div>` : "";
  screen().innerHTML = `${UI.hud(s)}${last}<div class="cardwrap" id="cardwrap">${UI.cardHtml(s, card)}</div>`;
  const choices = G.choicesFor(s, card);
  const hint = card.kind === "page" ? "Tap an action. Hours are deducted right away." :
    card.kind === "problem" ? "A ticket from an earlier decision." :
    card.kind === "request" ? "Stakeholder request." : "Something happened.";
  bar().innerHTML = UI.actionBar(choices, hint);
  focusCard();
}

function choose(key) {
  if (busy || !s || s.screen !== "week") return;
  const res = G.choose(s, key);
  if (!res) return;
  busy = true;
  save();
  bar().querySelectorAll("button").forEach((b) => (b.disabled = true));
  const wait = UI.stamp(res.stamp, res.stamp === "BONUS");
  setTimeout(() => { busy = false; render(); }, wait);
}

function renderWeekEnd() {
  const h = s.history[s.history.length - 1];
  const final = s.week >= CONFIG.weeks;
  setChrome(["Migration", `Week ${s.week}`, "Closed"], true);
  const rows = [
    ["Rebuilt", h.rebuild], ["Templated", h.template], ["Redirected", h.redirect], ["Sunset", h.sunset],
    ["Pushed to Phase 2", h.phase2], ["Requests accepted / declined", `${h.accepted} / ${h.declined}`],
    ["Tickets fixed / ignored", `${h.fixed} / ${h.ignored}`],
    ["Hours used on work", fmtH(h.hoursUsed - h.eventHours)], ["Hours lost to events", fmtH(h.eventHours)],
  ].map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${esc(v)}</td></tr>`).join("");
  const done = Object.keys(s.decisions).length;
  screen().innerHTML = `${UI.hud(s)}
    <section class="panel"><div class="tabs"><span class="tab on">Weekly Report</span></div><div class="body">
      <h2>Week ${s.week} closed</h2>
      ${h.autoDeferred ? `<div class="sysmsg" style="background:var(--warn-bg)">Out of hours. ${h.autoDeferred} page${h.autoDeferred > 1 ? "s were" : " was"} pushed to Phase 2 with a sigh.</div>` : ""}
      <table class="grid">${rows}</table>
      <p class="small muted" style="margin-top:8px">${done} of 60 pages decided. ${final ? "That was the last week. The switch is flipped at 6 a.m." : `${CONFIG.weeks - s.week} week${CONFIG.weeks - s.week > 1 ? "s" : ""} to launch.`}</p>
      <div id="sync"></div>
    </div></section>`;
  bar().innerHTML = UI.actionBar([{ key: "go", act: "nextWeek", label: final ? "Flip the switch" : "Run nightly sync", primary: true }],
    final ? "Launch day. No take-backs." : "Next week's cards are waiting.");
}

function goNextWeek() {
  if (busy || !s || s.screen !== "weekEnd") return;
  busy = true;
  bar().querySelectorAll("button").forEach((b) => (b.disabled = true));
  const final = s.week >= CONFIG.weeks;
  $("#sync").innerHTML = `<p class="small" role="status"><span class="spinner"></span>${final ? "Publishing 60 pages… do not close this window" : "Saving… do not close this window"}</p><div class="progress"><i></i></div>`;
  setTimeout(() => {
    G.nextWeek(s);
    s.last = null;
    if (s.screen === "launch" && !s.result.recorded) {
      s.result.id = `${s.seed}-${Date.now()}`;
      s.result.recorded = true;
      store.addScore({ id: s.result.id, score: s.result.score, grade: s.result.grade, date: new Date().toISOString().slice(0, 10), seed: s.seed });
    }
    save();
    busy = false;
    render();
    window.scrollTo(0, 0);
  }, UI.reducedMotion() ? 50 : 1400);
}

function renderLaunch() {
  const r = s.result;
  setChrome(["Migration", "Launch", "Report"], true);
  const pts = (n) => (n >= 0 ? n.toFixed(1) : `−${Math.abs(n).toFixed(1)}`);
  const pc = (x) => `${Math.round(x * 100)}%`;
  const c = r.counts;
  const memo = r.memo;
  screen().innerHTML = `
    <section class="panel"><div class="tabs"><span class="tab on">Launch Report</span></div><div class="body">
      <div class="grade g-${r.grade}"><div class="letter" aria-label="Grade ${r.grade}">${r.grade}</div>
        <div><h1>Score ${r.score}/100</h1><div class="small muted">The new Central State website is live.</div></div></div>
      <table class="grid">
        <tr><th>Measure</th><th>Detail</th><th>Points</th></tr>
        <tr><td>Quality</td><td>${pc(r.quality)} of traffic-weighted value delivered</td><td class="n">${pts(r.qualityPts)}</td></tr>
        <tr><td>Coverage</td><td>Required ${pc(r.reqShare)} · Top 20 ${pc(r.topShare)} · Cleanup ${pc(r.junkShare)}</td><td class="n">${pts(r.coveragePts)}</td></tr>
        <tr><td>Goodwill</td><td>${r.angry.length} office${r.angry.length === 1 ? "" : "s"} escalated</td><td class="n">${pts(r.goodwillPts)}</td></tr>
        <tr class="neg"><td>Open tickets</td><td>${r.brokenLinks} broken links · ${r.chains} chains · ${r.compliance} compliance · ${r.other} other</td><td class="n">${pts(-r.problemPenalty)}</td></tr>
        <tr class="neg"><td>Escalations</td><td>Offices still escalated at launch</td><td class="n">${pts(-r.escalationPenalty)}</td></tr>
        <tr class="total"><td colspan="2">Total</td><td class="n">${r.score}</td></tr>
      </table>
      <p class="small" style="margin-top:8px">${c.rebuild} rebuilt · ${c.template} templated · ${c.redirect} redirected · ${c.sunset} sunset · ${c.phase2} Phase 2 · ${c.unreviewed} never reviewed</p>
    </div></section>
    <section class="panel"><div class="tabs"><span class="tab on">Inbox (1)</span></div><div class="body">
      <div class="memo">
        <div class="hdr"><div>From: ${esc(memo.from)}</div><div>To: Web Services</div><div>Subject: ${esc(memo.subject)}</div></div>
        <div class="txt">
          <p>Team,</p><p>${esc(memo.opening)}</p>
          ${memo.points.length ? `<p>A few items for the retrospective:</p><ul>${memo.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
          ${memo.praise.map((p) => `<p>${esc(p)}</p>`).join("")}
          <p>${esc(memo.closing)}</p>
          <p class="sig">${esc(memo.signoff)}</p>
        </div>
      </div>
    </div></section>
    <section class="panel"><div class="tabs"><span class="tab on">Best launches</span></div><div class="body">${UI.scoresHtml(store.getScores(), r.id)}</div></section>`;
  bar().innerHTML = UI.actionBar([
    { key: "share", act: "share", label: "Copy result", primary: true },
    { key: "again", act: "newRun", label: "New migration" },
  ], "Share your launch, or try again.");
}

async function share() {
  const text = shareText(s.result, location.href.split("#")[0]);
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); UI.toast("Copied to clipboard."); }
  } catch {
    UI.openModal("Copy result", `<textarea readonly rows="5" style="width:100%;font:12px var(--mono)">${esc(text)}</textarea>`);
  }
}

/* ---------- menu ---------- */

function openMenu() {
  const inGame = s && s.screen !== "launch";
  UI.openModal("Menu", `<div class="row" style="flex-direction:column">
    <button class="btn" data-act="help">How to play</button>
    ${s ? `<button class="btn" data-act="stakeholders">Stakeholders</button>` : ""}
    ${s || tut ? `<button class="btn" data-act="toTitle">${inGame ? "Save and exit to dashboard" : "Back to dashboard"}</button>` : ""}
    ${inGame ? `<button class="btn danger" data-act="abandon">Abandon this migration</button>` : ""}
  </div>`);
}

/* ---------- wiring ---------- */

const actions = {
  continue: () => { s = store.loadGame(); render(); },
  newRun: () => {
    UI.closeModal();
    if (s && s.screen !== "launch" && !confirm("Start over? This migration will be lost.")) return;
    if (!s) {
      const saved = store.loadGame();
      if (saved && saved.screen !== "launch" && !confirm("Start a new migration? Your saved one will be replaced.")) return;
    }
    s = null;
    if (!store.getPrefs().tutorialDone) startOrientation(true); else beginGame();
  },
  orientation: () => startOrientation(false),
  skipOrientation: () => finishOrientation(),
  tutNext,
  choose: (k) => (tut ? tutChoose(k) : choose(k)),
  nextWeek: goNextWeek,
  share,
  help: () => UI.openModal("How to play", UI.helpHtml()),
  stakeholders: () => s && UI.openModal("Stakeholders", UI.stakeholdersHtml(s)),
  menu: openMenu,
  closeModal: UI.closeModal,
  toTitle: () => { UI.closeModal(); save(); showTitle(); },
  abandon: () => {
    if (!confirm("Abandon this migration? It won't count.")) return;
    UI.closeModal(); store.clearGame(); showTitle();
  },
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el || el.disabled) return;
  if (el.closest("#modal") && el.dataset.act !== "closeModal") UI.closeModal();
  actions[el.dataset.act]?.(el.dataset.arg);
});
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") UI.closeModal(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#modal").hidden) UI.closeModal();
});

// Resume straight into a run in progress; otherwise show the dashboard.
const saved = store.loadGame();
if (saved && saved.screen !== "launch") { s = saved; render(); } else showTitle();
