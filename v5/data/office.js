// Office life: things that happen around the migration. Each run gets two.
// The chores are spread across the cast: Theo has the fridge rota and the
// fire-warden sheet, Dusty has the cake and the meeting, Brenda has the room hold.
// Option effects work like request answers (see people.js): cost (hours now),
// mood {person: change}, hint (the visible cost, shown on the button), legal,
// damage (points off "Important pages"), note, talk (talking head) and scene
// (shown on launch day if this choice turns out to be a mistake).

export const OFFICE = [
  {
    id: "fridge", icon: "🧊", title: "The break-room fridge",
    body: "There's a smell in the break room. Theo's cleaning rota, taped to the fridge, says it's Web Services' week. Theo made the rota in 2017. Nobody has changed it since.",
    options: [
      { label: "Clean it yourself", cost: 1, mood: { kit: 1, theo: 1 }, hint: "An hour of your week.",
        note: "You cleaned the fridge. There was a yogurt from before the pandemic.",
        talk: { who: "kit", line: "{name} cleaned it. [pause] I didn't ask." } },
      { label: "Ask Kit to do it", cost: 0, mood: { kit: -1 }, hint: "Free for you.",
        note: "Kit cleaned the fridge.",
        talk: { who: "kit", line: "It's our week, apparently. [long pause]" } },
      { label: "Leave it. Not your fridge", cost: 0, mood: { theo: -1 }, hint: "Free.",
        note: "You closed the break-room door and walked away.",
        talk: { who: "theo", line: "There is a health code. [long pause]" },
        scene: { fmt: "note", text: "On launch day, Facilities officially condemned the break-room fridge. The notice is laminated." } },
    ],
  },
  {
    id: "cake", icon: "🎂", title: "Cake in the conference room",
    body: "Dusty organized birthday cake in Conference Room B for someone in Payroll. Nobody on your team has met them. The card has been going around all week. Kit is in the middle of a rebuild.",
    options: [
      { label: "Both of you go. Sing. Have cake", cost: 2, mood: { kit: 1, dusty: 1 }, hint: "Two hours, all in.",
        note: "You sang. Kit had two slices. Nobody found out the birthday person's name.",
        talk: { who: "dusty", line: "Web Services came. Both of them. [pause] They sang." } },
      { label: "Sign the card 'Web Services' and keep working", cost: 0, mood: { dusty: -1 }, hint: "Free.",
        note: "You signed the card 'Web Services'.",
        talk: { who: "dusty", line: "'Web Services.' [pause] On a birthday card." } },
      { label: "Skip it. There's a launch", cost: 0, mood: { kit: -1, dusty: -1 }, hint: "Free.",
        note: "You kept working. The cake was gone by 2:20.",
        talk: { who: "kit", line: "There was cake forty feet away. [long pause]" } },
    ],
  },
  {
    id: "signup", icon: "📝", title: "The sign-up sheet",
    body: "Theo's sign-up sheet for floor fire wardens has been on the break-room door for a month. It has no names on it. Theo asks if Web Services could go first.",
    options: [
      { label: "Sign up yourself", cost: 1, mood: { theo: 1 }, hint: "An hour of training.",
        note: "You're the fire warden for the third floor.",
        talk: { who: "theo", line: "{name} signed up. [pause] There's a vest." } },
      { label: "Sign Kit up", cost: 0, mood: { theo: 1, kit: -1 }, hint: "Free for you.",
        note: "Kit is the fire warden for the third floor.",
        talk: { who: "kit", line: "I'm the fire warden. [pause] There's a vest." } },
      { label: "Don't sign it", cost: 0, mood: { theo: -1 }, hint: "Free.",
        note: "The sheet is still blank.",
        talk: { who: "theo", line: "Still blank. [long pause]" },
        scene: { fmt: "note", text: "The launch-day fire drill had no warden on the third floor. Theo walked the hallway with a clipboard and counted everyone twice." } },
    ],
  },
  {
    id: "meeting", icon: "🗓️", title: "A meeting that could be an email",
    body: "Dusty invited 14 people, including you and Kit, to a 90-minute 'Launch Vision Kickoff.' The whole agenda is one word: 'Discuss.' Launch is soon.",
    options: [
      { label: "Both of you go", cost: 3, mood: { dusty: 1, kit: -1 }, hint: "Dusty will be pleased. Kit has to go.",
        note: "You both went. Everyone discussed.",
        talk: { who: "kit", line: "Ninety minutes. [pause] We discussed." } },
      { label: "You go. Kit keeps working", cost: 2, mood: { dusty: 1 }, hint: "Dusty will be pleased.",
        note: "You went and took notes.",
        talk: { who: "dusty", line: "{name} took notes. [pause] Now there are notes." } },
      { label: "Ask if it can be an email", cost: 0, mood: { dusty: -1, kit: 1 }, hint: "Free. Dusty may feel it.",
        note: "You asked if it could be an email.",
        talk: { who: "dusty", line: "It could be an email. [long pause]" } },
    ],
  },
  {
    id: "replyall", icon: "📧", title: "Reply-all",
    body: "Someone in Payroll replied-all to a 3,000-person list to ask what a 'CMS' is. There are now 140 replies, mostly 'please remove me from this list.' Your launch announcement goes to the same list tomorrow.",
    options: [
      { label: "Ask IT to lock the thread first", cost: 1, mood: { theo: 1 }, hint: "An hour of forms.",
        note: "IT locked the thread. Your announcement went out to a quiet inbox.",
        talk: { who: "theo", line: "There's a form for that. [pause] {name} found it." } },
      { label: "Reply-all: 'Please stop replying all'", cost: 0, mood: { theo: -1, brenda: -1, dusty: 1 }, damage: 4, hint: "Free. Takes ten seconds.",
        note: "Your reply was number 141.",
        talk: { who: "dusty", line: "Somebody finally said something. [pause] On the thread." },
        scene: { fmt: "email", from: "IT Help Desk", to: "All Staff", subject: "Re: Re: Re: what is a CMS", body: "This thread now has 960 messages. The new-website announcement sent the next morning was opened by 14 people. Please do not reply to this message. Several of you already have." } },
      { label: "Ignore it", cost: 0, damage: 4, hint: "Free.",
        note: "You muted the thread.",
        talk: { who: "kit", line: "Our launch email is under all of that. [long pause]" },
        scene: { fmt: "email", from: "Payroll", to: "Web Services", subject: "what is a CMS (sorry)", body: "Hi, sorry, I started the thread. I didn't see your launch announcement until today, under the thread. Is the new website live? What is it? Sorry. Not replying all." } },
    ],
  },
  {
    id: "calendar", icon: "📆", title: "The shared calendar",
    body: "The big conference room is booked every day of launch week: 'HOLD – COMMUNICATIONS.' Brenda booked it in August for launch-day press, just in case. Your team needs somewhere to run the launch from.",
    options: [
      { label: "Ask Brenda in person", cost: 1, mood: { brenda: 1 }, hint: "An hour, including the small talk.",
        note: "Brenda offered to share the room.",
        talk: { who: "brenda", line: "{name} came and asked. [pause] We can share it." } },
      { label: "Book over the hold", cost: 0, mood: { brenda: -1, kit: 1 }, hint: "Free. Brenda will find out.",
        note: "You booked over the hold. Kit has a room.",
        talk: { who: "brenda", line: "Somebody booked over the hold. [long pause]" } },
      { label: "Run the launch from your desks", cost: 0, mood: { kit: -1 }, hint: "Free.",
        note: "You'll launch from your desks.",
        talk: { who: "kit", line: "We're launching from the hallway. [pause] People keep asking me for directions." } },
    ],
  },
  {
    id: "vendor", icon: "📨", title: "4:55 PM on a Friday",
    body: "An email from the new system's vendor arrives at 4:55 PM on Friday: 'Heads up! A small change to how news stories load goes live Monday. Should be fine!'",
    options: [
      { label: "Stay and test it with Kit", cost: 3, mood: { kit: -1 }, hint: "Kit stays late too.",
        note: "You tested it. It wasn't fine. Now it is.",
        talk: { who: "kit", line: "It wasn't fine. It is now. [pause] It's seven." } },
      { label: "Deal with it Monday", cost: 0, damage: 6, hint: "Free.",
        note: "You logged off at 4:56.",
        talk: { who: "kit", line: "We logged off at 4:56. [long pause]" },
        scene: { fmt: "social", name: "Central State Alumni", handle: "@csu_alumni_unofficial", text: "every news story on the new central state homepage is titled 'undefined'. honestly the most accurate headline the university has ever run", likes: 4700 } },
    ],
  },
];

export const OFFICE_BY_ID = Object.fromEntries(OFFICE.map((x) => [x.id, x]));
