// A tiny seeded random source, so the rain, the gulls and the star twinkle are the
// same for a given seed, and a screenshot can be staged deterministically.
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return {
    next() {
      // mulberry32: small, fast, and good enough for weather and birds.
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(min, max) {
      return min + this.next() * (max - min);
    },
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
  };
}
