/** Deterministic PRNG (mulberry32) so seeded mock data is stable across reloads. */
export function createRng(seed: number) {
  let state = seed;
  return function random(): number {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rng: () => number, items: readonly T[]): T {
  const item = items[Math.floor(rng() * items.length)];
  if (item === undefined) throw new Error("pick() called with empty array");
  return item;
}

export function intBetween(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function floatBetween(rng: () => number, min: number, max: number, precision = 2): number {
  const value = rng() * (max - min) + min;
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

/**
 * Deterministic UUID-v4-shaped string from the seeded rng. Using
 * `crypto.randomUUID()` for seed data would make every full page reload mint
 * new auction UUIDs, breaking bookmarked/shared bet-page links — this keeps
 * them stable for the lifetime of the seed.
 */
export function seededUuid(rng: () => number): string {
  const hex = () => Math.floor(rng() * 16).toString(16);
  const bytes = (n: number) => Array.from({ length: n }, hex).join("");
  return `${bytes(8)}-${bytes(4)}-4${bytes(3)}-a${bytes(3)}-${bytes(12)}`;
}

export function weighted<T>(rng: () => number, entries: [T, number][]): T {
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = rng() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  const last = entries[entries.length - 1];
  if (!last) throw new Error("weighted() called with empty entries");
  return last[0];
}
