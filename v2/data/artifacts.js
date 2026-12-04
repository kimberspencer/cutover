// Problem tickets and the loud "artifacts" that announce them.
// When a problem lands it interrupts play with one of its artifacts, then a
// fix-or-ignore ticket joins the queue.
//
// Placeholders: {title} {path} {inbound} {required} {target}
//               {provost} {dean} {ad} {comms} {compliance} (short names)
// Artifact formats: email | screenshot | news | social. Outlets and handles are fictional.

export const PROBLEMS = {
  broken_links: {
    title: "Broken link report",
    body: "{inbound} pages still link to {path}, which now returns a 404. The help desk has a theory about whose fault this is.",
    fix: "Add redirects", ignore: "Ignore",
    memo: "We sunset {title} while {inbound} pages still linked to it.",
    artifacts: [
      { format: "screenshot", view: "404", url: "{path}", caption: "Screenshot attached to help desk ticket #88213, subject line 'cool cool cool'." },
      { format: "social", posts: [
        { name: "Jordan (class of '27)", handle: "@jordan_reads_syllabi", text: "tried to find {title} on the new site. got a 404 and a heron emoji. very on brand", likes: 214, replies: 31 },
        { name: "Central State Alumni", handle: "@csu_alumni_unofficial", text: "Our bookmarks are now historical artifacts. Thank you for your service, {path}.", likes: 88, replies: 12 },
      ] },
    ],
  },
  chain: {
    title: "Redirect chain audit",
    body: "{path} redirects to {target}, which no longer exists as a page. Visitors bounce through two redirects before landing somewhere unhelpful.",
    fix: "Repoint the redirect", ignore: "Ignore",
    memo: "{path} redirects into a chain that ends nowhere useful.",
    artifacts: [
      { format: "screenshot", view: "loop", url: "{path}", caption: "As seen by a prospective student, a parent and a search engine crawler, in that order." },
    ],
  },
  compliance: {
    title: "Compliance office inquiry",
    body: "{title} held required {required} content. It is not on the new site. {compliance} has scheduled 'a conversation'.",
    fix: "Restore the page", ignore: "Ignore",
    memo: "Required {required} content on {title} went missing.",
    artifacts: [
      { format: "email", subject: "Re: Re: Re: {title} (required {required} content)", thread: [
        { from: "{compliance}", body: "Hello. I can't find {title} on the new site. It contains required {required} content. I'm sure there's a simple explanation." },
        { from: "{compliance}", cc: ["Office of General Counsel"], body: "Following up. Adding General Counsel, as a courtesy." },
        { from: "Office of General Counsel", cc: ["Office of General Counsel", "{provost}"], body: "Thanks, Theo. Adding the Provost, also as a courtesy. Is there a timeline?" },
        { from: "{provost}", cc: ["Office of General Counsel", "{provost}", "Web Services"], body: "Per everyone's last email: is there a timeline? Adding Web Services, who I assume are already on this." },
      ] },
      { format: "news", outlet: "Central State Courier", section: "Local · Education", headline: "Central State's {title} Vanishes From Website Ahead of Review",
        dek: "University says the page is 'being migrated'. It has been 'being migrated' for some time.",
        quote: "We are aware and we are taking it seriously. Also, we have scheduled a conversation.", quoteBy: "a university compliance official", byline: "By Courier Staff" },
    ],
  },
  audit: {
    title: "Accessibility audit finding",
    body: "The templated {title} lost its tables, headings and half of its {required} content. An external auditor has noticed.",
    fix: "Remediate", ignore: "Ignore",
    memo: "The templated {title} failed an audit. It had {required} content in it.",
    artifacts: [
      { format: "screenshot", view: "mangled", url: "{path}", caption: "Page 1 of the auditor's 41-page report. The other 40 pages are also screenshots of this." },
      { format: "email", subject: "Audit finding #12: {title}", thread: [
        { from: "External Accessibility Review", body: "Finding #12: {title} has no headings, three tables rendered as a single paragraph, and a PDF of a scan of a PDF. Severity: high." },
        { from: "{compliance}", cc: ["Web Services"], body: "Forwarding. Calmly." },
      ] },
    ],
  },
  carousel_a11y: {
    title: "Accessibility complaint: carousel",
    body: "The seven-slide auto-advancing carousel can't be paused and moves too fast to read. A formal complaint has been filed.",
    fix: "Add pause controls", ignore: "Ignore",
    memo: "The homepage carousel drew a formal accessibility complaint.",
    artifacts: [
      { format: "screenshot", view: "carousel", url: "/", caption: "Slide 4 of 7, captured between slides 3 and 5, which is the only time anyone has seen it." },
      { format: "social", posts: [
        { name: "Sam (screen reader user)", handle: "@sam_uses_tab", text: "new university homepage reads me seven slide titles every 2 seconds forever. it is like being haunted by a brochure", likes: 1203, replies: 96 },
      ] },
    ],
  },
  autoplay_a11y: {
    title: "Complaint: fight song autoplay",
    body: "The fight song plays at full volume on every page load. The library's quiet floor has filed a noise complaint. So has Disability Services.",
    fix: "Mute by default", ignore: "Ignore",
    memo: "The fight song autoplayed on every page, including the counseling page.",
    artifacts: [
      { format: "social", posts: [
        { name: "Library Quiet Floor (unofficial)", handle: "@shhh_csu", text: "someone opened the course catalog and now 40 people know the fight song by heart", likes: 2410, replies: 188 },
        { name: "Priya", handle: "@priya_studies", text: "opened the counseling center page during a hard week and it played the FIGHT SONG", likes: 3120, replies: 240 },
      ] },
    ],
  },
  applet_security: {
    title: "Security scan: 2008 applet",
    body: "The bridge-load simulator requires a browser plugin that was discontinued years ago. Security flagged it as 'deeply concerning'.",
    fix: "Replace with a video", ignore: "Ignore",
    memo: "We shipped a 2008 applet that Security described as 'deeply concerning'.",
    artifacts: [
      { format: "screenshot", view: "plugin", url: "/engineering/bridge-sim", caption: "What visitors see. What Security sees is worse." },
    ],
  },
  social_a11y: {
    title: "Moderation incident: social wall",
    body: "The unmoderated social wall displayed a meme about the Provost on the Admissions page during a campus tour.",
    fix: "Turn on moderation", ignore: "Ignore",
    memo: "The social wall put a meme about the Provost on the Admissions page.",
    artifacts: [
      { format: "news", outlet: "The Heron", section: "Campus", headline: "Admissions Page Briefly Features Meme of Provost; Tour Group 'Delighted'",
        dek: "The image, captioned 'per my last email', was on screen for 40 minutes.", quote: "Honestly it's the most relatable thing on the website.", quoteBy: "a visiting high school junior", byline: "By The Heron news desk" },
    ],
  },
  consultant: {
    title: "The consultant has admin access",
    body: "The consultant Dean Halloway engaged has 'reimagined' the navigation. It is now a single button labeled 'Journey'.",
    fix: "Roll it back", ignore: "Ignore",
    memo: "A consultant replaced the main navigation with a button labeled 'Journey'.",
    artifacts: [
      { format: "screenshot", view: "journey", url: "/", caption: "The new navigation, in full." },
      { format: "email", subject: "Navigation update (exciting!)", thread: [
        { from: "{dean}", body: "The consultant has shipped some bold ideas! I love how brave it feels." },
        { from: "{comms}", cc: ["{dean}", "Web Services"], body: "The button is #1F3A60. Logging it." },
        { from: "Help Desk", cc: ["{dean}", "{comms}", "Web Services"], body: "We have had 312 calls asking where Financial Aid went." },
      ] },
    ],
  },
  external_review: {
    title: "External compliance review",
    body: "The external reviewers have arrived. They have questions about every required page and a binder you were supposed to prepare.",
    fix: "Assemble the binder", ignore: "Ignore",
    memo: "External compliance reviewers arrived in launch week to an empty binder.",
    artifacts: [
      { format: "email", subject: "External review: logistics", thread: [
        { from: "{compliance}", body: "The reviewers are in Conference Room B. They asked for the binder. I said you'd bring it. Please bring it." },
        { from: "{compliance}", cc: ["{provost}"], body: "Still in Conference Room B. Adding the Provost for awareness." },
      ] },
    ],
  },
  news: {
    title: "It's in the news",
    body: "The problem you ignored has become a story. Reporters are calling the main line, which forwards to your desk phone.",
    fix: "Issue a statement", ignore: "No comment",
    memo: "We ignored {title} until it made the news.",
    artifacts: [
      { format: "news", outlet: "Central State Courier", section: "Local", headline: "Central State Website Launch Hits Snag Over {title}",
        dek: "Officials say the issue was 'known' and 'on a list'.", quote: "It was on a list. The list is long.", quoteBy: "a university spokesperson", byline: "By Courier Staff" },
    ],
  },

  // From surprise cards
  orphan_redirect: {
    title: "Heron Fest donors can't find the form",
    body: "The redirected Heron Fest microsite had a donation form people still used. Donors now land on the homepage and give up.",
    fix: "Build a proper giving page", ignore: "Ignore",
    memo: "We redirected Heron Fest and its donation form with it.",
    artifacts: [
      { format: "email", subject: "Where did the Heron Fest giving page go?", thread: [
        { from: "Office of Advancement", body: "A donor who has given every spring since 2014 says the link now goes to the homepage. They'd like to give. They'd like a page." },
      ] },
    ],
  },
  orphan_donation: {
    title: "Defunct festival site still taking donations",
    body: "The orphaned Heron Fest microsite is still accepting donations for a festival that ended in 2014. The money goes to an account nobody can find.",
    fix: "Shut it down properly", ignore: "Ignore",
    memo: "An orphan microsite collected donations for a festival that ended in 2014.",
    artifacts: [
      { format: "news", outlet: "Central State Courier", section: "Local", headline: "University Website Still Collecting Money for 2014 Festival",
        dek: "The payments go to an account labeled 'HERON FEST DO NOT CLOSE'.", quote: "I wanted to support the festival. I did not know it was over.", quoteBy: "a donor", byline: "By Courier Staff" },
      { format: "screenshot", view: "form", url: "/heron-fest-2014/give", caption: "Still live. Still taking cards. Still says 'See you in 2015!'" },
    ],
  },
  retention_missing: {
    title: "Records Retention Policy: gone",
    body: "The only published copy of the Records Retention Policy was on a page you deferred. Departments are now retaining records based on vibes.",
    fix: "Publish the policy", ignore: "Ignore",
    memo: "The only copy of the Records Retention Policy didn't make it to the new site.",
    artifacts: [
      { format: "email", subject: "Records Retention Policy?", thread: [
        { from: "{compliance}", body: "Several departments have asked where the Records Retention Policy went. I'd also like to know. I helped write it." },
        { from: "Office of the Registrar", cc: ["{compliance}", "Web Services"], body: "In the meantime we are keeping everything forever. Is that allowed? We've run out of filing cabinets." },
      ] },
    ],
  },
  api_minor: {
    title: "The API changed 'slightly'",
    body: "The vendor's 'slight' change renamed one field. Event dates now show as 'undefined'.",
    fix: "Patch the templates", ignore: "Ignore",
    memo: "Event dates showed 'undefined' after the vendor's 'slight' API change.",
    artifacts: [
      { format: "screenshot", view: "undefined", url: "/events", caption: "Homecoming is on undefined. Please plan accordingly." },
    ],
  },
  api_break: {
    title: "The API changed. Not slightly.",
    body: "Monday's 'slight' API change broke every template that pulls dates, names or images. Which is all of them.",
    fix: "Rebuild the integrations", ignore: "Ignore",
    memo: "The vendor's Friday 4:55 p.m. API change broke every template.",
    artifacts: [
      { format: "screenshot", view: "undefined", url: "/events", caption: "Undefined, undefined, undefined. The vendor calls this 'expected behavior'." },
      { format: "email", subject: "RE: Small API update (FYI!)", thread: [
        { from: "Customer Success Partner, CMS vendor", body: "Hi team! Just confirming the small update went out smoothly! Let me know if there's anything at all :)" },
        { from: "Web Services", cc: ["Customer Success Partner, CMS vendor"], body: "Everything is undefined." },
        { from: "Customer Success Partner, CMS vendor", cc: ["Web Services", "{provost}"], body: "Great question! Looping in the Provost to explore our Premium Support tier." },
      ] },
    ],
  },
  payroll: {
    title: "Where is payday?",
    body: "/misc/faq2 was how most staff found the payroll calendar. It's gone. 400 people have emailed Human Resources, who have forwarded all 400 to you.",
    fix: "Restore the payroll FAQ", ignore: "Ignore",
    memo: "We deleted the page staff use to find out when they get paid.",
    artifacts: [
      { format: "email", subject: "FW: FW: FW: FW: when is payday??", thread: [
        { from: "Human Resources", body: "Forwarding the attached 400 emails. Most say 'when is payday'. Several say it in all caps." },
        { from: "{ad}", cc: ["Human Resources", "Web Services"], body: "WHEN IS PAYDAY" },
        { from: "{provost}", cc: ["Human Resources", "Web Services", "{ad}"], body: "Per everyone's email: when is payday?" },
      ] },
    ],
  },
  sheet: {
    title: "Someone edited the Google Sheet",
    body: "The program list now pulls from the intern's shared sheet. Someone with the link added a 'Bachelor of Vibes'. It's on the website.",
    fix: "Lock it down", ignore: "Ignore",
    memo: "A 'Bachelor of Vibes' appeared on the degree list.",
    artifacts: [
      { format: "social", posts: [
        { name: "Marcus", handle: "@marcus_undeclared", text: "finally a major i can commit to. Bachelor of Vibes, Central State. applying today", likes: 5400, replies: 410 },
        { name: "The Heron (student paper)", handle: "@theheron_news", text: "We have reached out to the Bachelor of Vibes program for comment. Its office hours are 'whenever'.", likes: 1990, replies: 77 },
      ] },
    ],
  },
  donor: {
    title: "A donor's name is missing",
    body: "The page you sunset was a tribute to a major donor. The donor's family found out from a 404. Advancement would like a word. Several words.",
    fix: "Build a tribute page", ignore: "Ignore",
    memo: "We sunset a donor tribute page, and the family found out from a 404.",
    artifacts: [
      { format: "news", outlet: "Central State Courier", section: "Local", headline: "Family of Longtime Donor Finds Tribute Page Replaced by Error Message",
        dek: "University apologizes, cites 'migration'.", quote: "We just wanted to show the grandkids.", quoteBy: "a family member", byline: "By Courier Staff" },
    ],
  },
  a11y_letter: {
    title: "Letter from Pruitt, Abernathy & Sloane LLP",
    body: "A law firm has sent a formal 'inquiry' about the accessibility of the new site. It cites specific pages. It uses the word 'pursuant' eleven times.",
    fix: "Commission remediation", ignore: "Ignore",
    memo: "A law firm's accessibility letter went unanswered.",
    artifacts: [
      { format: "email", subject: "Pursuant to our letter dated…", thread: [
        { from: "Pruitt, Abernathy & Sloane LLP", body: "Pursuant to our prior correspondence, and pursuant to the applicable standards, we request a written remediation plan within ten business days." },
        { from: "{compliance}", cc: ["Office of General Counsel", "Web Services"], body: "This is the one I mentioned. Several times. It's in the file." },
      ] },
    ],
  },
};

// Severity: major problems tend to land in weeks 7–8 and can resurface as news.
export const MAJOR = new Set([
  "compliance", "audit", "applet_security", "social_a11y", "autoplay_a11y", "consultant", "external_review",
  "orphan_donation", "retention_missing", "api_break", "payroll", "donor", "a11y_letter",
]);
