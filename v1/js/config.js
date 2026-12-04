// All tunable numbers live here.
export const CONFIG = {
  weeks: 8,
  capacity: 40,            // team hours per week (4 staff x 10 usable hours)
  pagesPerWeek: 7,
  requestsPerWeek: [1, 2], // min, max (week 1 always gets 1)
  eventChance: 0.85,
  startGoodwill: 1,
  goodwillCap: 3,
  escalateAt: -3,

  cost: {
    rebuild: { low: 6, med: 8, high: 10 },
    template: 2,
    redirect: 1,
    sunset: 0.5,
    phase2: 0,
  },

  // Quality of a keep-worthy page in the new site, 0..1
  quality: {
    rebuild: 1,
    template: { low: 0.7, med: 0.5, high: 0.2 },
    templateBigCap: 0.3,       // cap for templating a 20k+/mo page that isn't short
    templateBigVisits: 20000,
    remediated: 0.6,           // templated, then fixed after an audit
    restored: 0.5,             // brought back after a compliance inquiry
    redirect: 0.2,             // content is gone, but visitors land nearby
  },
  trafficExponent: 0.3,        // page weight = visits ^ exponent
  requiredWeight: 1.5,         // required pages count extra

  problems: {
    broken_links:    { fix: 2, penalty: 2, bigInbound: 100, bigPenalty: 4, delay: [1, 2] },
    chain:           { fix: 1, penalty: 2, delay: [1, 3] },
    compliance:      { fix: 6, penalty: 6, delay: [1, 3] },
    audit:           { fix: 4, penalty: 4, delay: [2, 3] },
    carousel_a11y:   { fix: 3, penalty: 4, delay: [2, 3] },
    applet_security: { fix: 3, penalty: 4, delay: [1, 3] },
    social_a11y:     { fix: 2, penalty: 3, delay: [1, 2] },
  },

  score: { quality: 60, coverage: 30, goodwill: 10, escalationPenalty: 2 },
  grades: [["A", 82], ["B", 70], ["C", 57], ["D", 42], ["F", 0]],
};
