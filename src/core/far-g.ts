// Band G (3000 to 3500 m, things-100.md 66 to 73): what the things there do, for the walk (step.ts, live.ts), for the copy that looks ahead (marks.ts) and for the way-finder (way.ts).
import { cos } from './exact';
import { fly, type Body } from './body';
import type { Live } from './live';
import { airTime, clamp, smooth } from './physics';
import type { GameEvent, ObstacleView } from '../contract';
import { BODY, CRYSTAL, DRAWBRIDGE, HIC, MOLES, SNAIL, STEP, SWEEPER, TORCH, WEDDING, YESTERDAY } from './tuning';

type Emit = (e: GameEvent) => void;

/** A snail. When his toes are at its mark it comes up from behind, and from then on it goes its own way, faster than his. `off`: 0..1, it is level with him, and then past. */
export function stepSnail(q: Live, front: number, emit: Emit): void {
  if (q.off === undefined) { if (q.away || q.x > front) return; q.off = 0; q.x = q.wasX = front - 2 * BODY.half - q.w - SNAIL.from; }
  q.x += SNAIL.speed * STEP; if (q.shy) q.shy = Math.max(0, q.shy - STEP);
  const was = q.off; q.off = Math.max(was, Math.min(1, (q.x + q.w / 2 - front + BODY.half + 0.7) / 2));
  if (q.off >= 0.3 && was < 0.3) emit({ type: 'thing', id: 'snail', what: 'level' });
}
/** He has hiccuped beside it. */
export function startled(q: Live, front: number): void { if (q.off !== undefined && Math.abs(q.x + q.w / 2 - front + BODY.half) < SNAIL.near) q.shy = SNAIL.shy; }

/** A wedding: how high the way goes, d metres from its front edge. Up a stool, up on the table, and behind the cake down to the street again. */
export function tableAt(d: number): number {
  const { table, from, stool: [seat, a], off } = WEDDING, step = (x: number, at: number): number => smooth((x - at + 0.2) / 0.25), end = WEDDING.cake.at + WEDDING.cake.w;
  return d <= a - 0.2 || d >= end + off ? 0 : d > end ? table * (1 - smooth((d - end) / off)) : seat * step(d, a) + (table - seat) * step(d, from);
}
/** How high over the street the ground is that he walks on, at x: for the eye, and for whatever is drawn where he is. The rules count from there. */
export function raise(live: readonly Live[], x: number): number {
  for (const q of live) if (!q.away) { const y = q.id === 'wedding' ? tableAt(x - q.x) : q.id === 'drawbridge' && x > q.x - 1.3 && x < q.x + q.w + 1.3 ? halfAt(q.beat ?? 0, x - q.x) : 0; if (y) return y; }
  return 0;
}
/** Is he in the cake? */
export const inTheCake = (q: Live, b: Body): boolean => b.x + BODY.half > q.x + WEDDING.cake.at && b.x - BODY.half < q.x + WEDDING.cake.at + WEDDING.cake.w && b.y < WEDDING.cake.hi;

/** Yesterday's Hik goes on by one step. `last`: where the last walk ended, 0 if nowhere. Tells what has just happened. q.lay: where he will fall; q.sat: his pace; q.off: seconds since he fell. */
export function stepYesterday(q: Live, b: Body, v: number, last: number): 'walks' | 'falls' | 'past' | undefined {
  const { sees, reach, before } = YESTERDAY, was = q.off;
  if (q.lay === undefined) {
    if (q.away || q.x - b.x - BODY.half > sees) return undefined;
    q.lay = last > q.x + reach[0] && last < q.x + reach[1] ? last : q.x + q.w / 2 + YESTERDAY.else;
    q.sat = (q.lay - q.w / 2 - q.x) * v / Math.max(0.5, q.lay - before - b.x);
    return 'walks';
  }
  if (was === undefined) { q.x = Math.min(q.lay - q.w / 2, q.x + q.sat! * STEP); if (q.x + q.w / 2 < q.lay - 1e-6) return undefined; q.off = 0; return 'falls'; }
  q.off = was + STEP;
  if (!q.called && b.x > q.lay) { q.called = true; return 'past'; }
  return undefined;
}
/** How he looks. */
export function paleOf(q: Live, x: number): NonNullable<ObstacleView['pale']> {
  const at = q.x + q.w / 2, { trips, sits, fades } = YESTERDAY;
  return { stride: q.x * 4.4, trip: q.lay === undefined || q.off !== undefined ? 0 : clamp(1 - (q.lay - at) / trips), fall: clamp((q.off ?? 0) / sits), seen: q.off === undefined ? 0 : clamp((x - at + 1) / 0.8), fade: q.off === undefined ? 0 : clamp((x - at - fades[0]) / (fades[1] - fades[0])) };
}

/** The light of a torch: is it on him, who is d metres from the front edge of the neighbour? */
export const inTheLight = (d: number): boolean => d < TORCH.from - TORCH.edge && d > TORCH.to + TORCH.edge;
/** And where it falls: it sweeps to and fro, finds him, goes with him, and is off again behind him. */
export function beamAt(q: Live, d: number, since?: number): NonNullable<ObstacleView['beam']> {
  const { from, to, sweeps, turns } = TORCH;
  if (since !== undefined) return { spot: -d, on: 1, ok: 0, not: clamp(since / 0.3) };
  return { spot: d > from ? -from + (1 - cos((d - from) * turns)) * sweeps : d > to ? -d : Math.max(-3.4, -to - (to - d) * 0.8), on: d > from ? 0 : clamp((from - d) / 0.4) * clamp((d - to + 0.5) / 0.4), ok: q.harmless ? clamp((to - d) / 0.5) * clamp((to + 4 - d) / 0.5) : 0, not: 0 };
}

/** A crystal shop: something broke in it, and his feet are down again. Does the shopkeeper come out, or is there no room for that any more? Once. */
export function comesOut(q: Live, b: Body): 'out' | 'door' | undefined {
  if (q.id !== 'crystal' || q.caught === undefined || q.away) return undefined;
  if (q.stands !== undefined) { q.off = (q.off ?? 0) + STEP; return undefined; }
  if (b.flying) return undefined;
  q.stands = q.x - b.x - BODY.half >= CRYSTAL.room; q.off = 0;
  return q.stands ? 'out' : 'door';
}
export function shopOf(q: Live, b: Body): NonNullable<ObstacleView['shop']> {
  const ahead = q.x - b.x - BODY.half, near = ahead < CRYSTAL.hears && ahead > 0;
  return { ring: near && b.holding && q.caught === undefined ? clamp(b.hold / CRYSTAL.trembles) : 0, broken: q.caught === undefined ? 0 : 1, out: q.off === undefined ? 0 : clamp(q.off / CRYSTAL.comes) * (q.stands ? 1 : 0.34) };
}

/** A drawbridge, when he is u metres along it (from its left bank; before it, less than 0): metres of water between the halves, its bell, and the boat. */
export function bridgeAt(beat: number, u: number): NonNullable<ObstacleView['bridge']> {
  const { wakes, pace, shut, moves, wide, warns, most } = DRAWBRIDGE, round = shut + 2 * moves + wide, p = (beat + Math.max(0, u + wakes) / pace) % round, open = shut + moves;
  const gap = most * (p < shut ? 0 : p < open ? smooth((p - shut) / moves) : p < open + wide ? 1 : 1 - smooth((p - open - wide) / moves));
  return { gap, warn: p < shut ? clamp((p - shut + warns) / warns) : 0, boat: p < shut ? undefined : (p - shut) / (round - shut) };
}
/** Is there water under his feet there? */
export function overWater(beat: number, u: number): boolean { const { gap } = bridgeAt(beat, u); return Math.abs(u - DRAWBRIDGE.middle) < gap / 2 - 0.02; }
/** How high the halves are, where he is: only for the eye. */
function halfAt(beat: number, u: number): number {
  const { gap } = bridgeAt(beat, u), { rise, half, middle } = DRAWBRIDGE;
  return gap * rise * Math.max(0, 1 - Math.max(0, Math.abs(u - middle) - gap / 2) / half);
}

/** How fast a mole throws him who is y metres up: always as high, whatever he does. */
const thrownBy = (i: number, y: number): number => Math.sqrt(2 * HIC.gravity * (peakOf(i) - y));
const peakOf = (i: number): number => MOLES.top + (i === MOLES.at.length - 1 ? MOLES.throws : MOLES.up);
/** Molehills: does one come up now? 'lift': he is on it, and is thrown. 'miss': he was in the air by himself. The walk and the copy of him that looks ahead both ask here. */
export function popsUp(q: Live, b: Body): 'lift' | 'miss' | undefined {
  if (q.id !== 'moles' || q.harmless || q.away) return undefined;
  if (!b.flying) q.riding = false;
  const i = q.next ?? 0;
  if (b.x < q.x + MOLES.at[i]!) return undefined;
  const can = (!b.flying || !!q.riding) && !b.bed && !b.lying && !b.nearly;
  q.next = i + 1; q.pops = [...q.pops ?? [], q.t]; q.harmless = q.next >= MOLES.at.length;
  if (!can) return 'miss';
  const y = b.flying ? Math.max(0, b.y) : 0, v = thrownBy(i, y); q.riding = true; q.act = i + 1;
  b.waiting = 0; b.afters = 0; b.head = 0; b.slipped = false;
  fly(b, y, v, HIC.gravity, (v + Math.sqrt(v * v + 2 * HIC.gravity * y)) / HIC.gravity);
  return 'lift';
}
/** The same for the way-finder: he is on the i-th molehill, y metres up. When the last one throws him, and the hop from the pavement that would look the same from there on. `when`: when he is over each. */
export function molesRide(when: readonly number[], i: number, y = 0): { at: number; t: number; height: number } {
  for (let t = when[i]!; ; i++) {
    const v = thrownBy(i, y); if (i === when.length - 1) return { at: t, t: t - (airTime(peakOf(i)) / 2 - v / HIC.gravity), height: peakOf(i) };
    const dt = when[i + 1]! - t; y = Math.max(0, y + v * dt - HIC.gravity * dt * dt / 2); t = when[i + 1]!;
  }
}
export function hillsOf(q: Live, x: number): NonNullable<ObstacleView['hills']> {
  return MOLES.at.map((at, i) => { const since = q.pops?.[i] === undefined ? undefined : q.t - q.pops[i]!, down = since === undefined ? 0 : clamp((since - MOLES.stays) / 0.3); return { x: at - MOLES.wide / 2, crack: since === undefined ? clamp(1 - (q.x + at - x) / MOLES.cracks) : 1, pop: since === undefined ? 0 : clamp(since / 0.1) * (1 - 0.6 * down), load: since === undefined || i >= q.act ? 0 : clamp(1 - since / 0.25) }; });
}

/** A street sweeper: q.lay: where its mark was; q.at: metres from its back end to his feet; q.flat: seconds since it had him. Tells what has just happened. */
export function stepSweeper(q: Live, b: Body): 'comes' | 'out' | 'gone' | undefined {
  const { long, far, close, belly, comes, goes, washes } = SWEEPER;
  if (q.lay === undefined) { if (q.away || q.x > b.x + BODY.half) return undefined; q.lay = q.x; q.at = far; q.x = q.wasX = b.x - far; return 'comes'; }
  let what: 'out' | 'gone' | undefined;
  if (q.flat) { // over him, along with him, and away
    if (q.flat <= washes) q.at = close + (belly - close) * smooth(q.flat / 0.3); else q.at = q.at! - goes * STEP;
    if (q.flat > washes && q.off === undefined) { q.off = 0; what = 'out'; }
  } else if (b.x > q.lay + long) { q.at = q.at! + goes * STEP; if (q.off === undefined) { q.off = 0; what = 'gone'; } } else q.at = Math.max(close, q.at! - comes * STEP);
  q.x = b.x - q.at!;
  return what;
}
/** Is it right behind him, so that he had better not stumble? */
export const sweeps = (q: Live): boolean => q.id === 'sweeper' && q.lay !== undefined && !q.flat && q.off === undefined && !q.away;
export const sweepOf = (q: Live): NonNullable<ObstacleView['sweep']> => ({ near: q.at === undefined || q.flat ? 0 : clamp(1 - (q.at - SWEEPER.close) / 2.5), gulp: q.flat ? clamp(q.flat / SWEEPER.washes) : 0 });
