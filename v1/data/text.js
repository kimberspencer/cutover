// Flavor text: action feedback, problem cards, tutorial, launch memo.
// Placeholders in {braces} are filled in by the game.

export const ACTION_INFO = {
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

export const PROBLEM_TEXT = {
  broken_links: {
    title: "Broken link report",
    body: "{inbound} pages still link to {path}, which now returns a 404. The help desk has a theory about whose fault this is.",
    fix: "Add redirects", ignore: "Ignore",
    memo: "We sunset {title} while {inbound} pages still linked to it.",
  },
  chain: {
    title: "Redirect chain audit",
    body: "{path} redirects to {target}, which no longer exists as a page. Visitors bounce through {hops} before landing somewhere unhelpful.",
    fix: "Repoint the redirect", ignore: "Ignore",
    memo: "{path} redirects into a chain that ends nowhere useful.",
  },
  compliance: {
    title: "Compliance office inquiry",
    body: "{title} held required {required} content. It is not on the new site. The Compliance Office has scheduled 'a conversation'.",
    fix: "Restore the page", ignore: "Ignore",
    memo: "Required {required} content on {title} went missing at launch.",
  },
  audit: {
    title: "Accessibility audit finding",
    body: "The templated {title} lost its tables, headings and half of its {required} content. An external auditor has noticed.",
    fix: "Remediate", ignore: "Ignore",
    memo: "The templated {title} failed an audit. It had {required} content in it.",
  },
  carousel_a11y: {
    title: "Accessibility complaint: carousel",
    body: "The seven-slide auto-advancing carousel can't be paused and moves too fast to read. A formal complaint has been filed.",
    fix: "Add pause controls", ignore: "Ignore",
    memo: "The homepage carousel drew a formal accessibility complaint.",
  },
  applet_security: {
    title: "Security scan: 2008 applet",
    body: "The bridge-load simulator requires a browser plugin that was discontinued years ago. Security flagged it as 'deeply concerning'.",
    fix: "Replace with a video", ignore: "Ignore",
    memo: "We shipped a 2008 applet that Security described as 'deeply concerning'.",
  },
  social_a11y: {
    title: "Moderation incident: social wall",
    body: "The unmoderated social wall displayed a meme about the Provost on the Admissions page during a campus tour.",
    fix: "Turn on moderation", ignore: "Ignore",
    memo: "The social wall put a meme about the Provost on the Admissions page.",
  },
};

export const TUTORIAL = [
  {
    kind: "page",
    page: { id: "t1", title: "Spreadsheet Studies Newsletter (2013)", path: "/cas/spreadsheets/news-2013", owner: "cas",
            visits: 8, updated: "2013-04", inbound: 0, required: null, complexity: "low", parent: "academics", keep: false },
    tip: "Every card is a page on the old site. Read the record: traffic, last updated, inbound links and required content. This one has 8 visits a month, hasn't changed since 2013 and nothing links to it.",
    good: ["sunset", "redirect"],
    right: "Good call. Low traffic, stale and nothing links to it: sunset is safe. Redirect would also be fine.",
    wrong: "That works, but it costs hours on a page nobody reads. Pages like this are safe to sunset.",
  },
  {
    kind: "page",
    page: { id: "t2", title: "Student Grievance Policy", path: "/policies/grievance", owner: "prov",
            visits: 2400, updated: "2024-06", inbound: 140, required: "Policy", complexity: "high", parent: "about", keep: true },
    tip: "This page holds required Policy content and has 140 inbound links. Sunsetting or redirecting required content will come back to bite you. Its page length is 'Sprawling', so a template will mangle it.",
    good: ["rebuild"],
    right: "Right. Required and complex pages deserve a real rebuild. A few strong pages beat a lot of facelifts.",
    wrong: "Careful. Required content that's removed, redirected or squeezed into a template tends to return weeks later as a problem card. Rebuild pages like this.",
  },
  {
    kind: "request",
    request: { id: "t3", office: "ath", cost: 3, gain: 1, loss: 1, title: "Animated mascot cursor",
               body: "Can the mouse cursor be a little flapping heron on every page? It tested well with the mascot." },
    tip: "Stakeholders send requests. Accepting costs hours but builds goodwill. Declining saves hours but annoys the office. Offices that get too annoyed escalate, and escalations cost hours too.",
    good: ["accept", "decline"],
    right: "Either is valid. Spend goodwill like hours: on purpose. That's orientation. Your real 8 weeks start now.",
    wrong: "Either is valid. Spend goodwill like hours: on purpose. That's orientation. Your real 8 weeks start now.",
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
