// Section 6, "Gaps": how much time one thing leaves, and how much the next one needs.
import type { ObstacleId } from '../contract';
import { exp } from './exact';
import { airTime, hicHeight } from './physics';
import { hangs, isPit } from './things';
import { streetWidth } from './camera';
import { BODY, CAMERA, COMING, DOG, GAP, HIC, PIGEONS, ROOM, RUNS, WASHING_KERB, type Size, FLOWERS, GATE, PRAM, SEESAW, SOFA, WATCHMAN, KITE, LEAVES, LETTERBOX, SQUEAK } from './tuning';

const WIDE = BODY.half * 2;
const closing = (id: ObstacleId, v: number): number => v + (RUNS[id]?.speed ?? 0);
/** Seconds from leaving the ground to being higher than the thing. */
const rise = (height: number, s: Size): number => airTime(height) / 2 - Math.sqrt(2 * Math.max(0, height - s.hi) / HIC.gravity);

/** How long the release can be early or late with this hold and still clear the thing. */
export function releaseWindow(id: ObstacleId, s: Size, hold: number, v: number): number {
  const h = hicHeight(hold), c = closing(id, v);
  if (isPit(s)) return airTime(h) - s.w / c;
  return h <= s.hi ? 0 : Math.max(0, 2 * Math.sqrt(2 * (h - s.hi) / HIC.gravity) - (s.w + WIDE) / c);
}
/** The same with the best hold there is. Always enough for what hangs, or falls over by itself. */
export function bestWindow(id: ObstacleId, s: Size, v: number): number {
  return hangs(s) || id === 'bikes' || id === 'pigeons' || id === 'dog' || id in ROOM || id === 'gate' || id === 'pram' || id === 'seesaw' || id === 'flowers' || id === 'sofa' || id === 'squeak' || id === 'letterbox' ? Infinity : releaseWindow(id, s, HIC.full, v);
}
export function shortestHold(id: ObstacleId, s: Size, v: number): number {
  for (let t = HIC.tap; t < HIC.full; t += 0.01) if (releaseWindow(id, s, t, v) >= GAP.window) return t;
  return HIC.full;
}
/** Seconds he must keep his knees bent, or not hic, to pass under. */
export const underTime = (s: Size, v: number): number => (s.w + WIDE) / v + (s.lo < BODY.stand ? BODY.duckTime : 0);

export function exitTime(id: ObstacleId, s: Size, v: number): number {
  if (id === 'bikes') return GAP.bikesExit;
  if (ROOM[id]) return ROOM[id]!.exit + (ROOM[id]!.trail ?? 0) / v;
  if (id === 'pigeons') return PIGEONS.exit;
  if (id === 'dog') return DOG.exit;
  if (id === 'gate') return GATE.exit;
  if (id === 'pram') return PRAM.exit;
  if (id === 'seesaw') return SEESAW.exit;
  if (id === 'flowers') return FLOWERS.exit;
  if (id === 'sofa') return SOFA.exit;
  if (id === 'squeak') return SQUEAK.exit;
  if (id === 'letterbox') return LETTERBOX.exit;
  if (id === 'leaves') return LEAVES.exit;
  if (id === 'kite') return GAP.hangExit + airTime(hicHeight((s.w + WIDE) / v + GAP.hangSpare)) + KITE.clear / v; // he has held it from the peg on
  if (id === 'garage') return GAP.hangExit + airTime(HIC.big); // whoever sees it coming down has his knees bent for long, and comes out of it with the biggest there is
  if (id === 'washing') return GAP.washingExit;
  if (hangs(s)) return GAP.hangExit + airTime(hicHeight((s.w + WIDE) / v + GAP.hangSpare));
  return Math.max(0, airTime(HIC.high) - rise(HIC.high, s) - s.w / closing(id, v));
}
export function entryTime(id: ObstacleId, s: Size, v: number, after?: ObstacleId): number {
  if (id === 'bikes') return GAP.bikesEntry;
  if (ROOM[id]) return ROOM[id]!.entry + (ROOM[id]!.lead ?? 0) / v;
  if (id === 'pigeons') return PIGEONS.entry;
  if (id === 'dog') return DOG.entry + DOG.barks / v;
  if (id === 'gate') return GATE.entry;
  if (id === 'pram') return PRAM.quiet + PRAM.hears / v;
  if (id === 'seesaw') return SEESAW.entry;
  if (id === 'flowers') return FLOWERS.entry;
  if (id === 'sofa') return SOFA.entry;
  if (id === 'squeak') return SQUEAK.entry;
  if (id === 'letterbox') return LETTERBOX.entry;
  if (id === 'washing') return GAP.washingEntry + WASHING_KERB / v;
  if (hangs(s)) return GAP.hangEntry;
  const hold = shortestHold(id, s, v), lifts = id === 'watchman' ? WATCHMAN.lifts : 0; // whoever comes out from under something wakes him, and has to be down again and the pole up before he is there
  return lifts + hold + rise(hicHeight(hold), s) + (id !== 'cone' ? GAP.spare : after === 'cone' ? GAP.coneAgain : GAP.coneSpare);
}
/** `part`: how far it is from one door to the next. The street fills up on the way. */
export function slackAt(x: number, part = 0.25): number {
  const d = Math.max(0, x), slack = 1 + GAP.slack * exp(-d / GAP.slackOver) + GAP.early * exp(-d / GAP.earlyOver);
  const { part: less, from, over, floor } = GAP.tighter, late = 1 - exp(-Math.max(0, d - from) / over);
  return Math.max(GAP.floor + (floor - GAP.floor) * late, (1 - less * late) * slack * (GAP.rising.find(([to]) => part <= to) ?? GAP.rising[2])[1]);
}
/** Seconds between first knowing about a thing and the last moment to touch. */
export function timeToDecide(id: ObstacleId, s: Size, x: number, v: number): number {
  const seen = (streetWidth(x) * (1 - CAMERA.hik) - BODY.half) / closing(id, v);
  if (id === 'gate') return seen + COMING.notice.gate! - GATE.hold - GATE.opens; // the last moment for a hold that is loud enough, and early enough
  if (id === 'pram') return seen + COMING.notice.pram! - PRAM.hears / v; // from the edge of its hearing on, no loud one. What he is holding then he can let go at once, or hold on to
  const hold = shortestHold(id, s, v);
  return seen + (COMING.notice[id] ?? 0) - hold - rise(hicHeight(hold), s);
}
