// The people you work with. Their quirks come from their jobs and from ordinary
// office life, never from gender, race or ethnicity. Game text uses names, never
// gendered pronouns. "{name}" is replaced with the player's name.
//
// Talking heads: { who, line }. Keep them dry: short, understated, no punchline.
// "[pause]" and other bracketed directions render as small stage directions; a
// direction at the very end renders after the closing quote. Not every line needs
// one. Never add a clause that explains the joke.
//
// Requests: three people each send two. The second depends on the first answer:
//   "2a" follows a yes, "2d" follows a no.
// Each answer has:
//   mood     {person: change}. Anyone may be affected, not only the person asking.
//   hint     what the button says up front (the visible cost). Anything in mood
//            that the hint and "heads" don't mention is a hidden cost, revealed
//            right after by the mood note and the talking head.
//   damage   points off "Important pages"; legal: count of legal trouble
//   note     one plain line saying what happened
//   talk     the talking head shown right after
//   scene    what launch day shows if this answer turns out to be a mistake

// Everyone who has a mood. Kit is your teammate: Kit asks for nothing, and every
// extra job you agree to lands on Kit's desk.
export const PEOPLE = {
  dusty: {
    name: "Dusty Rademacher", short: "Dusty", title: "Athletic Director", face: "📣",
    about: "Runs Athletics. Replies all.",
    steps: {
      1: {
        title: "Reply-all: a clock on the homepage",
        body: "Dusty replied-all to the whole university, 4,212 people, asking Web Services for a countdown clock to the rivalry game on the homepage. Your name is in the subject line. Kit thinks it's about 3 hours.",
        heads: "The homepage belongs to Brenda's office.",
        cost: 3,
        yes: { mood: { dusty: 1, brenda: -1 }, hint: "Dusty will be thrilled. Brenda runs the homepage.",
          note: "The clock is on the homepage. Dusty replied-all to say thanks.",
          talk: { who: "brenda", line: "It's a nice clock. [pause] It's on the homepage." } },
        no: { mood: { dusty: -1 }, hint: "Free. Dusty will reply-all about it.",
          note: "You said no. Dusty replied-all: 'NOTED.'",
          talk: { who: "dusty", line: "I replied 'noted.' To everyone. [long pause]" } },
      },
      "2a": {
        title: "Now the whole homepage is the clock",
        body: "Dusty, replying all: 'THE CLOCK IS A HIT. WHAT IF THE WHOLE HOMEPAGE WAS THE CLOCK. JUST FOR GAME WEEK.' Kit says 4 hours, and asks you not to say yes.",
        heads: "Kit would build it. Brenda would see it.",
        cost: 4,
        yes: { mood: { dusty: 1, brenda: -1, kit: -1 }, damage: 6, hint: "Dusty will be thrilled again.",
          note: "The homepage is now a clock.",
          talk: { who: "kit", line: "The homepage is a clock now. [long pause]" },
          scene: { fmt: "social", name: "Future Student", handle: "@deciding_on_college", text: "went to the central state homepage to apply and it was just a giant clock counting down to a football game. i don't know what happens at zero. i'm scared to find out", likes: 3100 } },
        no: { mood: { dusty: -1, kit: 1 }, hint: "Free. Dusty will be disappointed.",
          note: "You said the homepage stays a homepage.",
          talk: { who: "kit", line: "{name} said no. [pause] Out loud." } },
      },
      "2d": {
        title: "Reply #212",
        body: "Your 'no' is now reply #212 on Dusty's thread. Most of the others say 'please remove me from this list.' Dusty offers a deal: a small clock on the Athletics page only, and Dusty stops replying. 1 hour.",
        cost: 1,
        yes: { mood: { dusty: 1 }, hint: "Cheap. The thread ends.",
          note: "A small clock went on the Athletics page. The thread went quiet.",
          talk: { who: "dusty", line: "A small clock. On my page. [pause] That's good. That's fine." } },
        no: { mood: { dusty: -1, theo: -1 }, damage: 3, hint: "Free. The thread keeps going.",
          note: "The thread is at 380 replies and climbing.",
          talk: { who: "theo", line: "The thread is at nine hundred. [pause] I've cc'd {name}'s boss." },
          scene: { fmt: "email", from: "IT Help Desk", to: "All Staff", subject: "Re: Re: Re: Re: Re: COUNTDOWN CLOCK", body: "Please stop replying to this thread. It has 1,140 messages. The launch announcement for the new website was sent the same morning and is now on page 23 of everyone's inbox. Eleven people opened it. Nine work in Web Services." } },
      },
    },
  },

  brenda: {
    name: "Brenda Okafor-Lindqvist", short: "Brenda", title: "Communications Director", face: "🎨",
    about: "Runs Communications. Knows the right blue.",
    steps: {
      1: {
        title: "The logo is facing the wrong way",
        body: "Brenda came to your desk with a printout. The new site uses the old logo, where the heron faces left. It has faced right since 2021. Swapping it takes about 2 hours.",
        cost: 2,
        yes: { mood: { brenda: 1 }, hint: "Brenda will be glad.",
          note: "The heron faces right. Brenda said thank you.",
          talk: { who: "brenda", line: "Same day. [pause] Thank you." } },
        no: { mood: { brenda: -1 }, hint: "Free. Brenda will remember.",
          note: "Brenda said 'Okay' and went back to the office.",
          talk: { who: "kit", line: "Brenda stood by the printer and looked at the logo for a while. [long pause]" } },
      },
      "2a": {
        title: "One more thing: the blue",
        body: "Brenda, in an email: the official blue is #1F3A60. The new site uses #1F3A61. It's one digit, and it's in 600 places. 3 hours, and Kit would do them.",
        heads: "Kit would do the work.",
        cost: 3,
        yes: { mood: { brenda: 1, kit: -1 }, hint: "Brenda will be pleased. Kit does the work.",
          note: "The blue is now the right blue.",
          talk: { who: "kit", line: "Six hundred places. [pause] It's a nice blue." } },
        no: { mood: { kit: 1 }, hint: "Free. Brenda will understand.",
          note: "You said the blue can wait. Brenda said 'Okay.'",
          talk: { who: "brenda", line: "Most people won't see it. [long pause]" } },
      },
      "2d": {
        title: "The wrong heron is everywhere now",
        body: "The left-facing heron is now on the launch press release, 300 street banners and the president's welcome slides, all copied from the new site. Brenda asks you to at least fix the website before launch. 3 hours.",
        cost: 3,
        yes: { mood: { brenda: 1 }, hint: "Brenda will be relieved.",
          note: "The website heron faces right. The banners still face left.",
          talk: { who: "brenda", line: "The website's right. [pause] The banners are printed." } },
        no: { mood: { brenda: -1 }, hint: "Free. Brenda will remember.",
          note: "Brenda called the printer.",
          talk: { who: "brenda", line: "Three hundred banners. [long pause]" },
          scene: { fmt: "news", outlet: "The Heron", headline: "University Unveils 300 Banners of Its Old Logo", body: "Launch-day banners across campus show a heron facing left, which the university's own guidelines say it hasn't done since 2021. A Communications spokesperson confirmed the heron is 'facing the wrong way'." } },
      },
    },
  },

  theo: {
    name: "Theo Vance", short: "Theo", title: "Compliance Officer", face: "📋",
    about: "Makes sure the university follows the rules. Cc's your boss.",
    steps: {
      1: {
        title: "Review dates on policy pages",
        body: "Theo emailed you, and cc'd your boss 'for visibility'. Every policy page needs a 'last reviewed' date before launch. About 2 hours now, and a lot more later. Your boss is on leave. The out-of-office replied to both of you.",
        cost: 2,
        yes: { mood: { theo: 1 }, hint: "Theo will make a note. A good one.",
          note: "The review dates are going in. Theo replied 'Perfect.'",
          talk: { who: "theo", line: "Same day. [pause] I've taken {name}'s boss off the cc." } },
        no: { mood: { theo: -1 }, hint: "Free. Theo will make a note.",
          note: "Theo replied 'Okay.'",
          talk: { who: "theo", line: "Okay. [pause] I've written down the date." } },
      },
      "2a": {
        title: "A weekly meeting about the dates",
        body: "Thanks to the review dates, Theo has set up a weekly 'Review Date Alignment Sync' until launch, for you and Kit: an hour each Thursday to go over the dates you already added. The invite needs a yes.",
        heads: "It's 2 hours of meetings for you and Kit.",
        cost: 2,
        yes: { mood: { theo: 1, kit: -1 }, hint: "Theo will be pleased. Kit has to go too.",
          note: "You accepted the invite. It's on the shared calendar in green.",
          talk: { who: "kit", line: "We read the dates out loud. [pause] All of them." } },
        no: { mood: { kit: 1 }, hint: "Free. Ask if it can be an email.",
          note: "You asked if the meeting could be an email. Theo sent the email.",
          talk: { who: "theo", line: "It could have been an email. [long pause]" } },
      },
      "2d": {
        title: "The reviewer is coming",
        body: "An outside reviewer visits during launch week to check every policy page for a review date. It's 4 hours now. Or Theo explains it to the reviewer, which Theo can do, and would prefer not to.",
        cost: 4,
        yes: { mood: { theo: 1 }, hint: "Theo will be relieved. Quietly.",
          note: "The review dates are in, two days early.",
          talk: { who: "theo", line: "Two days to spare. [pause]" } },
        no: { mood: { theo: -1 }, legal: 1, legalNote: "policy pages without review dates", hint: "Free. It may become a legal problem.",
          note: "Theo said 'I'll handle the reviewer.'",
          talk: { who: "theo", line: "I'll talk to the reviewer. [pause] I've practiced." },
          scene: { fmt: "email", from: "External Review Panel", to: "Theo Vance", cc: ["Office of the President"], subject: "Finding: policy pages without review dates", body: "We found 41 policy pages with no review date. Theo Vance had already told us there would be exactly 41. We have noted the accuracy, and also the finding." } },
      },
    },
  },

  kit: {
    name: "Kit Albright", short: "Kit", title: "Web Developer, your teammate", face: "🎧",
    about: "Builds the pages. Every hour you promise someone is an hour of Kit's.",
  },
};

export const PEOPLE_IDS = Object.keys(PEOPLE);
export const REQUESTERS = PEOPLE_IDS.filter((id) => PEOPLE[id].steps);

// The cast screen, shown before week 1. "you" is the player.
// Each person: a job in plain words and one line in their own voice.
export const CAST = [
  {
    id: "you", face: "🙋", title: "Web Producer",
    job: "You decide what happens to every page of the old website, and answer when people ask for things.",
    line: "Four weeks is plenty. [pause] I said that in March.",
  },
  {
    id: "kit",
    job: "Your teammate. Builds the pages. When you say yes to someone, Kit usually does the work.",
    line: "The headphones aren't playing anything. [pause]",
  },
  {
    id: "dusty",
    job: "Runs the sports teams. Needs the website for tickets and the rivalry game.",
    line: "I reply all. Then everybody knows.",
  },
  {
    id: "brenda",
    job: "Looks after the university's logo, colors and wording, so everything looks like it came from one place.",
    line: "There's one right blue. [pause] I know which one.",
  },
  {
    id: "theo",
    job: "Makes sure the university follows the law. Some pages have to exist, and Theo checks that they do.",
    line: "I cc your boss on everything. For visibility. [pause]",
  },
];

// What each person says to the camera after launch, by how they feel about you.
// low: -2 or -1, mid: 0, high: 1 or 2.
export const CLOSING = {
  kit: {
    low: "I know where the fire stairs are now. [long pause]",
    mid: "I went home on time once. [pause] A Tuesday.",
    high: "{name} said no for me a few times. [pause] I noticed.",
  },
  dusty: {
    low: "I replied all about it. [pause] It's a long thread.",
    mid: "The website's fine. We won the game.",
    high: "{name} gets it. [pause] Front row, next game.",
  },
  brenda: {
    low: "It's not what we planned. [long pause]",
    mid: "It looks like us. Mostly. [pause]",
    high: "{name} listened. [pause] It's the right blue.",
  },
  theo: {
    low: "I've filed a report. [pause] It's long.",
    mid: "Nothing illegal happened. [pause]",
    high: "{name} did the boring things on time. [long pause]",
  },
};
