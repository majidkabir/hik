// People in the order of their metres, and what a list says about them.
import { nameOf, type List, type Sleeper, type Which } from '../src/app/board-wire';

export interface Standing { kid: string; id: string; roll: number; metres: number; by: string; at: number }
const before = (a: Standing, b: Standing): number => b.metres - a.metres || a.at - b.at || (a.kid < b.kid ? -1 : 1); // whoever was there first lies in front
export const asleep = (p: Standing, i: number): Sleeper => ({ id: p.id, name: nameOf(p.kid, p.roll), metres: Math.floor(p.metres * 100) / 100, by: p.by, rank: i + 1 });

const TOP = 50, EVERY = 10, EACH = 2, MORE = 200, BESIDE = 5;
export interface Order {
  put(p: Standing): void; drop(kid: string): void; rank(kid: string): number | undefined;
  around(kid: string): Sleeper[]; list(which: Which, night: number, rules: number, ends: number): List;
  /** The metres of the one in this place, or 0. */
  at(rank: number): number; first(n: number): Standing[]; readonly size: number;
}
/** Kept in order by putting each in its place: there may be a hundred thousand of them. */
export function createOrder(all: Iterable<Standing> = []): Order {
  const list = [...all].sort(before), mine = new Map(list.map(p => [p.kid, p]));
  const find = (p: Standing): number => { let a = 0, b = list.length; while (a < b) { const m = (a + b) >> 1; if (before(list[m]!, p) < 0) a = m + 1; else b = m; } return a; };
  function drop(kid: string): void { const p = mine.get(kid); if (!p) return; list.splice(find(p), 1); mine.delete(kid); }
  const rank = (kid: string): number | undefined => { const p = mine.get(kid); return p && find(p) + 1; };
  return {
    drop, rank, put(p) { drop(p.kid); const q = { ...p }; list.splice(find(q), 0, q); mine.set(q.kid, q); },
    around(kid) { const r = rank(kid); if (!r) return []; const from = Math.max(0, r - 1 - BESIDE); return list.slice(from, r + BESIDE).map((p, i) => asleep(p, from + i)); },
    at: r => list[r - 1]?.metres ?? 0, first: n => list.slice(0, n), get size() { return list.length; },
    list(which, night, rules, ends) {
      const along: Sleeper[] = [], least: number[] = []; let last = Infinity, n = 0;
      for (let i = TOP; i < list.length; i++) {
        const spot = Math.floor(list[i]!.metres / EVERY); n = spot === last ? n + 1 : 1; last = spot;
        if ((n <= EACH && along.length < MORE) || i === list.length - 1) along.push(asleep(list[i]!, i));
      }
      const far = Math.min(1000, Math.floor((list[0]?.metres ?? -1) / EVERY)); let i = list.length;
      for (let k = 0; k <= far; k++) { while (i && list[i - 1]!.metres < k * EVERY) i--; least.push(i); }
      return { list: which, night, rules, ends, out: list.length, top: list.slice(0, TOP).map(asleep), along, least };
    },
  };
}
