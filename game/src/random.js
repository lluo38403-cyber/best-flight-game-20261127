// A tiny seeded random generator, so the valley, the rings and the drop zones are
// the same every run for a given seed — and so a screenshot pose can be replayed.

export function createRandom(seed) {
  let state = seed >>> 0 || 1;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** A smooth 1-D value-noise function: deterministic, no tables to ship. */
export function noise1(x, seed) {
  const i = Math.floor(x);
  const f = x - i;
  const a = hash1(i, seed);
  const b = hash1(i + 1, seed);
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
}

function hash1(n, seed) {
  let h = (n * 374761393 + seed * 668265263) ^ (seed >>> 3);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Pick a value in [min, max) from a random function. */
export function range(random, min, max) {
  return min + random() * (max - min);
}
