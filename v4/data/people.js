// The people you work with. Their quirks come from their jobs and from ordinary
// office life, never from gender, race or ethnicity. Game text uses names, never
// gendered pronouns. "{name}" is replaced with the player's name.
//
// Talking heads: { who, line }. "[pause]" and other bracketed directions render as
// small stage directions. Keep each line short: one beat, one pause, one turn.
//
// Requests: three people each send two. The second depends on the first answer:
//   "2a" follows a yes, "2d" follows a no.
// Each answer has:
//   mood     {person: change}. Anyone may be affected, not only the person asking.
//   hint     what the button says up front (the visible cost). Anything in mood
//            that the hint and "heads" don't mention is a hidden cost, revealed by
//            the talking head right after.
//   damage   points off "Important pages"; legal: count of legal trouble
//   note     one line saying what happened
//   talk     the talking head shown right after
//   scene    what launch day shows if this answer turns out to be a mistake

// Everyone who has a mood. Kit is your teammate: Kit asks for nothing, and every
// extra job you agree to lands on Kit's desk.
export const PEOPLE = {
  dusty: {
    name: "Dusty Rademacher", short: "Dusty", title: "Athletic Director", face: "📣",
    about: "Runs Athletics. Replies all. To everything.",
    steps: {
      1: {
        title: "Reply-all: a clock on the homepage",
        body: "Dusty replied-all to the whole university, 4,212 people, asking Web Services for a countdown clock to the rivalry game on the homepage. Your name is in the subject line. Kit thinks it's about 3 hours.",
        heads: "The homepage belongs to Brenda's office.",
        cost: 3,
        yes: { mood: { dusty: 1, brenda: -1 }, hint: "Dusty will be thrilled. Brenda runs the homepage.",
          note: "The clock is on the homepage. Dusty replied-all to say thanks.",
          talk: { who: "brenda", line: "Nobody asked me. Which is fine. [pause] The clock is in Arial. I just want that on the record." } },
        no: { mood: { dusty: -1 }, hint: "Free. Dusty will reply-all about it.",
          note: "You said no. Dusty replied-all: 'NOTED.'",
          talk: { who: "dusty", line: "I wrote 'noted.' Just 'noted.' [pause] To everyone. I'm told that was a lot of people." } },
      },
      "2a": {
        title: "Now the whole homepage is the clock",
        body: "Dusty, replying all: 'THE CLOCK IS A HIT. WHAT IF THE WHOLE HOMEPAGE WAS THE CLOCK. JUST FOR GAME WEEK.' Kit says 4 hours, and asks you not to say yes.",
        heads: "Kit would build it. Brenda would see it.",
        cost: 4,
        yes: { mood: { dusty: 1, brenda: -1, kit: -1 }, damage: 6, hint: "Dusty will be thrilled again.",
          note: "The homepage is now a clock.",
          talk: { who: "kit", line: "I built a homepage that is a clock. [long pause] My family asks what I do. I'm not going to mention this.",
            },
          scene: { fmt: "social", name: "Future Student", handle: "@deciding_on_college", text: "went to the central state homepage to apply and it was just a giant clock counting down to a football game. i don't know what happens at zero. i'm scared to find out", likes: 3100 } },
        no: { mood: { dusty: -1, kit: 1 }, hint: "Free. Dusty will be disappointed.",
          note: "You said the homepage stays a homepage.",
          talk: { who: "kit", line: "{name} said no. Out loud. In a meeting. [pause] I've never been so happy in this building." } },
      },
      "2d": {
        title: "Reply #212",
        body: "Your 'no' is now reply #212 on Dusty's thread. Most of the others say 'please remove me from this list.' Dusty offers a deal: a small clock on the Athletics page only, and Dusty stops replying. 1 hour.",
        cost: 1,
        yes: { mood: { dusty: 1 }, hint: "Cheap. The thread ends.",
          note: "A small clock went on the Athletics page. The thread went quiet.",
          talk: { who: "dusty", line: "A little clock. On my own page. [pause] Honestly? Best thing that's happened to me all semester. Don't tell my family." } },
        no: { mood: { dusty: -1, theo: -1 }, damage: 3, hint: "Free. The thread keeps going.",
          note: "The thread is at 380 replies and climbing.",
          talk: { who: "theo", line: "The thread passed 900 replies, so I cc'd {name}'s boss. [pause] The boss is on leave. The out-of-office replied to all 900." },
          scene: { fmt: "email", from: "IT Help Desk", to: "All Staff", subject: "Re: Re: Re: Re: Re: COUNTDOWN CLOCK", body: "Please stop replying to this thread. It has 1,140 messages. The launch announcement for the new website was sent the same morning and is now on page 23 of everyone's inbox. Eleven people opened it. Nine work in Web Services." } },
      },
    },
  },

  brenda: {
    name: "Brenda Okafor-Lindqvist", short: "Brenda", title: "Communications Director", face: "🎨",
    about: "Runs Communications. Owns the label maker.",
    steps: {
      1: {
        title: "The logo is facing the wrong way",
        body: "Brenda walked to your desk, which Brenda never does, holding a printout. The new site uses the old logo, where the heron faces left. It has faced right since 2021. Swapping it takes about 2 hours.",
        cost: 2,
        yes: { mood: { brenda: 1 }, hint: "Brenda will notice. Brenda notices everything.",
          note: "The heron faces right. Brenda said 'Thank you.' Then, separately, 'Correct.'",
          talk: { who: "brenda", line: "Same day. [pause] I've put a thank-you note in {name}'s file. I keep a file on everyone. It's mostly thank-you notes." } },
        no: { mood: { brenda: -1 }, hint: "Free. Brenda will remember.",
          note: "Brenda said 'Understood' and saved your email in a folder.",
          talk: { who: "kit", line: "Brenda left a sticky note on my monitor. It's a drawing of a heron facing right. [pause] There are no words. There don't need to be." } },
      },
      "2a": {
        title: "One more thing: the blue",
        body: "Brenda, in writing: the official blue is #1F3A60. The new site uses #1F3A61. 'It is one digit. It is a different blue.' It's in 600 places. 3 hours, and Kit would do them.",
        heads: "Kit would do the work.",
        cost: 3,
        yes: { mood: { brenda: 1, kit: -1 }, hint: "Brenda will be pleased. Kit does the work.",
          note: "The blue is now the blue.",
          talk: { who: "kit", line: "I changed one character six hundred times. [pause] Nobody can see the difference. I can see it now. I'll always see it." } },
        no: { mood: { kit: 1 }, hint: "Free. Brenda will put it in writing.",
          note: "You said the blue can wait. Brenda said 'Noted' and printed both blues.",
          talk: { who: "brenda", line: "I'm fine. [pause] I've hung both blues in the lobby so people can decide for themselves. Nobody can tell. Everyone stops to try." } },
      },
      "2d": {
        title: "The wrong heron is everywhere now",
        body: "The left-facing heron is now on the launch press release, 300 street banners and the president's welcome slides, all copied from the new site. Brenda asks you to at least fix the website before launch. 3 hours.",
        cost: 3,
        yes: { mood: { brenda: 1 }, hint: "Brenda will notice.",
          note: "The website heron faces right. The banners still face left. Brenda considers this a start.",
          talk: { who: "brenda", line: "The website is right. The banners are wrong. [pause] I've started walking to work a different way." } },
        no: { mood: { brenda: -1 }, hint: "Free. Brenda will remember.",
          note: "Brenda didn't reply. That was the reply.",
          talk: { who: "brenda", line: "I'm not upset. [long pause] I've brought a printout of how not upset I am." },
          scene: { fmt: "news", outlet: "The Heron", headline: "University Unveils 300 Banners of Its Old Logo", body: "Launch-day banners across campus show a heron facing left, which the university's own guidelines say it hasn't done since 2021. A Communications spokesperson confirmed the heron is 'facing the wrong way' and declined to say anything else." } },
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
          talk: { who: "theo", line: "{name} said yes the same day. [pause] I've taken their boss off the cc. That's how I say thank you." } },
        no: { mood: { theo: -1 }, hint: "Free. Theo will make a note.",
          note: "Theo replied 'Okay.' Theo is never wrong about this sort of thing.",
          talk: { who: "theo", line: "That's okay. [pause] I've written down that it's okay, and the date I said it." } },
      },
      "2a": {
        title: "A weekly meeting about the dates",
        body: "Thanks to the review dates, Theo has set up a weekly 'Review Date Alignment Sync' until launch, for you and Kit: an hour each Thursday to go over the dates you already added. The invite needs a yes.",
        heads: "It's 2 hours of meetings for you and Kit.",
        cost: 2,
        yes: { mood: { theo: 1, kit: -1 }, hint: "Theo will be pleased. Kit has to go too.",
          note: "You accepted the invite. It's on the shared calendar in green.",
          talk: { who: "kit", line: "We read the dates out loud. All of them. [pause] Theo brought a laser pointer. For dates." } },
        no: { mood: { kit: 1 }, hint: "Free. Ask if it can be an email.",
          note: "You asked if the meeting could be an email. It could.",
          talk: { who: "theo", line: "{name} asked if it could be an email. [long pause] It could have been an email. I've sent the email. It's very thorough." } },
      },
      "2d": {
        title: "The reviewer is coming",
        body: "An outside reviewer visits during launch week to check every policy page for a review date. It's 4 hours now. Or Theo explains it to the reviewer, which Theo can do, and would prefer not to.",
        cost: 4,
        yes: { mood: { theo: 1 }, hint: "Theo will be relieved. Quietly.",
          note: "The review dates are in. Theo called it 'cutting it fine' and meant it kindly.",
          talk: { who: "theo", line: "We made it with two days to spare. [pause] I don't celebrate. But I used the good vending machine." } },
        no: { mood: { theo: -1 }, legal: 1, legalNote: "policy pages without review dates", hint: "Free. It may become a legal problem.",
          note: "Theo said 'I'll handle the reviewer.' Calmly.",
          talk: { who: "theo", line: "I'll explain it to the reviewer. [pause] I've practiced in the car." },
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

// "Meet your coworkers", shown before week 1. "you" is the player.
export const CAST = [
  {
    id: "you", face: "🙋", title: "Web Producer (you)",
    job: "You decide what happens to every page of the old website, and you say yes or no when people ask for things.",
    trait: "Somehow in charge of the shared calendar. Nobody remembers agreeing to that, including you.",
    line: "Four weeks is plenty of time. [pause] That's what I said in the job interview. In March.",
  },
  {
    id: "kit",
    job: "Your teammate. Does the actual building. When you say yes to someone, Kit usually does the work.",
    trait: "Wears big headphones with nothing playing, so people stop dropping by.",
    line: "I'm not unfriendly. I'm at work. [pause] Those look the same from the outside.",
  },
  {
    id: "dusty",
    job: "Runs the sports teams. Needs the website for tickets, schedules and anything about the rivalry game.",
    trait: "Replies all. To everything. Caps lock has been on since the last rivalry game.",
    line: "People say I'm loud. In person I'm actually very quiet. [pause] It's just the emails.",
  },
  {
    id: "brenda",
    job: "Decides how the university looks and sounds: the logo, the colors, the wording on everything.",
    trait: "Owns the office label maker. Has labeled the label maker.",
    line: "I'm not upset. I'd just like it in writing. [pause] I've brought the writing.",
  },
  {
    id: "theo",
    job: "Makes sure the university follows the rules and the law. Checks that the pages the law requires actually exist.",
    trait: "Cc's your boss on every email, 'for visibility.' Your boss is on leave until launch day.",
    line: "I'm sure it'll be fine. [pause] I've made a note that I said that.",
  },
];

// What each person says to the camera after launch, by how they feel about you.
// low: -2 or -1, mid: 0, high: 1 or 2.
export const CLOSING = {
  kit: {
    low: "I'd like to say I learned a lot. [long pause] I learned where the fire stairs go. I sit in there now.",
    mid: "We launched. I went home at a normal time once. [pause] Once. I wrote down the date.",
    high: "{name} said no for me when I couldn't. [pause] I'd do another launch with {name}. Not soon. But I would.",
  },
  dusty: {
    low: "I've replied-all to say how I feel about the launch. [pause] It's in the thread. The thread is very long.",
    mid: "The website's fine. We won the game. [pause] Those are separate things, I'm told.",
    high: "{name} gets it. Not football. Me. [pause] I've reserved them a seat at the next game. Front row. It's very loud.",
  },
  brenda: {
    low: "I've documented everything. [pause] It's in a binder. The binder has a label.",
    mid: "It's not how I'd have done it. [pause] It's a website. It's on the internet. I'll allow it.",
    high: "{name} listened. [long pause] I made a label for {name}'s desk. It just says '{name}.' It's the nicest thing I own.",
  },
  theo: {
    low: "I've filed a report. [pause] It's not angry. Reports aren't angry. They're just long.",
    mid: "Nothing illegal happened. [pause] That's not praise. It's just true.",
    high: "{name} did the boring things on time. [pause] Do you know how rare that is? I do. I keep count.",
  },
};
