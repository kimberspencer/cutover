// All tunable numbers live here.
export const CONFIG = {
  weeks: 8,
  capacity: 40,            // team hours per week (4 staff x 10 usable hours)
  pagesPerWeek: 7,
  maxRequestsPerWeek: 2,
  eventChance: 0.75,
  startMood: 1,
  moodCap: 3,
  escalateAt: -3,

  // v2: unreliable data
  auditCost: 2,
  lie: { shaky: 0.8, solid: 0.03, ownerPriority: 0.5 },
  sourceOdds: {            // chance a field gets the shaky source
    visits: 0.22, inbound: 0.15, required: 0.12, complexity: 0.15,
  },

  // v2: the clock (seconds of real time per week)
  clockSeconds: 120,
  clockWarnSeconds: 15,

  // v2: surprises and loud consequences
  surprisesPerRun: [2, 3],
  lateBias: 0.45,           // chance a major problem is held for weeks 7–8
  resurfaceChance: 0.5,     // ignored major problem returns as news in week 8
  interruptSlot: [1, 4],    // interrupts land after this many cards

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
    templateBigCap: 0.3,
    templateBigVisits: 20000,
    remediated: 0.6,
    restored: 0.5,
    redirect: 0.2,
  },
  trafficExponent: 0.3,
  requiredWeight: 1.5,

  // fix = hours to fix; penalty = points at launch if still open
  problems: {
    broken_links:    { fix: 2, penalty: 2, bigInbound: 100, bigPenalty: 4, delay: [1, 2] },
    chain:           { fix: 1, penalty: 2, delay: [1, 3] },
    compliance:      { fix: 6, penalty: 6, delay: [1, 3] },
    audit:           { fix: 4, penalty: 4, delay: [2, 3] },
    carousel_a11y:   { fix: 3, penalty: 4, delay: [2, 3] },
    autoplay_a11y:   { fix: 2, penalty: 3, delay: [1, 2] },
    applet_security: { fix: 3, penalty: 4, delay: [1, 3] },
    social_a11y:     { fix: 2, penalty: 3, delay: [1, 2] },
    consultant:      { fix: 4, penalty: 4, delay: [1, 2] },
    external_review: { fix: 5, penalty: 5, delay: [1, 2] },
    news:            { fix: 2, penalty: 3, delay: [0, 0] },
    orphan_redirect: { fix: 2, penalty: 2, delay: [1, 2] },
    orphan_donation: { fix: 3, penalty: 5, delay: [1, 3] },
    retention_missing: { fix: 5, penalty: 6, delay: [1, 3] },
    api_minor:       { fix: 2, penalty: 2, delay: [1, 1] },
    api_break:       { fix: 5, penalty: 5, delay: [1, 1] },
    payroll:         { fix: 3, penalty: 5, delay: [1, 2] },
    sheet:           { fix: 2, penalty: 3, delay: [1, 3] },
    donor:           { fix: 3, penalty: 4, delay: [1, 2] },
    a11y_letter:     { fix: 6, penalty: 6, delay: [1, 2] },
  },

  score: { quality: 60, coverage: 30, goodwill: 10, escalationPenalty: 2 },
  grades: [["A", 78], ["B", 63], ["C", 53], ["D", 42], ["F", 0]],
};
