// The page inventory for Central State University (fictional).
// Columns: id, title, path, owner, visits/month, last updated (YYYY-MM),
//          inbound links, required content, complexity, parent (redirect target)
// required: null | "Policy" | "Accreditation" | "Accessibility"
// complexity: "low" | "med" | "high" (shown to the player only as "Page length")
// A page is worth keeping ("keep") if it holds required content, gets real
// traffic, or is recent and used. Override with a 10th column if needed.

const ROWS = [
  // Hubs
  ["home", "Homepage", "/", "comm", 210000, "2026-08", 1200, null, "high", null],
  ["admissions", "Admissions", "/admissions", "adm", 48000, "2026-06", 340, null, "med", "home"],
  ["academics", "Academics", "/academics", "prov", 22000, "2025-11", 260, null, "med", "home"],
  ["students", "Student Life", "/student-life", "sl", 9800, "2025-03", 120, null, "med", "home"],
  ["about", "About Central State", "/about", "comm", 7600, "2024-09", 210, null, "low", "home"],
  ["research", "Research", "/research", "res", 4100, "2023-05", 95, null, "med", "home"],
  ["athletics", "Herons Athletics", "/athletics", "ath", 31000, "2026-09", 180, null, "high", "home"],
  ["news", "Newsroom", "/news", "comm", 12000, "2026-10", 400, null, "med", "home"],

  // Admissions
  ["apply", "How to Apply", "/admissions/apply", "adm", 36000, "2026-07", 290, null, "med", "admissions"],
  ["tuition", "Tuition & Fees", "/admissions/tuition", "fin", 29000, "2026-05", 310, "Policy", "med", "admissions"],
  ["finaid", "Financial Aid", "/financial-aid", "fin", 26000, "2025-12", 220, "Policy", "high", "admissions"],
  ["visit", "Schedule a Campus Visit", "/admissions/visit", "adm", 8400, "2026-02", 75, null, "low", "admissions"],
  ["transfer", "Transfer Credit Guide", "/admissions/transfer", "reg", 5200, "2021-08", 64, null, "high", "admissions"],
  ["intl", "International Applicants", "/admissions/international", "adm", 3100, "2022-01", 40, null, "med", "admissions"],
  ["viewbook", "Interactive Viewbook 2017", "/admissions/viewbook-2017", "adm", 90, "2017-09", 3, null, "high", "admissions"],
  ["openhouse", "Open House 2019 Registration", "/admissions/openhouse-2019", "adm", 40, "2019-10", 12, null, "low", "admissions"],

  // Academics
  ["catalog", "Academic Catalog", "/academics/catalog", "reg", 14000, "2026-04", 520, "Accreditation", "high", "academics"],
  ["calendar", "Academic Calendar", "/academics/calendar", "reg", 19000, "2026-08", 410, "Policy", "low", "academics"],
  ["programs", "Degree Programs A–Z", "/academics/programs", "prov", 17000, "2025-10", 300, null, "high", "academics"],
  ["honors", "Honors College", "/honors", "prov", 2100, "2023-11", 48, null, "med", "academics"],
  ["accred", "Accreditation & Assessment", "/about/accreditation", "prov", 600, "2024-02", 22, "Accreditation", "med", "academics"],
  ["nursing", "School of Nursing", "/nursing", "cas", 6400, "2025-06", 88, "Accreditation", "high", "academics"],
  ["engineering", "College of Engineering", "/engineering", "eng", 5800, "2024-04", 92, null, "high", "academics"],
  ["philbios", "Philosophy Faculty Bios (2012)", "/cas/philosophy/people-old", "cas", 110, "2012-05", 6, null, "low", "academics"],
  ["fieldcamp", "Geology Field Camp 2015 Photo Gallery", "/cas/geology/fieldcamp2015", "cas", 30, "2015-07", 2, null, "med", "academics"],
  ["syllabi", "Course Syllabi Archive", "/academics/syllabi", "prov", 450, "2018-01", 140, null, "high", "academics"],
  ["gened", "General Education Requirements", "/academics/gen-ed", "reg", 4800, "2022-09", 130, "Accreditation", "med", "academics"],

  // Student life
  ["housing", "Housing & Residence Life", "/housing", "sl", 11000, "2026-03", 150, null, "med", "students"],
  ["dining", "Dining Menus", "/dining", "sl", 15000, "2026-10", 60, null, "low", "students"],
  ["counseling", "Counseling Center", "/counseling", "sl", 3900, "2025-01", 70, "Accessibility", "med", "students"],
  ["equity", "Equity & Nondiscrimination Policy", "/policies/equity", "hr", 1800, "2024-08", 95, "Policy", "med", "students"],
  ["disability", "Disability & Accessibility Services", "/accessibility", "sl", 1500, "2023-03", 66, "Accessibility", "low", "students"],
  ["orgs", "Student Organizations Directory", "/student-life/orgs", "sl", 2200, "2020-02", 28, null, "high", "students"],
  ["parking", "Parking & Transportation", "/parking", "fin", 8900, "2025-08", 55, null, "low", "students"],
  ["welcome16", "Welcome Week 2016 Schedule", "/student-life/welcome-2016", "sl", 25, "2016-08", 4, null, "low", "students"],
  ["hunt", "Campus Scavenger Hunt (Beta)", "/student-life/hunt-beta", "sl", 12, "2016-07", 0, null, "low", "students"],
  ["safety", "Campus Safety & Annual Security Report", "/safety", "hr", 2600, "2025-10", 85, "Policy", "med", "students"],

  // About
  ["directory", "Faculty & Staff Directory", "/directory", "hr", 13000, "2026-01", 600, null, "high", "about"],
  ["jobs", "Careers at Central State", "/jobs", "hr", 7200, "2026-09", 110, null, "low", "about"],
  ["policies", "University Policy Library", "/policies", "prov", 3300, "2024-11", 380, "Policy", "high", "about"],
  ["privacy", "Website Privacy Statement", "/privacy", "comm", 900, "2022-03", 1200, "Policy", "low", "about"],
  ["a11ystmt", "Digital Accessibility Statement", "/accessibility-statement", "comm", 300, "2021-05", 1150, "Accessibility", "low", "about"],
  ["president", "Office of the President", "/president", "prov", 2800, "2025-09", 70, null, "med", "about"],
  ["stratplan", "Strategic Plan 2015–2020: Soaring Higher", "/strategic-plan-2015", "prov", 140, "2016-01", 85, null, "high", "about"],
  ["brand", "Brand Guidelines", "/brand", "comm", 700, "2023-06", 40, null, "low", "about"],
  ["history", "Our History", "/about/history", "comm", 1100, "2019-04", 30, null, "med", "about"],
  ["flashmap", "Campus Map (Flash Edition)", "/map-flash", "comm", 400, "2011-02", 210, null, "high", "about"],
  ["alerts", "Emergency Alerts", "/alerts", "hr", 600, "2026-11", 900, "Policy", "low", "about"],

  // Research
  ["irb", "Research Compliance (IRB)", "/research/compliance", "res", 900, "2024-03", 60, "Policy", "high", "research"],
  ["funding", "Funding Opportunities", "/research/funding", "res", 1300, "2022-10", 35, null, "med", "research"],
  ["labs", "Lab Directory", "/research/labs", "res", 650, "2019-11", 48, null, "high", "research"],
  ["nano", "Center for Nano Things (Defunct)", "/research/cnt", "res", 70, "2013-03", 15, null, "med", "research"],

  // Athletics
  ["tickets", "Tickets", "/athletics/tickets", "ath", 14000, "2026-10", 70, null, "low", "athletics"],
  ["roster", "Football Roster", "/athletics/football/roster", "ath", 9000, "2026-09", 40, null, "med", "athletics"],
  ["camps", "Youth Sports Camps 2018", "/athletics/camps-2018", "ath", 60, "2018-04", 9, null, "low", "athletics"],

  // News
  ["magazine", "Central State Magazine Archive", "/news/magazine", "comm", 1800, "2024-12", 220, null, "high", "news"],
  ["press2010", "Press Releases 2004–2010", "/news/archive-2010", "comm", 150, "2010-12", 330, null, "high", "news"],
  ["events", "Events Calendar", "/events", "comm", 6100, "2026-10", 160, null, "high", "news"],
  ["podcast", "The Heron Hour Podcast", "/news/podcast", "comm", 45, "2020-11", 5, null, "low", "news"],
  ["interim", "Campus Operations Update (Interim)", "/updates/interim-operations", "comm", 380, "2021-09", 470, null, "low", "news"],
];

function worthKeeping(r) {
  const [, , , , visits, updated, , required] = r;
  if (required) return true;
  if (visits >= 800) return true;
  return visits >= 200 && updated >= "2023-01";
}

export const PAGES = ROWS.map((r) => ({
  id: r[0], title: r[1], path: r[2], owner: r[3], visits: r[4], updated: r[5],
  inbound: r[6], required: r[7], complexity: r[8], parent: r[9],
  keep: r.length > 10 ? r[10] : worthKeeping(r),
}));

export const PAGE_BY_ID = Object.fromEntries(PAGES.map((p) => [p.id, p]));

// ---------------------------------------------------------------------------
// v2: the data lies. Every run, truth.js decides what the card *shows*, using
// a source tag per field. These authored lies always appear (with these
// sources), on top of random lies drawn each run.
// Fields you can override: visits, inbound, required, complexity, priority, src.
export const AUTHORED_LIES = {
  stratplan: { visits: 14000, priority: "Critical", src: { visits: "Owner estimate" } },
  a11ystmt:  { required: null, priority: "Can go", src: { required: "Owner says" } },
  viewbook:  { visits: 9000, priority: "Critical", src: { visits: "Analytics (tag broken since 2022)" } },
  interim:   { visits: 38000, priority: "Critical", src: { visits: "Analytics (tag broken since 2022)" } },
  privacy:   { inbound: 12, src: { inbound: "Crawl 2019" } },
  alerts:    { required: null, priority: "Normal", src: { required: "Owner says" } },
  syllabi:   { inbound: 0, src: { inbound: "Crawl 2019" } },
  directory: { complexity: "low", src: { complexity: "Owner says" } },
  catalog:   { complexity: "low", src: { complexity: "Owner says" } },
  flashmap:  { visits: 40000, priority: "Critical", src: { visits: "Analytics (tag broken since 2022)" } },
  podcast:   { priority: "Critical" },
  history:   { visits: 90, priority: "Can go", src: { visits: "Analytics (tag broken since 2022)" } },
  funding:   { visits: 80, src: { visits: "Analytics (tag broken since 2022)" } },
  equity:    { required: null, src: { required: "Owner says" } },
};

// What the owner *should* say, if owners were honest.
export function truePriority(p) {
  if (p.required || (p.keep && p.visits >= 5000)) return "Critical";
  return p.keep ? "Normal" : "Can go";
}
