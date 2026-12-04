// Seeded PRNG (mulberry32). State lives in s.rng so saves resume exactly.
export function random(s) {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function randInt(s, min, max) {
  return min + Math.floor(random(s) * (max - min + 1));
}
export function pick(s, arr) {
  return arr[Math.floor(random(s) * arr.length)];
}
export function shuffle(s, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function weightedPick(s, items, weightOf) {
  const total = items.reduce((n, it) => n + weightOf(it), 0);
  let r = random(s) * total;
  for (const it of items) { r -= weightOf(it); if (r <= 0) return it; }
  return items[items.length - 1];
}
export function newSeed() {
  return (Math.random() * 2 ** 31) >>> 0;
}
