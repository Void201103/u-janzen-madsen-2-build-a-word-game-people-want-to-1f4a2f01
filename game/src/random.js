// random.js — a tiny seeded PRNG (mulberry32) so staged screenshots and the
// autopilot replay the exact same game every time. The live game seeds it from
// the clock; the shot scenes seed it with 1.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [0, n). */
export function intBelow(rng, n) {
  return Math.floor(rng() * n);
}

/** A random element of `arr`. */
export function pick(rng, arr) {
  return arr[intBelow(rng, arr.length)];
}

/** Fisher-Yates shuffle, in place, driven by `rng`. Returns the array. */
export function shuffle(rng, arr) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = intBelow(rng, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
