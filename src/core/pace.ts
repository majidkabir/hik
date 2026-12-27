// He never walks slower or faster because of the player, so where he is at any time is known in advance.
import { smooth } from './physics';
import { LEAN, STEP } from './tuning';
import type { Zone } from './things';
import type { Belt } from './belts';

/** Band B, the flower bed: at x he is thrown back so many metres, once. i: the step in which that happens, once it is known. */
export interface Knock { x: number; back: number; i?: number }
export class Pace {
  private readonly xs: number[];
  private knocks: Knock[] = [];
  springs: { x?: number; left?: number }[] = []; // where he will put on spring shoes, or for how many seconds yet he has them on
  belts: readonly Belt[] = []; // band F: where his own hiccups rest (belts.ts). The speed knows the others by itself
  constructor(from: number, private readonly speedAt: (x: number) => number, knocks: readonly Knock[] = []) { this.xs = [from]; this.knocks = knocks.map(k => ({ x: k.x, back: k.back })); }

  private reach(steps: number): void {
    const { xs, knocks } = this;
    while (xs.length <= steps) {
      const x = xs[xs.length - 1]!; let next = x + this.speedAt(x) * STEP;
      for (const k of knocks) if (k.i === undefined && x < k.x && next >= k.x) { next -= k.back; k.i = xs.length; } // the step in which he gets there is the step in which he is thrown back
      xs.push(next);
    }
  }
  /** Where he is thrown back, from now on. What was worked out from the first of them on is worked out again. */
  setKnocks(knocks: readonly Knock[]): void {
    const from = Math.min(...this.knocks.map(k => k.x), ...knocks.map(k => k.x));
    this.knocks = knocks.map(k => ({ x: k.x, back: k.back }));
    if (Number.isFinite(from)) this.forget(from - 1);
  }
  xAt(t: number): number {
    const i = Math.max(0, t / STEP), n = Math.floor(i);
    this.reach(n + 1);
    return this.xs[n]! + (this.xs[n + 1]! - this.xs[n]!) * (i - n);
  }
  /** The street from x on has changed; work it out again. */
  forget(x: number): void {
    while (this.xs.length > 1 && this.xs[this.xs.length - 1]! > x) this.xs.pop();
    for (const k of this.knocks) if (k.i !== undefined && (k.i >= this.xs.length || k.x > x)) { k.i = undefined; while (this.xs.length > 1 && this.xs[this.xs.length - 1]! >= k.x - k.back) this.xs.pop(); } // and nothing is kept from after a throw that is undone
  }
  /** When the middle of his feet is at x, for the first time. */
  timeAt(x: number): number {
    const { xs } = this;
    while (xs[xs.length - 1]! < x) this.reach(xs.length);
    if (!this.knocks.length) { // as it always was
      let a = 0, b = xs.length - 1;
      while (b - a > 1) { const m = (a + b) >> 1; if (xs[m]! < x) a = m; else b = m; }
      return b === 0 ? 0 : (a + (x - xs[a]!) / (xs[b]! - xs[a]!)) * STEP;
    }
    const cuts = this.knocks.map(k => k.i).filter((i): i is number => i !== undefined && i < xs.length).sort((p, q) => p - q);
    for (let s = 0, from = 0; s <= cuts.length; from = cuts[s++]!) { // between two throws he only goes forwards
      const to = (cuts[s] ?? xs.length) - 1;
      if (xs[to]! < x) continue;
      let a = from, b = to;
      if (xs[a]! >= x) return a * STEP;
      while (b - a > 1) { const m = (a + b) >> 1; if (xs[m]! < x) a = m; else b = m; }
      return (a + (x - xs[a]!) / (xs[b]! - xs[a]!)) * STEP;
    }
    return (xs.length - 1) * STEP;
  }
}

/** Trick "lean": -1 steepest up, 1 steepest down, 0 on a level street. */
export function leanAt(zones: readonly Zone[], x: number): number {
  return leanPart(zones, x) * Math.sin(x / LEAN.wave);
}
/** Height of the ground, metres. */
export function groundAt(zones: readonly Zone[], x: number): number {
  return leanPart(zones, x) * LEAN.hill * Math.cos(x / LEAN.wave);
}
function leanPart(zones: readonly Zone[], x: number): number {
  for (const z of zones) if (x > z.from && x < z.to && z.ids.includes('lean')) return smooth(Math.min(x - z.from, z.to - x) / LEAN.ease);
  return 0;
}
