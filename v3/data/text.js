// Interface words. Plain language only: the jokes live in what happens, not here.

export const ACTIONS = {
  rebuild: { icon: "🔨", label: "Rebuild it properly", desc: "The best result. Takes the most time." },
  copy:    { icon: "📋", label: "Quick copy-paste", desc: "Fast. Fine on small pages, rough on big ones." },
  delete:  { icon: "🗑️", label: "Delete it", desc: "Visitors get sent to the closest page instead." },
  later:   { icon: "⏳", label: "Leave it for later", desc: "Free now. It won't be on the new site at launch." },
  yes:     { icon: "👍", label: "Say yes" },
  no:      { icon: "👎", label: "Say no" },
};

export const PAST = {
  rebuild: "rebuilt", copy: "quick-copied", delete: "deleted", later: "left for later",
};

export const MOOD = {
  "-2": { face: "😠", word: "Furious" },
  "-1": { face: "🙁", word: "Annoyed" },
  "0":  { face: "😐", word: "Neutral" },
  "1":  { face: "🙂", word: "Pleased" },
  "2":  { face: "😀", word: "Delighted" },
};

// Coach tips for a first run. Each shows once, above the card it explains.
export const TIPS = {
  page: "This is a page from the old website. Read what it is and how many people use it. Pages lots of people use deserve a proper rebuild. Junk nobody reads should be deleted.",
  disagree: "The visit numbers and the owner don't agree, so one of them is wrong. Check it costs 1 hour and tells you which.",
  required: "The law requires this page. Deleting it or leaving it for later causes legal trouble at launch.",
  person: "People remember. Saying yes costs hours now. Saying no is free now, but they'll be back, and it shows up in your grade.",
  surprise: "Surprises weren't in the plan. The careful option usually costs hours. The free option usually costs something else.",
};

export const HELP = `
<h3>Your job</h3>
<p>Central State University is moving its whole website to a new system. Launch is in 4 weeks. You decide what happens to each page, and you can't do everything.</p>
<h3>Each card is one of three things</h3>
<ul>
  <li><b>A page</b> from the old site. Choose what happens to it.</li>
  <li><b>A request</b> from one of three people. Say yes or no.</li>
  <li><b>A surprise.</b> Pick an option.</li>
</ul>
<h3>Your four choices for a page</h3>
<ul>
  <li>🔨 <b>Rebuild it properly:</b> the best result, and the slowest. Big pages take longer.</li>
  <li>📋 <b>Quick copy-paste:</b> fast. Fine on a small page, rough on a big one.</li>
  <li>🗑️ <b>Delete it:</b> right for junk. Wrong for a page people need.</li>
  <li>⏳ <b>Leave it for later:</b> free, but the page is missing at launch.</li>
</ul>
<h3>Hours</h3>
<p>Your team has 12 hours a week. Leftover hours carry over to the next week. Every button shows what it costs.</p>
<h3>Don't trust everything</h3>
<p>The old site's visit counter is sometimes broken, and page owners are sometimes wrong about their own pages. When the numbers and the owner disagree, <b>🔍 Check it</b> (1 hour) shows the truth.</p>
<h3>Your grade</h3>
<p>Three things count: <b>important pages done well</b> (55%), <b>people on your side</b> (25%) and <b>junk cleared</b> (20%). Pages the law requires count extra, and losing one is a legal problem. A is 90+, B is 80+, C is 70+, D is 60+.</p>
`;
