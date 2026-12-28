// Band F of the further things, from 2500 m: what each does to him. The numbers are in tuning.ts, the pieces of street with a pace of their own in belts.ts, and what the way-finder knows about them in way.ts.
// doesF() is used by the walk (step.ts) and by the copy of him that looks ahead for the x and the o (marks.ts), so that those cannot lie.
import { sin, square } from './exact';
import type { FarF } from '../contract';
import { fly, type Body } from './body';
import type { Live } from './live';
import { clamp, lerp, smooth, upSpeed } from './physics';
import { BODY, BUBBLE, CARPET, CASTLE, FEATHER, FOUNTAIN, HIC, PLANK, REVOLVE, SPRINGS, STEP } from './tuning';

/** What has just happened, once, for whoever wants to know: the thing, and what it did. */
export type Told = (q: Live, what: string) => void;
const over = (q: Live, b: Body): boolean => b.x >= q.x && b.x < q.x + q.w;

/** He is on the plank over the trench, and a hiccup is coming out: this is where that ends. */
export const onPlank = (live: readonly Live[], b: Body): Live | undefined => (b.flying ? undefined : live.find(q => q.id === 'plank' && !q.harmless && !q.away && b.x > q.x && b.x < q.x + q.w));
const ROUND = FOUNTAIN.every * FOUNTAIN.at.length;
/** How far frog i is into its turn, so long after the round of its fountain began: seconds since it let go, 0 to a whole round. */
const turnOf = (i: number, beat: number, since: number): number => (((beat + since - i * FOUNTAIN.every) % ROUND) + ROUND) % ROUND;
export const spits = (i: number, beat: number, since: number): boolean => since >= 0 && turnOf(i, beat, since) < FOUNTAIN.on;
/** Is he in one of the jets? */
export const wets = (q: Live, b: Body): boolean => q.caught !== undefined && b.y < FOUNTAIN.high && FOUNTAIN.at.some((at, i) => Math.abs(b.x - q.x - at) < BODY.half + FOUNTAIN.half && spits(i, q.beat ?? 0, q.caught!));
/** What there is to see of frog i: up to 0.2 its cheeks, above it the jet. */
function jet(q: Live, i: number): number {
  if (q.caught === undefined) return 0;
  const t = turnOf(i, q.beat ?? 0, q.caught), full = 0.2 + 0.8 * JET, up = Math.min(1, t / 0.07, (FOUNTAIN.on - t) / 0.07);
  return t < FOUNTAIN.on ? lerp(0.2, full, Math.max(0.05, up)) : 0.2 * clamp((t - ROUND + FOUNTAIN.tells) / (FOUNTAIN.tells * 0.6));
}
const JET = (FOUNTAIN.high - 0.4) / 1.4; // the drawing's jet is 0.46 m and 1.4 m times this high
/** A hiccup has come out inside a soap bubble: it does not throw him, it takes him up. */
export function takenUp(live: readonly Live[], b: Body): Live | undefined {
  const q = live.find(o => o.id === 'bubble' && !o.harmless && !o.away && b.x > o.x && b.x < o.x + o.w);
  if (!q) return undefined;
  q.harmless = q.called = true; q.lay = q.x; b.float = 0; b.flying = true; b.slipped = false; b.airT = 0; b.airFor = BUBBLE.lasts; b.y = 0; b.vy = BUBBLE.rises;
  return q;
}
/** Is anything carrying him already? */
const busy = (b: Body): boolean => !!(b.bed || b.lying || b.nearly || b.castle || b.inside || b.spun) || b.float !== undefined;
/** Whatever he had in him stays there. */
function empty(b: Body): void { b.holding = false; b.waiting = 0; b.afters = 0; b.echo = undefined; b.ticks = undefined; b.head = 0; b.slipped = false; }

/** A finger has come down on the bouncy castle: a moment before he lands, or just after. */
export function tapOn(c: NonNullable<Body['castle']>, airT: number): void { if (c.hits && airT <= CASTLE.late && c.tap > CASTLE.tap) c.taps++; else c.tap = 0; }
/** He is down on it, and on to the next spot; or out of it, after the last. Every bounce takes as long as its place asks for, however high it is. */
export function bounceOn(b: Body): void {
  const c = b.castle!, at = b.x - c.x, next = CASTLE.spots.find(s => s > at + 0.3); c.hits++;
  if (c.tap <= CASTLE.tap) c.taps++; c.tap = 99;
  if (next === undefined) { const up = upSpeed(CASTLE.out + CASTLE.more * c.taps); c.out = true; b.head = 0; fly(b, CASTLE.floor, up, HIC.gravity, (up + Math.sqrt(up * up + 2 * HIC.gravity * CASTLE.floor)) / HIC.gravity); return; }
  const time = (next - at) / CASTLE.speed, g = 8 * (CASTLE.low + CASTLE.more * c.taps) / square(time);
  fly(b, b.y, (CASTLE.floor - b.y) / time + g * time / 2, g, time);
}
/** Out at the wrong side of the revolving door, and five metres back. */
export function spinBack(b: Body): void {
  const s = b.spun!; s.t += STEP; const k = clamp(s.t / REVOLVE.spins); b.airT = s.t; b.x = lerp(s.from, s.to, smooth(k)); b.y = 0.3 * Math.abs(sin(2 * Math.PI * k));
  if (k >= 1) { b.spun = undefined; b.flying = false; b.y = 0; b.vy = 0; b.clock = 0; b.sinceLand = 0; }
}
function door(q: Live, b: Body, tell: Told): void {
  if (q.off !== undefined) q.off += STEP;
  const within = over(q, b);
  if (within && !b.spun && !q.harmless && !busy(b)) { empty(b); b.inside = { key: q.key }; q.did = undefined; tell(q, 'in'); }
  q.act = b.inside?.key === q.key && within ? 1 : 0;
  if (b.inside?.key !== q.key || q.harmless) return;
  const at = b.x - q.x, lit = at >= REVOLVE.lit[0] && at <= REVOLVE.lit[1], out = !within;
  b.clock = 0; b.waiting = 0;
  if (b.inside.tap && lit) q.called = true; // he will come out at the far side
  if (out && (q.called || b.cured > 0 || (q.tries ?? 0) >= REVOLVE.tries)) { b.inside = undefined; q.harmless = true; q.did = true; q.off = 0; tell(q, 'out'); return; }
  if (!out && (!b.inside.tap || lit || q.called)) { b.inside.tap = false; return; }
  b.inside = undefined; q.tries = (q.tries ?? 0) + 1; q.did = false; q.off = 0; q.act = 0; b.spun = { t: 0, from: b.x, to: b.x - REVOLVE.back }; b.flying = true; b.airT = 0; b.airFor = REVOLVE.spins; b.y = 0; b.vy = 1; tell(q, 'back');
}
export function floatOn(b: Body): void {
  b.float! += STEP; b.airT = b.float!; b.y += BUBBLE.rises * STEP;
  if (b.float! >= BUBBLE.lasts - 1e-9) pop(b);
}
/** It pops, and he falls from where he is. */
export function pop(b: Body): void { b.float = undefined; fly(b, b.y, 0, HIC.gravity, Math.sqrt(2 * b.y / HIC.gravity)); }

/** The things of band F do to him what they do, in this step. */
export function doesF(live: readonly Live[], b: Body, tell: Told): void {
  for (const q of live) switch (q.id) {
    case 'plank': if (over(q, b) !== q.act > 0) q.act = q.act ? 0 : 1; if (q.off !== undefined) q.off += STEP; break;
    case 'bubble': // it goes where he goes; and when he is out of it, it was there
      if (!q.called) break;
      if (b.float !== undefined && q.off === undefined) { q.x = b.x - q.w / 2; q.at = Math.max(0, b.y - BUBBLE.under); } else if (q.off === undefined) { q.off = 0; tell(q, 'pop'); } else q.off += STEP;
      break;
    case 'band': if (!q.called && q.x - b.x < 8) { q.called = true; if (!live.some(o => o.id === 'band' && o !== q && o.called && Math.abs(o.x - q.x) < 20)) tell(q, 'plays'); } break; // they are heard before they are seen, once
    case 'fountain':
      if (q.caught === undefined) { if (q.away || q.x - b.x - BODY.half > FOUNTAIN.wakes) break; q.caught = 0; } else q.caught += STEP;
      FOUNTAIN.at.forEach((_, i) => { if (spits(i, q.beat ?? 0, q.caught!) && !spits(i, q.beat ?? 0, q.caught! - STEP) && b.x < q.x + q.w) tell(q, 'jet'); });
      break;
    case 'castle':
      if (!q.harmless && !busy(b) && over(q, b) && (!b.flying || (b.vy <= 0 && b.y <= CASTLE.floor))) { q.harmless = q.called = true; empty(b); b.castle = { x: q.x, taps: 0, tap: 99, hits: 0 }; if (!b.flying) { b.flying = true; b.y = 0; } bounceOn(b); }
      if (q.called && b.castle?.x === q.x && q.sat !== b.castle.hits) { q.sat = b.castle.hits; tell(q, b.castle.out ? (b.castle.taps >= 3 ? 'high' : 'out') : 'bounce'); }
      break;
    case 'feather': // it is at his nose
      if (q.caught !== undefined) { q.caught += STEP; break; }
      if (q.away || b.x < q.x + FEATHER.at) break;
      q.caught = 0; if (busy(b) || b.cured > 0) break;
      if (b.holding) { tell(q, 'held'); break; }
      b.ticks = FEATHER.times; b.afters = 0; tell(q, 'tickles'); break;
    case 'springs': if (!q.harmless && !q.away && b.x + BODY.half >= q.x) { q.harmless = q.gone = true; b.springs = SPRINGS.lasts; b.sprung = undefined; tell(q, 'on'); } break;
    case 'revolving': door(q, b, tell); break;
    case 'walkway': if (over(q, b) !== q.act > 0) { q.act = q.act ? 0 : 1; if (q.act) tell(q, 'on'); } break;
    case 'carpet': { // his own hiccups rest while he is on it
      if (q.caught === undefined && q.x - b.x - BODY.half < CARPET.starts) { q.caught = 0; tell(q, 'unrolls'); }
      const on = over(q, b); if (on && !b.flying) { b.clock = 0; b.afters = 0; b.echo = undefined; if (!q.called) { q.called = true; tell(q, 'on'); } }
      q.act = on ? 1 : 0; break;
    }
    default: break;
  }
}
/** What there is to see of it. */
export function viewF(q: Live, b: Body, t: number): FarF | undefined {
  switch (q.id) {
    case 'carpet': return { len: q.w * clamp((CARPET.starts - (q.x - b.x - BODY.half)) / (CARPET.starts - CARPET.ends)) };
    case 'castle': { const c = q.called && b.castle?.x === q.x ? b.castle : undefined, hits = q.sat ?? 0; return { spot: Math.max(0, hits - 2) as 0 | 1 | 2, press: c && hits > 1 ? clamp(1 - b.airT / 0.18) : 0, done: Math.max(0, hits - 1) }; }
    case 'feather': { // out of the window, down to his nose, and then it has had enough
      const s = q.caught, k = clamp((FEATHER.falls - (q.x + FEATHER.at - b.x)) / FEATHER.falls), gone = s === undefined ? 0 : Math.max(0, s - 1.1);
      if (k <= 0 || gone > 1.5) return undefined;
      return { from: lerp(FEATHER.at, b.x + 0.2 - q.x, k * k) - gone * 1.5, y: lerp(2.3, b.y + 0.6, k) + (s === undefined ? 0 : gone * 0.3), tickle: s === undefined || !b.ticks && s > 1.1 ? 0 : 1 };
    }
    case 'revolving': { const at = b.x - q.x, lit = !!b.inside && q.act > 0 && (q.called || (at >= REVOLVE.lit[0] && at <= REVOLVE.lit[1])); return { turn: t * 2.4, far: lit ? 1 : 0, in: q.act > 0, spat: q.off === undefined ? undefined : clamp(1 - q.off / 0.7), wrong: q.did === false }; }
    case 'band': return { who: q.who ?? 'tuba', awe: q.passed ? 1 : 0, beat: t };
    case 'fountain': return { jets: [jet(q, 0), jet(q, 1), jet(q, 2)] };
    case 'plank': return { hikX: q.act && b.y <= 0 ? b.x - q.x : undefined, wobble: q.off === undefined ? 0 : clamp(1 - q.off / PLANK.wobbles) };
    case 'bubble': return q.called ? { y: q.at, pop: q.off === undefined ? undefined : clamp(q.off / BUBBLE.pops), from: (q.lay ?? q.x) - q.x } : undefined;
    default: return undefined;
  }
}
