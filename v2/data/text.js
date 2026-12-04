// Flavor text: action feedback, problem cards, tutorial, launch memo.
// Placeholders in {braces} are filled in by the game.

export const ACTION_INFO = {
  audit:    { label: "Audit",    stamp: "AUDITED",  help: "Spend hours checking the real numbers. The card updates with the truth. You still have to decide." },
  rebuild:  { label: "Rebuild",  stamp: "REBUILD",  help: "Rewrite and rebuild the page properly. Slow, but it's the only way to get a great page." },
  template: { label: "Template", stamp: "TEMPLATE", help: "Pour the existing content into a standard template. Fast. Fine for short pages; long, complex ones come out mangled." },
  redirect: { label: "Redirect", stamp: "REDIRECT", help: "Retire the page and send visitors to its parent section. Cheap. If the parent later goes away, you've built a chain." },
  sunset:   { label: "Sunset",   stamp: "SUNSET",   help: "Delete it. Cheapest of all. Anything that linked to it breaks, and required content can't just disappear." },
  phase2:   { label: "Phase 2",  stamp: "PHASE 2",  help: "Leave it on the old server and promise to deal with it later. Costs nothing now. The owner notices." },
  accept:   { label: "Accept",   stamp: "APPROVED" },
  decline:  { label: "Decline",  stamp: "DECLINED" },
  fix:      { label: "Fix",      stamp: "FIXED" },
  ignore:   { label: "Ignore",   stamp: "IGNORED" },
};

export const PRIORITY_QUOTE = {
  Critical: "“This page is absolutely critical.”",
  Normal: "“It's important, I suppose.”",
  "Can go": "“Honestly? It can go.”",
};

export const FEEDBACK = {
  rebuild:  ["Queued for rebuild. The content strategist cracks their knuckles.", "Rebuild scheduled. Someone will finally read this page.", "Rebuild it is. Fresh content, real headings, alt text and everything."],
  template: ["Templated. It looks like every other page, which is the point.", "Poured into the standard template. Mostly.", "Templated. The owner will say it 'lost something'."],
  redirect: ["Redirect set. Visitors will land somewhere nearby.", "301'd to the parent section. Out of sight.", "Redirected. The URL lives on as a forwarding address."],
  sunset:   ["Sunset. The page is gone. Probably nobody will notice.", "Deleted. A moment of silence for the content.", "Sunset. Into the archive it goes. There is no archive."],
  phase2:   ["Pushed to Phase 2. Phase 2 has no date.", "Phase 2. The owner has been told 'soon'.", "Deferred. It joins the Phase 2 list, which is now a Phase 2 spreadsheet."],
  accept:   ["Approved. You've made a friend, and a ticket.", "Accepted. It's on the board.", "Approved. They'll mention you favorably in a meeting you're not in."],
  decline:  ["Declined. They've cc'd their supervisor.", "Declined, politely. They did not read it politely.", "Declined. You'll hear about this."],
  fix:      ["Fixed. Nobody will ever know how close that was.", "Resolved. Ticket closed. Another one opened.", "Fixed. You updated the ticket with 'resolved, see notes'. There are no notes."],
  ignore:   ["Ignored. It's somebody's problem. At launch, it's yours.", "Snoozed until after launch.", "Ignored. You archived the email. The email remains."],
};

export const TUTORIAL = [
  {
    kind: "page",
    page: { id: "t1", title: "Spreadsheet Studies Newsletter (2013)", path: "/cas/spreadsheets/news-2013", owner: "cas",
            visits: 8, updated: "2013-04", inbound: 0, required: null, complexity: "low", parent: "academics", keep: false },
    shown: { visits: 8, inbound: 0, required: null, complexity: "low", priority: "Can go",
             src: { visits: "Analytics", inbound: "Crawl Nov 2026", required: "Legal register", complexity: "Preview" } },
    tip: "Every card is a page on the old site. Each number has a source tag. These sources are solid: real analytics, a fresh crawl, the legal register. 8 visits a month, untouched since 2013, nothing links to it.",
    good: ["sunset", "redirect"],
    right: "Good call. Solid sources, stale page, no links: safe to sunset.",
    wrong: "That works, but it costs hours on a page nobody reads. With sources this solid, you can trust the card.",
  },
  {
    kind: "page",
    page: { id: "t2", title: "Strategic Initiatives Hub", path: "/strategic-initiatives", owner: "prov",
            visits: 40, updated: "2017-02", inbound: 3, required: null, complexity: "high", parent: "about", keep: false },
    shown: { visits: 22000, inbound: 3, required: null, complexity: "low", priority: "Critical",
             src: { visits: "Analytics (tag broken since 2022)", inbound: "Crawl Nov 2026", required: "Legal register", complexity: "Owner says" } },
    tip: "Now look at the source tags. The traffic comes from an analytics tag that broke in 2022, and the length comes from the owner. The owner says it's critical. Owners always say that. Try Audit.",
    good: ["audit"],
    right: "There it is: 40 visits, not 22,000, and it's sprawling, not short. Audits cost hours, so spend them where shaky sources meet big decisions.",
    wrong: "You trusted a broken analytics tag and the owner's word. It really gets 40 visits a month. When sources look shaky and the stakes are high, audit first.",
    audit: true,
  },
  {
    kind: "page",
    page: { id: "t3", title: "Student Grievance Policy", path: "/policies/grievance", owner: "prov",
            visits: 2400, updated: "2024-06", inbound: 140, required: "Policy", complexity: "high", parent: "about", keep: true },
    shown: { visits: 2400, inbound: 140, required: "Policy", complexity: "high", priority: "Critical",
             src: { visits: "Analytics", inbound: "Crawl Nov 2026", required: "Legal register", complexity: "Preview" } },
    tip: "Required Policy content, 140 inbound links, sprawling, and solid sources. Removing or mangling required content comes back to bite you, loudly, usually in the week before launch.",
    good: ["rebuild"],
    right: "Right. Required and complex pages deserve a real rebuild. A few strong pages beat a lot of facelifts.",
    wrong: "Careful. Required content that's removed, redirected or squeezed into a template returns later as a very public problem. Rebuild pages like this.",
  },
  {
    kind: "request",
    char: "ad",
    request: { title: "URGENT: ANIMATED MASCOT CURSOR", cost: 3, gain: 1, loss: 1,
               body: "CAN THE MOUSE CURSOR BE A LITTLE FLAPPING HERON ON EVERY PAGE? IT TESTED WELL WITH THE MASCOT." },
    tip: "Five people will keep coming back all migration. They remember what you did to their pages and requests. Decline them and the next ask gets bigger and louder. Also: from Week 1, the clock is running. Two minutes a week.",
    good: ["accept", "decline"],
    right: "Either is valid. Spend goodwill like hours: on purpose. That's orientation. The clock starts now.",
    wrong: "Either is valid. Spend goodwill like hours: on purpose. That's orientation. The clock starts now.",
  },
];

export const LENGTH_LABEL = {
  low: "Short (1 screen)",
  med: "Medium (accordions)",
  high: "Sprawling (14 tabs, 3 embedded spreadsheets)",
};

export const MEMO = {
  from: "Office of the Associate Vice Provost for Digital Strategy",
  subject: "RE: Website Launch Retrospective (DRAFT v7)",
  opening: {
    A: "The new site launched on time. People are calling it 'fine', which in higher education is a standing ovation.",
    B: "The new site launched. Most of what matters works, and most of what doesn't was already broken.",
    C: "The new site launched, technically. A working group has been formed to discuss it.",
    D: "The new site launched, in the sense that it is on the internet.",
    F: "The launch has been rebranded as a 'soft launch'. A consultant has been engaged.",
  },
  extra: {
    rebuiltJunk: "We spent {hours} hours rebuilding {title}, which gets {visits} visits a month.",
    skippedBig: "{title} ({visits} visits a month) is still on the legacy server.",
    skippedRequired: "{title} has required {required} content and did not make it to the new site.",
    unreviewed: "{count} pages were never reviewed at all. They were found on launch day, in a folder called 'misc-old-2'.",
    escalated: "{office} escalated to leadership. Twice, according to leadership.",
    grudges: "{who} has a list of {n} grievances, most recently that {last}. It's laminated.",
    postLaunch: "(Found after launch.)",
  },
  praise: [
    "The rebuilt pages are genuinely good. Several deans said 'huh' in a positive tone.",
    "Nobody from Compliance has called. We are choosing to read this as a good sign.",
    "The redirect map is clean. Search traffic barely noticed the move.",
  ],
  closing: {
    A: "Phase 2 kicks off Monday. Please bring the same energy and none of the same Phase 2 list.",
    B: "Phase 2 kicks off Monday. Please bring snacks.",
    C: "Phase 2 kicks off Monday. Phase 1 also continues Monday.",
    D: "Please hold Friday afternoon for a 'lessons learned' session. Attendance is mandatory.",
    F: "Please hold every Friday afternoon for the foreseeable future.",
  },
  signoff: "Sent from my phone during another meeting",
};
