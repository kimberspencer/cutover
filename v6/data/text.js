// Interface words. Plain language only: the jokes live in what happens, not here.

export const ACTIONS = {
  rebuild: { icon: "🔨", label: "Rebuild it properly", desc: "Best result. Slowest." },
  copy:    { icon: "📋", label: "Quick copy-paste", desc: "Fast. Rough on big pages." },
  delete:  { icon: "🗑️", label: "Delete it", desc: "Right for junk." },
  later:   { icon: "⏳", label: "Leave it for later", desc: "Free. Missing at launch." },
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

export const HELP = `
<p>Four weeks until the new website launches. Every card is one decision.</p>
<ul>
  <li>🔨 <b>Rebuild</b> pages people use.</li>
  <li>🗑️ <b>Delete</b> junk nobody reads.</li>
  <li>⚖️ Pages the <b>law requires</b> must make it.</li>
  <li>🙋 Saying <b>yes</b> costs hours, and sometimes costs you with someone else.</li>
  <li>🔋 Each choice uses hours. Press a button to see how many.</li>
</ul>
<p>The three bars at the top are your grade: <b>pages</b> (55%), <b>coworkers</b> (25%) and <b>junk</b> (20%). The letter is the grade you're on track for.</p>
`;
