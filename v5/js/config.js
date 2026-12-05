// Every tunable number lives here.
export const CONFIG = {
  weeks: 4,
  cardsPerWeek: 4,
  hoursPerWeek: 12,          // unspent hours carry over to the next week

  cost: { rebuild: 4, rebuildBig: 6, copy: 2, delete: 1, later: 0, check: 1 },

  // How each page's claim and numbers behave in a run (must add up to 1).
  truth: { honest: 0.6, ownerWrong: 0.2, numbersWrong: 0.2 },

  // How well an important page serves people on launch day, 0 to 1.
  quality: { rebuild: 1, copy: 0.7, copyBig: 0.3, delete: 0.1, later: 0 },
  requiredWeight: 1.5,       // pages the law requires count extra
  legalHit: 15,              // points off "Important pages" per legal problem

  // How much a junk page counts as cleared, 0 to 1.
  cleanup: { delete: 1, later: 0.4, copy: 0, rebuild: 0 },

  mood: { min: -2, max: 2 },

  // Kit talks to the camera after at most this many page choices per run.
  kitPageTalks: 2,

  // The overall score is a weighted mix of the three report-card categories.
  weights: { pages: 0.55, cleanup: 0.2, people: 0.25 },

  // Fixed school-style cutoffs. These are not moved to hit balance targets.
  grades: [["A", 90], ["B", 80], ["C", 70], ["D", 60], ["F", 0]],
};

export function gradeFor(score) {
  return CONFIG.grades.find(([, min]) => score >= min)[0];
}
