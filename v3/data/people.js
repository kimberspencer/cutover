// The three people who will remember everything you do.
// Their quirks come from their jobs. Game text uses names, never gendered pronouns.
//
// Each person sends two requests. The second depends on how you answered the first:
//   "2a" follows a yes, "2d" follows a no.
// yes/no: mood change, optional legal trouble or site damage, and a launch-day scene.

export const PEOPLE = {
  dusty: {
    name: "Dusty Rademacher", short: "Dusty", title: "Athletic Director", face: "📣",
    about: "Runs Athletics. Writes every email in capital letters. Means well, loudly.",
    steps: {
      1: {
        title: "Countdown clock on the homepage",
        body: "THE RIVALRY GAME IS IN FOUR WEEKS. I NEED A COUNTDOWN CLOCK ON THE HOMEPAGE. DAYS, HOURS, MINUTES. IT WILL TAKE YOU 3 HOURS. I ASKED SOMEONE.",
        cost: 3,
        yes: { mood: 1, note: "Dusty sent a thank-you email. In capitals, but warmly." },
        no: { mood: -1, note: "Dusty replied 'NOTED.' Just that." },
      },
      "2a": {
        title: "Now the whole homepage is the clock",
        body: "THE CLOCK IS WORKING GREAT. PEOPLE LOVE IT. NEW IDEA: WHAT IF THE WHOLE HOMEPAGE WAS THE CLOCK. JUST FOR GAME WEEK. 3 HOURS.",
        cost: 3,
        yes: { mood: 1, damage: 6, note: "The homepage is now a clock.",
          scene: { fmt: "social", name: "Future Student", handle: "@deciding_on_college", text: "went to the central state homepage to apply and it was just a giant clock counting down to a football game. i don't know what happens at zero. i'm scared to find out", likes: 3100 } },
        no: { mood: -1, note: "Dusty said 'FINE' and then, a minute later, 'FINE.'",
          scene: { fmt: "email", from: "Dusty Rademacher", to: "Web Services", subject: "THE CLOCK", body: "THE CLOCK HIT ZERO AT KICKOFF. WE WON. I AM NOT MAD ABOUT THE HOMEPAGE ANYMORE. I AM STILL A LITTLE MAD ABOUT THE HOMEPAGE." } },
      },
      "2d": {
        title: "I bought a clock",
        body: "SINCE YOU SAID NO, I BOUGHT A COUNTDOWN CLOCK FROM A VENDOR. IT NEEDS TO BE CONNECTED TO THE WEBSITE. THE STADIUM SCOREBOARD READS FROM IT NOW. THE VENDOR SAYS 4 HOURS.",
        cost: 4,
        yes: { mood: 1, note: "The vendor clock is connected. Dusty sent a photo of the scoreboard with a thumbs-up drawn on it." },
        no: { mood: -1, note: "Dusty said the stadium would 'figure it out'.",
          scene: { fmt: "news", outlet: "Central State Courier", headline: "Scoreboard Reads 'Page Not Found' for Entire Rivalry Game", body: "The scoreboard was supposed to show a countdown fed from the university website. Instead it showed an error for four quarters. Central State won 21–17. Nobody in the stadium knew until they got home." } },
      },
    },
  },

  brenda: {
    name: "Brenda Okafor-Lindqvist", short: "Brenda", title: "Communications Director", face: "🎨",
    about: "Runs Communications. Knows the exact shade of the official blue. Is right about it.",
    steps: {
      1: {
        title: "The heron is facing the wrong way",
        body: "The new website template uses the old logo, where the heron faces left. The heron has faced right since 2021. Swapping the file takes about 2 hours. I have attached the correct heron.",
        cost: 2,
        yes: { mood: 1, note: "Brenda replied with one word: 'Thank you.' Then, separately: 'Correct.'" },
        no: { mood: -1, note: "Brenda replied 'Understood' and saved the email in a folder." },
      },
      "2a": {
        title: "One more thing: the blue",
        body: "Thank you again for the heron. One more thing. The official blue is #1F3A60. The new website uses #1F3A61. It is one digit. It is a different blue. 2 hours.",
        cost: 2,
        yes: { mood: 1, note: "The blue is now the blue." },
        no: { mood: -1, note: "Brenda said 'Noted' and printed both blues.",
          scene: { fmt: "note", text: "Brenda printed both blues side by side and hung them in the lobby of the admin building. It is now the most-visited exhibit on campus. Nobody can see the difference. Everyone stops to try." } },
      },
      "2d": {
        title: "The wrong heron is everywhere now",
        body: "The left-facing heron is now on the launch press release, 300 street banners and the president's welcome slides. Those were all copied from the new website. Can we at least fix the website before launch? 3 hours.",
        cost: 3,
        yes: { mood: 1, note: "The website heron faces right. The banners still face left. Brenda considers this a start." },
        no: { mood: -1, note: "Brenda didn't reply. That was the reply.",
          scene: { fmt: "news", outlet: "The Heron", headline: "University Unveils 300 Banners of Its Old Logo", body: "Launch-day banners across campus show a heron facing left, which the university's own guidelines say it hasn't done since 2021. A Communications spokesperson confirmed the heron is 'facing the wrong way' and declined to say anything else." } },
      },
    },
  },

  theo: {
    name: "Theo Vance", short: "Theo", title: "Compliance Officer", face: "📋",
    about: "Makes sure the university follows the rules. Calm. Patient. Always right.",
    steps: {
      1: {
        title: "Review dates on policy pages",
        body: "Before launch, every policy page needs a 'last reviewed' date. It's about 2 hours if you do it now. It is considerably more if you do it later. No pressure. There is some pressure.",
        cost: 2,
        yes: { mood: 1, note: "Theo replied 'Perfect' and added a calendar reminder to say 'perfect' again next year." },
        no: { mood: -1, note: "Theo replied 'Okay.' Theo has never once been wrong about this sort of thing." },
      },
      "2a": {
        title: "A real person to contact",
        body: "Thank you for the review dates. One more: the accessibility contact on the new site is a web form that emails nobody. It should be a named person. 2 hours. I've volunteered myself.",
        cost: 2,
        yes: { mood: 1, note: "Theo is now the accessibility contact. Theo seems genuinely pleased about this." },
        no: { mood: -1, note: "Theo said 'I'll check the form's inbox myself.' The form has no inbox.",
          scene: { fmt: "note", text: "Over launch week, 23 people used the accessibility contact form. It emailed an address that was shut off in 2020. Theo found all 23 messages in a server log, answered each one personally and added it to a report." } },
      },
      "2d": {
        title: "The reviewer is coming",
        body: "An outside reviewer is visiting during launch week. They will check every policy page for review dates. It's 4 hours now. Or I explain to the reviewer, which I can do, but I would prefer not to.",
        cost: 4,
        yes: { mood: 1, note: "The review dates are in. Theo called it 'cutting it fine' and meant it kindly." },
        no: { mood: -1, legal: 1, legalNote: "policy pages without review dates", note: "Theo said 'I'll handle the reviewer.' Calmly.",
          scene: { fmt: "email", from: "External Review Panel", to: "Theo Vance", cc: ["Office of the President"], subject: "Finding: policy pages without review dates", body: "We found 41 policy pages with no review date. Theo Vance had already told us there would be exactly 41. We have noted the accuracy, and also the finding." } },
      },
    },
  },
};

export const PEOPLE_IDS = Object.keys(PEOPLE);
