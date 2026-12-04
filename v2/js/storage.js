// localStorage, namespaced per version so v1 and v2 saves never collide.
import { SCHEMA } from "./state.js";

const NS = "cutover.v2.";
const KEYS = { save: NS + "save", scores: NS + "scores", prefs: NS + "prefs" };

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

export function saveGame(s) { return write(KEYS.save, s); }
export function loadGame() {
  const s = read(KEYS.save, null);
  return s && s.schema === SCHEMA ? s : null;
}
export function clearGame() { try { localStorage.removeItem(KEYS.save); } catch {} }

export function getScores() { return read(KEYS.scores, []); }
export function addScore(entry) {
  const list = getScores().concat(entry).sort((a, b) => b.score - a.score).slice(0, 5);
  write(KEYS.scores, list);
  return list;
}

export function getPrefs() { return read(KEYS.prefs, { tutorialDone: false }); }
export function setPrefs(p) { write(KEYS.prefs, { ...getPrefs(), ...p }); }
