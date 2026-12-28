// He never walks slower or faster because of the player, so where he is at any time is known in advance.
import { cos, sin } from './exact';
import { smooth } from './physics';
import { GUM, SIZE, ALARM, BAGS, HIC, LEAN, STEP, UNDERPASS } from './tuning';
import type { Zone } from './things';
import type { Belt } from './belts';

/** Band B, the flower bed: at x he is thrown back so many metres, once. i: the step in which that happens, once it is known. */
export interface Knock { x: number; back: number; i?: number }
export class Pace {
  /** Band C. Until when (seconds) a car alarm doubles his own hiccups. */
  loud = 0;
  private readonly xs: number[];
  private knocks: Knock[] = [];
  springs: { x?: number; left?: number }[] = []; // where he will put on spring shoes, or for how many seconds yet he has them on
  belts: readonly Belt[] = []; // band F: where his own hiccups rest (belts.ts). The speed knows the others by itself
  constructor(from: number, private readonly speedAt: (x: number) => number, knocks: readonly Knock[] = []) { this.xs = [from]; this.knocks = knocks.map(k => ({ x: k.x, back: k.back })); }

  private reach(steps: number): void {
    const { xs, knocks } = this;
    while (xs.length <= steps) {
      const x = xs[xs.length - 1]!; let next = x + this.speedAt(x) * this.slow(x) * STEP;
      for (const k of knocks) if (k.i === undefined && x < k.x && next >= k.x) { next -= k.back; k.i = xs.length; } // the step in which he gets there is the step in which he is thrown back
      xs.push(next);
    }
  }
  /** Band C: where he is slower, on foot and in the air, and how much of his pace is left there. */
  private slows: readonly (readonly [from: number, to: number, part: number])[] = [];
  private slow(x: number): number { for (const [a, b, k] of this.slows) if (x >= a && x < b) return k; return 1; }
  setSlows(slows: Pace['slows']): void { const from = Math.min(...this.slows.map(s => s[0]), ...slows.map(s => s[0])); this.slows = slows; if (Number.isFinite(from)) this.forget(from); }
  /** Where he is thrown back, from now on. What was worked out from the first of them on is worked out again. */
  setKnocks(knocks: readonly Knock[]): void {
    const from = Math.min(...this.knocks.map(k => k.x), ...knocks.map(k => k.x));
    this.knocks = knocks.map(k => ({ x: k.x, back: k.back }));
    if (Number.isFinite(from)) this.forget(from - 1);
  }
  /** Where he carries somebody's shopping, and any hiccup is so much smaller. */
  loads: [from: number, to: number][] = [];
  part(t: number): number { const x = this.loads.length ? this.xAt(t) : 0; return this.loads.some(([a, b]) => x >= a && x < b) ? BAGS.part : 1; }
  /** Band I: where, or when, a calm begins in which none of his own comes, how long it is, and whether two come at once when it is over. */
  calms: { x?: number; wait?: number; t?: number; lasts: number; two?: boolean }[] = [];
  calmFrom(c: Pace['calms'][number]): number { return c.t ?? this.timeAt(c.x!) + (c.wait ?? 0); }
  /** Can it be told whether his own, due at t, comes before a calm or not at all; and whether he has let go at t before the two come, or not? */
  told(t: number, margin: number, own = false): boolean { return !this.calms.some(c => { const from = this.calmFrom(c); return own ? Math.abs(t - from) <= margin : !!c.two && Math.abs(t - from - c.lasts) <= margin + 2 * STEP; }); }
  /** Band I: where chewing gum lies, front edges. stuck: whoever has stood since `land` has some under his shoe at t, and his next hiccup is so many seconds late. `now`: he has some already. */
  gums: number[] = []; gumNow = false;
  stuck(land: number, t: number): number { return (this.gumNow && land <= 0 && t > 0) || this.gums.some(x => t > this.timeAt(x) && land < this.timeAt(x + SIZE.gum.w)) ? GUM.late : 0; }
  /** Can it be told, also when he is so much early or late? */
  clean(land: number, t: number, margin: number): boolean { return !this.gums.some(x => Math.abs(t - this.timeAt(x)) <= margin + 2 * STEP && land < this.timeAt(x + SIZE.gum.w)); }
  /** Where a hiccup comes back: underpasses, from their mouths. */
  tunnels: number[] = [];
  echoes(t: number): boolean { const x = this.tunnels.length ? this.xAt(t) : 0; return this.tunnels.some(m => x > m && x < m + UNDERPASS.long); }
  /** How high a hiccup of his own throws him, at t. */
  ownHeight(t: number): number { return HIC.low * (t < this.loud ? ALARM.times : 1) * this.part(t); }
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
  /** Band C: where a leaf blower blows at him, and what is left of a hiccup that comes out at t. */
  winds: readonly (readonly [from: number, to: number, part: number])[] = []; // band H: or the wind itself, from either side
  wind(t: number): number { if (!this.winds.length) return 1; const x = this.xAt(t); return this.winds.find(([a, b]) => x >= a && x < b)?.[2] ?? 1; }
  /** Can it be told, also when he is so much early or late? */
  sure(t: number, margin: number): boolean { return !this.winds.length || this.wind(t - margin - STEP) === this.wind(t + margin + STEP); }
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
  return leanPart(zones, x) * sin(x / LEAN.wave);
}
/** Height of the ground, metres. */
export function groundAt(zones: readonly Zone[], x: number): number {
  return leanPart(zones, x) * LEAN.hill * cos(x / LEAN.wave);
}
function leanPart(zones: readonly Zone[], x: number): number {
  for (const z of zones) if (x > z.from && x < z.to && z.ids.includes('lean')) return smooth(Math.min(x - z.from, z.to - x) / LEAN.ease);
  return 0;
}
