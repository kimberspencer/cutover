// Surprise cards. A run draws a few, each in a random week.
// Each option: label, hours, note (shown after), and effects:
//   mood:    { characterId: delta }
//   grudge:  { characterId: "text" }      (remembered and quoted back)
//   problem: "type" or { type, delay: [min, max] }
//   nextWeekHours: -8                      (hours lost next week)
//   fixOpen: ["audit", ...]                (resolves open problems of those types)
//   memo:    "line for the launch memo"
// timeout: index of the option taken if the clock runs out.
// requires: "sunset" means only drawn once you've sunset a page that had a patron.

export const SURPRISES = [
  {
    id: "orphan", minWeek: 2, maxWeek: 6, timeout: 2,
    title: "The orphan microsite",
    from: "Found during a link crawl",
    path: "/heron-fest-2014",
    body: "A crawl turned up /heron-fest-2014: 40 pages, no owner, no analytics tag, last edited by an account named 'temp_intern3'. Its donation form still works.",
    options: [
      { label: "Adopt it", hours: 6, note: "You now own a 2014 festival. It's yours forever.", mood: { comms: 1 }, memo: "We adopted the Heron Fest microsite and gave its donors a real page." },
      { label: "Redirect all of it", hours: 1, note: "40 pages, one redirect. Elegant.", problem: { type: "orphan_redirect", delay: [1, 2] } },
      { label: "Close the tab", hours: 0, note: "You didn't see anything. Nobody saw you not see anything.", problem: "orphan_donation" },
    ],
  },
  {
    id: "retention", minWeek: 2, maxWeek: 6, timeout: 2,
    title: "The only copy of a policy",
    from: "A comment in the page source",
    path: "/admin-old/docs/rrp-final-FINAL2.html",
    body: "A stale page with 11 visits a month turns out to be the only published copy of the Records Retention Policy. The 'official' PDF links back to this page.",
    options: [
      { label: "Rebuild it properly", hours: 8, note: "{compliance} sends a one-word email: 'Thank you.' It feels like a medal.", mood: { compliance: 2 }, memo: "We found and rebuilt the only copy of the Records Retention Policy." },
      { label: "Template it, carefully", hours: 2, note: "It's on the new site. It looks like a terms-of-service page. It is one.", mood: { compliance: 1 } },
      { label: "Phase 2", hours: 0, note: "Phase 2 now contains a policy. Phase 2 has no date.", problem: "retention_missing", grudge: { compliance: "you deferred the Records Retention Policy" } },
    ],
  },
  {
    id: "vendor455", minWeek: 2, maxWeek: 7, timeout: 1,
    title: "4:55 p.m., Friday",
    from: "Customer Success Partner, CMS vendor",
    path: "(email)",
    body: "\"Hi team! Quick heads-up: the content API is changing slightly on Monday. Nothing major! Docs to follow. Have a great weekend!!\" The docs did not follow.",
    options: [
      { label: "Work the weekend", hours: 0, nextWeekHours: 8, note: "Saturday and Sunday disappear. Next week starts tired (−8h).", memo: "The team worked a weekend because of a 4:55 p.m. Friday email." },
      { label: "Reply Monday", hours: 0, note: "You close the laptop. Monday is a future-you problem.", problem: "api_break" },
      { label: "Ask what 'slightly' means", hours: 1, note: "Reply: 'Great question!' Then: one renamed field.", problem: { type: "api_minor", delay: [1, 1] } },
    ],
  },
  {
    id: "payroll", minWeek: 2, maxWeek: 7, timeout: 2,
    title: "The page called faq2",
    from: "Content inventory, row 4,112",
    path: "/misc/faq2",
    body: "/misc/faq2 has no title, no owner and a 2015 design. Analytics say 3 visits. Analytics have been broken since 2022. It mentions 'pay periods'.",
    options: [
      { label: "Rebuild it as a real page", hours: 4, note: "It's the payroll calendar. Staff will never know how close it came.", memo: "We noticed /misc/faq2 was the payroll calendar before it was too late." },
      { label: "Template it", hours: 2, note: "It's on the new site. It still says faq2." },
      { label: "Sunset it. It's called faq2.", hours: 0.5, note: "Gone. It was called faq2, after all.", problem: "payroll" },
    ],
  },
  {
    id: "sheet", minWeek: 2, maxWeek: 6, timeout: 1,
    title: "The intern's Google Sheet",
    from: "Graduate assistant, Dean's office",
    path: "/academics/programs",
    body: "The Degree Programs page is generated from a Google Sheet an intern made in 2019. It is the only accurate list of programs at the university. Anyone with the link can edit.",
    options: [
      { label: "Import it properly", hours: 4, note: "The program list lives in the CMS now. {dean} calls it 'visionary'.", mood: { dean: 1 } },
      { label: "Keep linking to the sheet", hours: 0.5, note: "If it isn't broken, nobody has edited it yet.", problem: "sheet" },
    ],
  },
  {
    id: "donor", minWeek: 3, maxWeek: 7, timeout: 2, requires: "sunset",
    title: "Advancement is on line 1",
    from: "Office of Advancement",
    path: "{sunsetPath}",
    body: "Advancement asks, very carefully, whether a page you sunset, {sunsetTitle}, was the one that thanked a major donor by name. It was. The donor's family is visiting next month.",
    options: [
      { label: "Build a tribute page", hours: 3, note: "Advancement sends a fruit basket. The team eats it in four minutes.", mood: { provost: 1 }, memo: "We rebuilt a donor tribute page before the family visited." },
      { label: "Explain how redirects work", hours: 1, note: "Advancement nods slowly. Advancement does not understand. Advancement tells the Provost.", mood: { provost: -1 }, grudge: { provost: "Advancement had to call about a donor page" } },
      { label: "Let it ring", hours: 0, note: "It rings for a long time.", problem: "donor" },
    ],
  },
  {
    id: "board", minWeek: 2, maxWeek: 7, timeout: 1,
    title: "The trustee and the old URL",
    from: "Office of the President",
    path: "/president-old.html",
    body: "A trustee has used /president-old.html as their homepage since 2008. It will 404 on launch day. The trustee will notice at 6:02 a.m.",
    options: [
      { label: "One special redirect, just for them", hours: 0.5, note: "Diplomacy, in one line of config.", mood: { provost: 1 } },
      { label: "Email them the new URL", hours: 0, note: "The trustee replies: 'What is a URL'.", mood: { provost: -1 }, grudge: { provost: "a trustee got a 404 on launch day" } },
    ],
  },
  {
    id: "lawletter", minWeek: 4, maxWeek: 7, timeout: 2,
    title: "A letter from Pruitt, Abernathy & Sloane LLP",
    from: "Certified mail",
    path: "(letter)",
    body: "A law firm writes 'pursuant to' its concerns about the accessibility of the university's web presence. It cites the accessibility statement, the homepage and 'various templated pages'.",
    options: [
      { label: "Commission a full audit", hours: 6, note: "Every open accessibility ticket gets fixed in the process. {compliance} looks almost pleased.", mood: { compliance: 2 }, fixOpen: ["audit", "carousel_a11y", "autoplay_a11y"], memo: "We answered a law firm's letter with an audit, not a shrug." },
      { label: "Send them the accessibility statement", hours: 1, note: "You attached the statement. Whether it exists on the new site is a separate question.", checkStatement: true },
      { label: "Forward to Legal", hours: 0, note: "Legal forwards it back. With a sticky note: 'yours'.", mood: { compliance: -1 }, problem: "a11y_letter" },
    ],
  },
];
