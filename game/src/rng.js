// A tiny seeded random source, so the dust motes and the fireflies of the scene are the
// same on every run and every screenshot. Mulberry32: small, fast, deterministic.

export function makeSeededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed spread of dust motes for the attic air: x, y, radius, drift phase.
export function dustMotes(count, seed) {
  const rand = makeSeededRandom(seed);
  const motes = [];
  for (let i = 0; i < count; i += 1) {
    motes.push({
      x: 60 + rand() * 1160,
      y: 60 + rand() * 560,
      r: 0.8 + rand() * 2.2,
      phase: rand() * Math.PI * 2,
      speed: 0.2 + rand() * 0.5,
    });
  }
  return motes;
}
