/** Seeded random numbers, 0 to 1. The same seed gives the same street on every phone. */
export type Random = () => number;

export function createRandom(seed: number): Random {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const between = (r: Random, a: number, b: number): number => a + (b - a) * r();
export const pickOne = <T>(r: Random, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;
/** A new seed out of an old one, for the next run. */
export const nextSeed = (seed: number): number => (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ (seed >>> 13)) >>> 0;
