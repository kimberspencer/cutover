// Things that were not in the project plan. Each run gets two.
// Option effects: cost (hours now), mood {person: change}, legal (count of legal
// trouble), damage (points off "Important pages"), note (shown right away) and
// scene (shown on launch day). The first option is always the careful one.

export const SURPRISES = [
  {
    id: "orphan", icon: "🦩", title: "A website nobody owns",
    body: "While moving pages, your team finds heronfest2014.centralstate.edu: forty pages about a festival that last happened in 2014. Nobody owns it. Its donation form still works.",
    options: [
      { label: "Shut it down, send visitors to the giving page", cost: 1, note: "Heron Fest is closed. Visitors now land on the real giving page." },
      { label: "Leave it. It isn't on your list", cost: 0, damage: 5, note: "You closed the tab. Heron Fest lives on.",
        scene: { fmt: "email", from: "Advancement Office", to: "Web Services", subject: "Heron Fest donations", body: "Someone shared the Heron Fest page on launch day. It has taken $11,400 in donations for a festival that ended in 2014. We now have a refund process. We did not want a refund process." } },
    ],
  },
  {
    id: "retention", icon: "🗄️", title: "The only copy",
    body: "A page called 'Records Retention (old)' looks like junk. It isn't. The Registrar says it's the only published copy of the rule for how long the university must keep student records. There is no 'new'.",
    options: [
      { label: "Rebuild it now", cost: 3, mood: { theo: 1 }, note: "Theo saw the change and replied 'Good catch.' From Theo, that's a parade." },
      { label: "Leave it for later", cost: 0, mood: { theo: -1 }, legal: 1, legalNote: "the Records Retention rule missing", note: "It's on the later list.",
        scene: { fmt: "note", text: "With no published records rule, the Registrar decided to keep everything forever, to be safe. There are now filing cabinets in the hallway outside the Registrar's office. The hallway has a waitlist." } },
    ],
  },
  {
    id: "payroll", icon: "💵", title: "faq2",
    body: "A page called 'Misc FAQ 2' was on your list to delete. Then HR calls: it's the only place staff can look up payday dates. Nobody knows why it's called faq2. Nobody remembers faq1.",
    options: [
      { label: "Give it a real page", cost: 2, note: "Payday dates now live on a page called 'Payday dates'." },
      { label: "Delete it with the other junk", cost: 0, mood: { dusty: -1 }, damage: 4, note: "faq2 is gone.",
        scene: { fmt: "email", from: "Human Resources", to: "Web Services", cc: ["Dusty Rademacher"], subject: "Re: WHEN IS PAYDAY", body: "We've had 900 calls asking when payday is. One was from the Athletic Director, who asked in capital letters, over the phone. We didn't know that was possible." } },
    ],
  },
  {
    id: "sheet", icon: "📊", title: "The intern's spreadsheet",
    body: "The list of every degree on the website is pulled live from a spreadsheet. The spreadsheet belongs to a student intern who graduated in 2023 and still owns the file.",
    options: [
      { label: "Move the list into the new site", cost: 3, note: "The degree list is safe. The former intern got a thank-you email and was confused by it." },
      { label: "It works. Leave it", cost: 0, damage: 6, note: "The spreadsheet stays where it is.",
        scene: { fmt: "note", text: "During launch week, the former intern tidied up some old files. The website's list of degrees now has one entry: 'Untitled spreadsheet (3)'. Two students have asked how to major in it." } },
    ],
  },
  {
    id: "vendor", icon: "📨", title: "4:55 PM on a Friday",
    body: "An email from the new system's vendor arrives at 4:55 PM on Friday: 'Heads up! A small change to how news stories load goes live Monday. Should be fine!'",
    options: [
      { label: "Test it before Monday", cost: 3, note: "Your team tested it. It wasn't fine. Now it is." },
      { label: "Deal with it Monday", cost: 0, damage: 6, note: "You logged off at 4:56.",
        scene: { fmt: "social", name: "Central State Alumni", handle: "@csu_alumni_unofficial", text: "every news story on the new central state homepage is titled 'undefined'. honestly the most accurate headline the university has ever run", likes: 4700 } },
    ],
  },
];

export const SURPRISE_BY_ID = Object.fromEntries(SURPRISES.map((x) => [x.id, x]));
