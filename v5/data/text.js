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

// The one line of guidance, shown only on the very first card of a run.
export const FIRST_CARD = "This is a page from the old website. Decide what happens to it. Each ☕ is one hour of your team's week.";

export const HELP = `
<h3>Your job</h3>
<p>You're the web producer at Central State University. The whole website is moving to a new system, and launch is in 4 weeks. You decide what happens to each page, and you can't do everything. A documentary crew is following your team the whole time.</p>
<h3>Each card is one of three things</h3>
<ul>
  <li><b>A page</b> from the old site. Choose what happens to it.</li>
  <li><b>A request</b> from a coworker: Dusty, Brenda or Theo. Say yes or no.</li>
  <li><b>Office life:</b> the fridge, a meeting, a reply-all. Pick an option.</li>
</ul>
<h3>Your four choices for a page</h3>
<ul>
  <li>🔨 <b>Rebuild it properly:</b> the best result, and the slowest. Big pages take longer.</li>
  <li>📋 <b>Quick copy-paste:</b> fast. Fine on a small page, rough on a big one.</li>
  <li>🗑️ <b>Delete it:</b> right for junk. Wrong for a page people need.</li>
  <li>⏳ <b>Leave it for later:</b> free, but the page is missing at launch.</li>
</ul>
<h3>Hours</h3>
<p>Your team has 12 hours a week, shown as 12 cups of coffee. Each choice drinks some. Leftover cups carry over to the next week, as a second row. Every button shows its cost in cups.</p>
<h3>Yes isn't free</h3>
<p>A yes costs hours, and it can cost more. Helping one person can annoy another. A yes can lead to a bigger ask. Extra work usually lands on Kit, your teammate, and Kit's mood counts as much as anyone's. Some costs are on the button. Some you find out right after, when someone's face changes.</p>
<h3>Don't trust everything</h3>
<p>The numbers on a card are sometimes wrong, and so are page owners. When they don't agree, <b>🔍 Find out who's right</b> costs one cup and tells you.</p>
<h3>Your grade</h3>
<p>Three things count: <b>important pages done well</b> (55%), <b>coworkers on your side</b> (25%, including Kit) and <b>junk cleared</b> (20%). Pages the law requires count extra, and losing one is a legal problem. A is 90+, B is 80+, C is 70+, D is 60+.</p>
`;
