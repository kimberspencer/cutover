// Offices (page owners) and the five recurring characters. All fictional.
//
// Casting note: each character's comedy comes from their job, not their
// identity. Annoying traits are spread across the cast, and everyone gets
// sympathetic moments. In-game text uses names and titles, not pronouns.

export const OFFICES = {
  comm: { name: "University Communications" },
  adm:  { name: "Undergraduate Admissions" },
  fin:  { name: "Student Financial Services" },
  prov: { name: "Office of the Provost" },
  reg:  { name: "Office of the Registrar" },
  sl:   { name: "Student Life" },
  hr:   { name: "Human Resources" },
  res:  { name: "Research & Sponsored Programs" },
  ath:  { name: "Herons Athletics" },
  cas:  { name: "College of Arts & Sciences" },
  eng:  { name: "College of Engineering" },
};

// Which character takes a page's fate personally.
export const PATRON = {
  prov: "provost", reg: "provost", res: "provost", adm: "provost", fin: "provost",
  cas: "dean", eng: "dean", sl: "dean",
  ath: "ad",
  comm: "comms", hr: "comms",
};

export const CHARACTERS = {
  provost: {
    name: "Harold Pemberton III", title: "Provost", short: "Provost Pemberton",
    trait: "Writes in memos. Never angry, only 'following up'.",
    quote: "Per my last email, regarding the time {grudge}: still thinking about it. Anyway.",
    thanks: ["Noted, and appreciated. Genuinely.", "This is the kind of follow-through I mentioned in my memo.", "Thank you. I'll say so in a meeting."],
  },
  dean: {
    name: "Marguerite Halloway", title: "Dean of Arts & Sciences", short: "Dean Halloway",
    trait: "Has a vision. The vision has a mood board. The mood board is mostly sunsets.",
    quote: "I'm still processing the time {grudge}. But let's dream bigger.",
    thanks: ["Oh, this is lovely. You get it.", "That page finally feels like us.", "See? Vision AND execution."],
  },
  ad: {
    name: "Dusty Rademacher", title: "Athletic Director", short: "AD Rademacher",
    trait: "Every email is URGENT. Every subject line is in capitals. Loves the team.",
    quote: "ALSO STILL NOT OVER THE TIME {grudge}.",
    thanks: ["THANK YOU!!! GO HERONS!!!", "THIS IS WHAT TEAMWORK LOOKS LIKE.", "HUGE. HUGE WIN."],
  },
  comms: {
    name: "Brenda Okafor-Lindqvist", title: "Director of University Communications", short: "Director Okafor-Lindqvist",
    trait: "Guardian of the brand guide. Owns a ruler for measuring logo clear-space.",
    quote: "For the record, I've logged the time {grudge} (exceptions log, row 14).",
    thanks: ["On-brand. Thank you.", "Clear-space respected. Appreciated.", "That's exactly what the guide says. Well done."],
  },
  compliance: {
    name: "Theo Vance", title: "Chief Compliance Officer", short: "Officer Vance",
    trait: "Calm. Never raises their voice. Never forgets. Always right.",
    quote: "Noted for the file: {grudge}. The file is open on my desk.",
    thanks: ["Thank you. That's one less thing for the file.", "Good. That's what the regulation intended.", "Appreciated. Required content belongs on the site."],
  },
};

// Request chains. Step 1, then step 2 and 3 depend on whether you accepted
// ("a") or declined ("d") the previous step. Costs are hours.
// risk: problem scheduled if accepted. declineRisk: problem if declined.
export const CHAINS = {
  provost: {
    1: { title: "Quick favor: research interests on faculty pages", cost: 3, gain: 1, loss: 1,
         body: "Per our conversation (which you may not recall), every faculty page needs a 'Research Interests' section. Just a quick thing. Should be easy for your team." },
    "2a": { title: "Circling back: office hours, too", cost: 4, gain: 1, loss: 1,
         body: "Thank you for the research interests. Truly. Now that they exist, could each faculty page also list office hours, pulled live from the scheduling system? A small follow-on." },
    "2d": { title: "Per my last email", cost: 5, gain: 1, loss: 2, cc: "Vice Provost for Academic Affairs",
         body: "Per my last email, which I've re-attached for convenience, and copying the Vice Provost for visibility: the faculty pages. I'm sure it was an oversight." },
    "3a": { title: "One last thing (promise)", cost: 5, gain: 2, loss: 1,
         body: "Wonderful work. The Board would love a 'Faculty Excellence' landing page by launch. Nothing fancy. Perhaps some video. Perhaps a lot of video." },
    "3d": { title: "As previously discussed (and discussed before that)", cost: 6, gain: 2, loss: 2, cc: "Office of the President",
         body: "As previously discussed, and as discussed before that: I've scheduled a recurring Tuesday meeting titled 'Web Alignment'. It has no end date. Accepting it would show good faith." },
  },
  dean: {
    1: { title: "A homepage carousel, but visionary", cost: 3, gain: 1, loss: 1, risk: "carousel_a11y",
         body: "Seven slides, auto-advancing, one per department, with a soundtrack. I've attached a mood board. It's mostly sunsets." },
    "2a": { title: "What if the carousel… talked?", cost: 5, gain: 1, loss: 1,
         body: "The carousel is wonderful. What if it were an AI concierge that greets visitors by name? I don't know how. That's your department, which is why I love working with you." },
    "2d": { title: "Rethinking 'no'", cost: 6, gain: 1, loss: 2,
         body: "I've been reflecting on your 'no'. I think what you meant was 'not yet'. Let's do parallax scrolling on every page, so the site feels like it's breathing." },
    "3a": { title: "The virtual open house, in 3D", cost: 6, gain: 2, loss: 1,
         body: "The virtual open house should be in 3D. Prospective students could walk the quad as herons. I've already mentioned it to the donors, who said 'oh'." },
    "3d": { title: "I've engaged a consultant", cost: 4, gain: 1, loss: 2, declineRisk: "consultant",
         body: "Since we couldn't find alignment, I've engaged a consultant to 'reimagine the digital front door'. They start Monday and need admin access to everything. Could you set that up?" },
  },
  ad: {
    1: { title: "URGENT: RIVALRY GAME COUNTDOWN CLOCK", cost: 4, gain: 2, loss: 1,
         body: "NEED A COUNTDOWN TO THE RIVALRY GAME ON THE HOMEPAGE. ABOVE THE FOLD. BIGGER THAN THE LOGO. THIS IS FOR SCHOOL SPIRIT. CALL ME." },
    "2a": { title: "URGENT: CLOCK IS GREAT. NOW IT NEEDS SOUND", cost: 3, gain: 1, loss: 1, risk: "autoplay_a11y",
         body: "COUNTDOWN LOOKS AMAZING!!! CAN IT PLAY THE FIGHT SONG WHEN THE PAGE LOADS? EVERY PAGE? AT FULL VOLUME? FOR SPIRIT?" },
    "2d": { title: "URGENT URGENT: COUNTDOWN AND A HOMEPAGE TAKEOVER", cost: 6, gain: 1, loss: 2, cc: "President's Chief of Staff",
         body: "SINCE THE CLOCK DIDN'T HAPPEN I NOW NEED THE WHOLE HOMEPAGE ON GAME DAY. FULL TAKEOVER. MASCOT FULL-SCREEN. I HAVE CC'D THE PRESIDENT'S OFFICE. NOTHING PERSONAL. GO HERONS." },
    "3a": { title: "URGENT: JUMBOTRON INTEGRATION", cost: 5, gain: 2, loss: 1,
         body: "CAN THE WEBSITE SHOW ON THE JUMBOTRON. OR THE JUMBOTRON ON THE WEBSITE. EITHER. BOTH. WHATEVER IS FASTER." },
    "3d": { title: "The President would like to know why there is no countdown clock", cost: 4, gain: 2, loss: 3, cc: "Office of the President",
         body: "I DIDN'T WANT TO ESCALATE. I ESCALATED. THE PRESIDENT WOULD LIKE TO KNOW WHY THERE IS NO COUNTDOWN CLOCK. PLEASE ADVISE BY END OF DAY. (HAPPY TO HELP.)" },
  },
  comms: {
    1: { title: "Brand compliance checklist (212 items)", cost: 3, gain: 1, loss: 1,
         body: "Attached is a 212-item checklist for the new site. Item 1: the heron faces right. Always right. Item 2: the blue is #1F3A5F, not #1F3A60. Please confirm receipt." },
    "2a": { title: "Brand review, round two (minor)", cost: 2, gain: 1, loss: 1,
         body: "Thank you. 209 of 212 items now pass. Item 47: the heron on the Dining page is facing left. I've circled it. Twice, for emphasis." },
    "2d": { title: "Brand exceptions log", cost: 5, gain: 1, loss: 2,
         body: "I've opened an exceptions log for the new site. You currently hold 38 of the 38 entries. Please review each one and initial in the margin." },
    "3a": { title: "Approved heron poses, version 4", cost: 4, gain: 2, loss: 1,
         body: "The brand guide now permits four heron poses (up from three). Please update every instance to one of the four. Pose 3 has been retired with honors." },
    "3d": { title: "Logo clear-space audit", cost: 6, gain: 2, loss: 2, cc: "Vice President for Marketing",
         body: "A clear-space audit has been scheduled for every page on the new site. It will be conducted with a ruler. I will be bringing the ruler." },
  },
  compliance: {
    1: { title: "Accessibility statement: please confirm", cost: 2, gain: 2, loss: 1,
         body: "Could you confirm the digital accessibility statement will be live at launch, at the same URL? The answer only needs to be 'yes'. I'll wait." },
    "2a": { title: "Thank you. One more.", cost: 3, gain: 1, loss: 1,
         body: "Thank you. Since you're here: the records-retention schedule requires an archived copy of every retired page. A simple export is fine. I'm not asking for anything fancy. I never am." },
    "2d": { title: "Noted for the file", cost: 3, gain: 1, loss: 2,
         body: "I've noted your reply for the file. Could you at least add the required privacy footer to every template? It is, as the name suggests, required." },
    "3a": { title: "Pre-launch compliance walkthrough", cost: 3, gain: 2, loss: 1,
         body: "Let's walk the required pages together before launch. Thirty minutes. I'll bring the checklist; you bring the URLs. There may be coffee." },
    "3d": { title: "External review scheduled", cost: 6, gain: 2, loss: 2, declineRisk: "external_review",
         body: "Given the pattern, I've scheduled an external compliance review for launch week. Preparing a binder would help. Nothing personal. It's all in the file." },
  },
};

// Grudge phrasing (fills {title}).
export const GRUDGE = {
  sunset: "you sunset {title}",
  phase2: "you pushed {title} to Phase 2",
  redirect: "you redirected {title}",
  decline: "you declined '{title}'",
  timeout: "you never answered '{title}'",
  compliance: "{title} went missing",
  surprise: "{title}",
};
