// The old website, one card per page. Everything here is fictional.
//
// use:      how many people really use the page. 0 almost nobody, 1 a few, 2 lots, 3 everyone.
// required: the law or accreditation says the page must exist.
// big:      a long, complicated page. Rebuilding takes longer and a quick copy looks rough.
// who:      one of the three recurring people, if the page is theirs.
// claims:   what the owner says when they think the page matters (high) or doesn't (low).
// noLie:    the claim and the numbers are always honest for this page.
// serious:  the page is never played for laughs.
// visits:   optional real monthly visits, otherwise a typical figure for its "use".
//
// scenes (what happens on launch day):
//   missing  the page is deleted or left for later
//   rough    a big page that got a quick copy
//   kept     a junk page that was copied or rebuilt anyway
//   good     a page done right, used for the one good scene at launch
// Scene formats: news | social | email | note. Outlets, handles and people are fictional.

export const PAGES = [
  // ---------- pages everyone uses ----------
  {
    id: "tuition", icon: "💰", title: "Tuition & Fees", use: 3, big: true,
    what: "What students owe each term, and when it's due.", owner: "Bursar's Office",
    claims: { high: "Every student checks this before paying. Every single term.", low: "It's one table. I doubt anyone reads tables." },
    scenes: {
      missing: { fmt: "news", outlet: "The Heron", headline: "Students Pay Last Year's Tuition After Fee Page Disappears", body: "About 2,100 students paid the old amount. The Bursar's Office is now sending 2,100 polite letters, each asking for $86." },
      rough: { fmt: "social", name: "Priya (sophomore)", handle: "@priya_pays_late", text: "the new tuition page is one table spread across 14 phone screens. I scrolled until I owed a late fee", likes: 1840 },
      good: { fmt: "note", text: "The Bursar's Office reported zero calls about fees on launch day. The staff spent the afternoon not knowing what to do with themselves." },
    },
  },
  {
    id: "calendar", icon: "📅", title: "Academic Calendar", use: 3,
    what: "Start dates, holidays and the week of final exams.", owner: "Registrar",
    claims: { high: "Every student and every professor checks this. Constantly.", low: "Everyone just asks their professor anyway." },
    scenes: {
      missing: { fmt: "email", from: "Registrar", to: "All Students", subject: "Correction: the date of finals", body: "Earlier today we replied to 340 students individually with the date of finals. The date we gave was from 2019. This email is the correction. A correction to this email will follow." },
      good: { fmt: "note", text: "The calendar worked on launch day. Nobody mentioned it, which is the highest compliment a calendar can receive." },
    },
  },
  {
    id: "apply", icon: "🎓", title: "How to Apply", use: 3, big: true,
    what: "Step-by-step instructions for future students.", owner: "Admissions",
    claims: { high: "This is how every new student finds us. All of them.", low: "Most applicants use the national form these days." },
    scenes: {
      missing: { fmt: "news", outlet: "Central State Courier", headline: "Applications to Central State Drop 31% in One Week", body: "The university says the drop is 'seasonal'. A search for 'how to apply' on its website now returns the 2011 homecoming photos." },
      rough: { fmt: "social", name: "Proud parent", handle: "@proud_parent_4", text: "the apply page says step 3 is 'see image above' and there is no image above. we have been on step 3 since tuesday", likes: 960 },
      good: { fmt: "note", text: "Admissions got 214 applications in launch week. Three of them said the website was 'actually easy'. Admissions printed those three out." },
    },
  },
  {
    id: "safety", icon: "🚨", title: "Campus Safety Alerts", use: 3,
    what: "Where the campus posts closures and emergencies.", owner: "Campus Safety",
    claims: { high: "When something happens, everyone comes here at once.", low: "We mostly text alerts now. The page is a backup." },
    scenes: {
      missing: { fmt: "note", text: "A water main broke on launch day. Campus Safety posted the closure to the new site, under 'Alerts'. The new site had no 'Alerts'. The closure was posted to the Dining menu instead, between the soup and the salad bar." },
      good: { fmt: "note", text: "A water main broke on launch day. The closure was online in four minutes, and 6,000 people saw it. The water main is still broken. The website is fine." },
    },
  },
  {
    id: "finaid", icon: "🧾", title: "Financial Aid Deadlines", use: 3, big: true,
    what: "When to apply for grants and loans so the money arrives.", owner: "Financial Aid",
    claims: { high: "Miss a date on this page and a student misses a semester.", low: "Students get these dates by email. Probably." },
    scenes: {
      missing: { fmt: "email", from: "Help Desk", to: "Web Services", cc: ["Financial Aid"], subject: "312 calls", body: "We have had 312 calls asking where Financial Aid went. We have started telling people it moved. We do not know where it moved." },
      rough: { fmt: "note", text: "The quick copy turned the deadline table into one long sentence. Several students read the spring deadline as 'March 1 April 15 May 30' and chose the date they liked best." },
      good: { fmt: "note", text: "Financial Aid hit its deadlines. A student wrote in to say the page 'made sense'. The office has asked to frame the email." },
    },
  },
  {
    id: "parking", icon: "🅿️", title: "Event Parking Map", use: 2,
    what: "Where visitors park for games and graduation.", owner: "Facilities",
    claims: { high: "Every visitor on game day needs this map.", low: "Honestly, nobody reads this. People just follow the car in front." },
    scenes: {
      missing: { fmt: "note", text: "On launch weekend, 400 cars followed the old signs to a gravel lot behind Facilities. The marching band came by shuttle. The band was the only thing on time." },
      good: { fmt: "note", text: "Game day parking went smoothly. A Facilities manager said 'huh', which is the most Facilities has ever said about a website." },
    },
  },
  {
    id: "dining", icon: "🍽️", title: "Dining Hall Hours", use: 2,
    what: "When the dining halls open and what they're serving.", owner: "Dining Services",
    claims: { high: "Students check this three times a day. It's the most loved page we have.", low: "The students just show up. They always find the food." },
    scenes: {
      missing: { fmt: "social", name: "Central State Eats (unofficial)", handle: "@csu_eats", text: "no dining hours online so we are crowdsourcing. current best guess: the north hall is open 'until the soup runs out'", likes: 2300 },
      good: { fmt: "note", text: "Dining hours were online on day one. The north hall still ran out of soup, but everyone knew when." },
    },
  },
  {
    id: "tickets", icon: "🎟️", title: "Athletics Tickets", use: 2, who: "dusty",
    what: "Buy tickets for games and see the season schedule.", owner: "Athletics",
    claims: { high: "THIS PAGE SELLS EVERY TICKET WE SELL.", low: "Most fans buy at the gate anyway." },
    scenes: {
      missing: { fmt: "email", from: "Dusty Rademacher", to: "Web Services", subject: "WHERE ARE THE TICKETS", body: "THE GAME IS SATURDAY. THE TICKET PAGE IS GONE. I HAVE PRINTED 600 TICKETS ON THE OFFICE PRINTER AND I AM SELLING THEM FROM A FOLDING TABLE. PLEASE ADVISE." },
      good: { fmt: "email", from: "Dusty Rademacher", to: "Web Services", subject: "TICKETS", body: "SOLD OUT. THANK YOU. THIS IS MY INDOOR VOICE." },
    },
    talk: {
      rebuild: "They rebuilt my ticket page. Properly. [pause] I printed it out and put it on the fridge. The office fridge.",
      copy: "They copied it over. It works. [pause] It's a little crooked. Like my nose. I can live with crooked.",
      delete: "They deleted the ticket page. [long pause] I've started a reply-all about it. I'm on paragraph four.",
      later: "'Later.' [pause] The game isn't later. The game is Saturday.",
    },
  },
  {
    id: "library", icon: "📚", title: "Library Hours & Study Rooms", use: 2, big: true,
    what: "Opening hours, plus a form to book a study room.", owner: "University Library",
    claims: { high: "During finals, this is the busiest page on the whole site.", low: "Students mostly study at the coffee shop now." },
    scenes: {
      missing: { fmt: "note", text: "With no booking page, students went back to the old system: arriving at 6 AM and leaving a sweater on a chair. By finals week, Study Room 4 had 31 sweaters and no students." },
      rough: { fmt: "note", text: "The quick copy kept the booking form but not the calendar. Every study room now shows as available at every hour, forever. Study Room 4 has been booked by 90 people for Tuesday." },
      good: { fmt: "note", text: "Study rooms booked out for finals within an hour. The library called it 'a normal amount of chaos'." },
    },
  },

  // ---------- pages a few people use ----------
  {
    id: "shuttle", icon: "🚌", title: "Night Shuttle Schedule", use: 1,
    what: "Bus times for students and staff leaving campus late.", owner: "Transportation",
    claims: { high: "The whole night shift depends on this.", low: "It's a bus timetable. People just wait at the stop." },
    scenes: {
      missing: { fmt: "social", name: "Lab Night Owls", handle: "@csu_lab_owls", text: "night shuttle page gone. tonight's plan is to wait at the stop until we evolve", likes: 412 },
      good: { fmt: "note", text: "The night shuttle page made it over. Eleven people rode the last bus home and none of them thought about the website. Correct." },
    },
  },
  {
    id: "rooms", icon: "🏢", title: "Room Booking Form", use: 1,
    what: "How staff reserve a meeting room on campus.", owner: "Facilities",
    claims: { high: "Every meeting on campus starts with this form.", low: "People mostly just take a room and look confident." },
    scenes: {
      missing: { fmt: "note", text: "With no booking form, two committees met in Conference Room B at once. They didn't notice for forty minutes. Both approved the same budget." },
      good: { fmt: "note", text: "Meeting rooms booked normally. Conference Room B hosted exactly one committee at a time." },
    },
  },
  {
    id: "brand", icon: "🎨", title: "Brand Guidelines", use: 1, who: "brenda",
    what: "The official logo, colors and fonts for anyone making a flyer.", owner: "Communications",
    claims: { high: "Every department uses this before printing anything.", low: "Most departments make their own flyers anyway, unfortunately." },
    scenes: {
      missing: { fmt: "note", text: "With no brand guidelines online, the Chemistry department made its own logo. The heron is holding a beaker. It is now on 900 tote bags." },
      good: { fmt: "email", from: "Brenda Okafor-Lindqvist", to: "Web Services", subject: "Brand Guidelines", body: "The guidelines page uses the correct blue, the correct heron and the correct amount of space around the heron. Thank you. I checked twice." },
    },
    talk: {
      rebuild: "They rebuilt the brand guidelines. Properly. [pause] I didn't cry. I made a label that says 'Did not cry.'",
      copy: "Copy and paste. On the brand guidelines. [pause] There's an irony there. I've written it down.",
      delete: "They deleted the brand guidelines. [long pause] Chemistry has already made its own logo. I've seen it. It's holding a beaker.",
      later: "'Later.' [pause] I'll be here later. I'm always here later.",
    },
  },
  {
    id: "grants", icon: "🧪", title: "Research Grants Office", use: 1, big: true,
    what: "How professors apply for research funding.", owner: "Research Office",
    claims: { high: "Every research dollar we get starts on this page.", low: "Professors already know how to apply for grants." },
    scenes: {
      missing: { fmt: "email", from: "Research Office", to: "Web Services", subject: "Grant forms", body: "Faculty can't find the grant forms. One professor has submitted a proposal by mailing a printed copy to the funding agency, which closed its mailroom in 2014. The proposal is now somewhere in a building." },
      rough: { fmt: "note", text: "The quick copy merged the budget template into the page text. Three professors submitted budgets that included the instructions. One requested $45,000 for 'Delete this line before submitting'." },
      good: { fmt: "note", text: "Six grant proposals went out in launch week. None of them requested money for 'Delete this line before submitting'." },
    },
  },
  {
    id: "childcare", icon: "🧸", title: "Campus Child Care Center", use: 1,
    what: "Hours, fees and the waitlist for staff and student parents.", owner: "Child Care Center",
    claims: { high: "Parents check the waitlist every single day.", low: "Parents just call us. They prefer a real person." },
    scenes: {
      missing: { fmt: "note", text: "With the waitlist page gone, parents called instead. The center has one phone line. The phone line now has its own waitlist." },
      good: { fmt: "note", text: "The waitlist page made it over. A parent found a spot for September. The website did its job and nobody had to call anyone." },
    },
  },

  // ---------- junk almost nobody uses ----------
  {
    id: "photos", icon: "📷", title: "2011 Homecoming Photo Gallery", use: 0, big: true,
    what: "1,200 photos from one parade. No captions.", owner: "Alumni Relations",
    claims: { high: "Alumni come back to these photos all the time. They're precious.", low: "Nobody's looked at these since 2012." },
    scenes: {
      kept: { fmt: "note", text: "Your team spent launch week moving 1,200 homecoming photos. The new site's search engine now thinks Central State is a parade." },
    },
  },
  {
    id: "flashtour", icon: "🧭", title: "Virtual Campus Tour", use: 0, big: true,
    what: "An old interactive tour that needs a browser plugin nobody has anymore.", owner: "Admissions",
    claims: { high: "Families take this tour before every visit!", low: "I think it stopped working a while ago." },
    scenes: {
      kept: { fmt: "note", text: "The virtual tour made it to the new site. It still needs a plugin nobody has. It is now a large gray box in a new font." },
    },
  },
  {
    id: "fax", icon: "📠", title: "Fax Cover Sheet Templates", use: 0,
    what: "Four fax cover sheets, in four slightly different fonts.", owner: "Business Office",
    claims: { high: "We fax every day. These are essential.", low: "We stopped faxing when the fax machine became a plant stand." },
    scenes: {
      kept: { fmt: "note", text: "The fax cover sheets moved to the new site. The Business Office was delighted, then remembered the fax machine is a plant stand." },
    },
  },
  {
    id: "election", icon: "🗳️", title: "2016 Student Government Election Results", use: 0,
    what: "Who won student government nine years ago.", owner: "Student Life",
    claims: { high: "Students look back at these results for history projects.", low: "Everyone on this page has graduated." },
    scenes: {
      kept: { fmt: "social", name: "Former Senator", handle: "@stillsenator2016", text: "my old student government win is on the shiny new university website. putting this on my resume again", likes: 77 },
    },
  },
  {
    id: "construction", icon: "🚧", title: "Coming Soon: Our New Website!", use: 0,
    what: "A placeholder from the last website redesign, in 2009.", owner: "Communications",
    claims: { high: "This page builds excitement for the new site.", low: "This is from the last redesign. In 2009." },
    scenes: {
      kept: { fmt: "note", text: "The new website now includes a page announcing that a new website is coming soon. It is technically correct." },
    },
  },
  {
    id: "welcome", icon: "📝", title: "Dean's Welcome Message", use: 0,
    what: "A welcome letter from a dean who left three deans ago.", owner: "College of Arts & Sciences",
    claims: { high: "Every new student reads this welcome message.", low: "The current dean has never mentioned it." },
    scenes: {
      kept: { fmt: "email", from: "College of Arts & Sciences", to: "Web Services", subject: "Welcome message", body: "The new site welcomes students on behalf of a dean who now runs a vineyard. The vineyard has asked us to update its address." },
    },
  },

  // ---------- pages the law requires ----------
  {
    id: "equity", icon: "⚖️", title: "Sexual Misconduct & Equity Policy", use: 1, required: true, noLie: true, serious: true,
    what: "How to report misconduct and what the university must do about it.", owner: "Office of Equity",
    claims: { high: "People need to find this page when it matters.", low: "It isn't visited often, but it is required." },
    scenes: {
      missing: { fmt: "note", serious: true, text: "The Sexual Misconduct & Equity Policy was not on the new site at launch. The Office of Equity posted a temporary copy and filed a required report about the gap. Compliance logged it as a serious finding." },
      good: { fmt: "note", serious: true, text: "The Sexual Misconduct & Equity Policy was easy to find on launch day, with reporting options on the first screen." },
    },
  },
  {
    id: "a11y", icon: "♿", title: "Accessibility Statement", use: 0, required: true,
    what: "The university's promise that the website works for disabled people, and who to contact if it doesn't.", owner: "Compliance",
    claims: { high: "This page is required, and people do use it.", low: "Nobody has ever opened this page. I checked." },
    scenes: {
      missing: { fmt: "email", from: "Pruitt, Abernathy & Sloane LLP", to: "Office of General Counsel", cc: ["Theo Vance"], subject: "Inquiry regarding your accessibility statement", body: "Our client tried to find your accessibility statement to report a problem with your website. We were unable to find it either. We look forward to your reply within 14 days." },
      good: { fmt: "note", text: "The accessibility statement was in place on launch day. Two people used it to report problems, and both got an answer from a person." },
    },
  },
  {
    id: "accred", icon: "🏛️", title: "Accreditation Status", use: 1, required: true,
    what: "Proof the university's degrees are officially recognized.", owner: "Provost's Office",
    claims: { high: "Employers and transfer students check this.", low: "Only the accreditors read this, once every ten years." },
    scenes: {
      missing: { fmt: "news", outlet: "Central State Courier", headline: "Is Central State Accredited? Its Website Isn't Sure", body: "The page proving the university's degrees are recognized went missing in a website relaunch. The university says it is 'very much accredited' and is 'looking for the page'." },
      good: { fmt: "note", text: "The accreditation page made it over intact. A transfer student checked it, nodded and enrolled." },
    },
  },
  {
    id: "refunds", icon: "💸", title: "Tuition Refund Policy", use: 2, required: true, big: true,
    what: "When students get their money back if they drop a class.", owner: "Bursar's Office",
    claims: { high: "Every student who drops a class needs this page.", low: "Students rarely drop classes. Hardly anyone looks." },
    scenes: {
      missing: { fmt: "news", outlet: "The Heron", headline: "Refund Policy Vanishes the Week Before the Drop Deadline", body: "With no published policy, the Bursar's Office is legally bound to honor the most generous version anyone can find. Students have found a 1998 printout." },
      rough: { fmt: "note", text: "The quick copy lost the refund table's headings. The page now says students get '100%', '50%' and '0%' back, with no clue which is which." },
      good: { fmt: "note", text: "The refund policy was clear on launch day. Students who dropped a class knew exactly what they'd get back. The Bursar's Office described the week as 'boring, thank you'." },
    },
  },
];

// Talking heads after page choices that aren't the owner's (see "talk" above).
// Theo reacts to pages the law requires; Kit reacts the first time you use each action.
export const PAGE_TALK = {
  theo: {
    rebuild: "A page the law requires, rebuilt properly. [pause] I don't celebrate. I did nod.",
    copy: "They copy-pasted a page the law requires. [pause] It's there. 'There' is the legal standard. I'd have liked 'good.'",
    missing: "That page is required by law. [pause] I've let {name} know, in writing, with my boss cc'd. And {name}'s boss. And my boss's boss.",
    serious: "That page has to be on the site at launch. I've told {name} directly.",
  },
  kit: {
    rebuild: "We rebuilt it properly. [pause] It's beautiful. Nobody will ever notice. That's how you know it's right.",
    rebuildBig: "Six hours on one page. [pause] I've started calling it by name. Its name is Gary.",
    copy: "Copy. Paste. [pause] 'Fine' is a word I've said a lot this month.",
    copyBig: "Big page, quick copy. The table came out fourteen phone screens wide. [pause] Technically it's on the website.",
    delete: "Delete. [pause] Honestly, the best button. Nobody ever calls to ask where something went. [pause] They do. They do call.",
    later: "'Later.' [pause] Later is a folder on my desktop. The folder is very full.",
  },
};

export const PAGE_BY_ID = Object.fromEntries(PAGES.map((p) => [p.id, p]));

// Typical monthly visits for each level of use, for the "Checked" line.
export const VISITS = [12, 340, 4200, 26000];
export const USE_LABEL = ["Almost nobody", "A few people", "Lots of people", "Everyone"];

// Each run draws this many pages of each kind.
export const DRAW = { core: 3, few: 2, junk: 2, required: 1 };

export function kindOf(p) {
  if (p.required) return "required";
  if (p.use >= 2) return "core";
  if (p.use === 1) return "few";
  return "junk";
}
