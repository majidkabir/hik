// Version 1.5, band A (780 to 980 m): what the things further out do to him. Each never ends a walk by itself unless it says so.
// The same few lines are used by the walk (step.ts) and by the copy of him that looks ahead for the x and the o (marks.ts), so that those cannot lie.
import { square } from './exact';
import { climbing } from './far-d';
import { catchYawn, fly, launch, lieDown, type Body } from './body';
import type { Live } from './live';
import { clamp } from './physics';
import { QUEUE, BODY, CEMENT, FOOTBALL, GNOMES, LID, MATTRESS, PUDDLE, STEAM, STEP, SWING, YAWN } from './tuning';
import type { Emit } from './live';

/** A mattress: is he lying down on it now? 'soft': the middle of his feet comes down on it. 'flop': he walked into it. */
export function beds(q: Live, b: Body): 'soft' | 'flop' | undefined {
  if (q.id !== 'mattress' || q.harmless || q.away || b.bed || b.lying || b.nearly) return undefined;
  if (b.flying) return b.vy <= 0 && b.y <= q.hi && b.x > q.x && b.x < q.x + q.w ? 'soft' : undefined;
  return b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w ? 'flop' : undefined;
}
/** He lies on it, and it is nobody's business from now on. */
export function bedDown(q: Live, b: Body, way: 'soft' | 'flop'): void {
  q.harmless = true; q.passed = true;
  lieDown(b, way === 'soft' ? clamp(b.x, q.x + MATTRESS.edge, q.x + q.w - MATTRESS.head) : Math.max(b.x, q.x + MATTRESS.in), q.hi, way === 'soft');
}

/**
 * A football. The child winds up when he is near enough, kicks, and the ball comes. In the air, with any of him at its height: a header, and it flies home. Otherwise it goes over his hat and is gone.
 * Tells what has just been decided, once.
 */
export function playBall(q: Live, b: Body, emit: Emit): 'kick' | 'header' | 'miss' | undefined {
  const F = FOOTBALL, id = q.id;
  if (q.caught === undefined) { if (q.away || q.x - b.x - BODY.half > F.from) return undefined; q.caught = 0; emit({ type: 'thing', id, what: 'windup' }); } else q.caught += STEP;
  q.act = q.caught < F.tell ? q.caught / F.tell : -Math.max(0, 1 - (q.caught - F.tell) / F.through);
  if (q.sat !== undefined) q.sat += STEP;
  if (q.caught >= F.tell && q.off === undefined) { q.off = 0; q.ball = { x: q.x + F.foot, y: F.y, t: 0 }; emit({ type: 'thing', id, what: 'kick' }); return 'kick'; }
  const ball = q.ball;
  if (!ball) return undefined;
  ball.t += STEP;
  if (ball.back !== undefined) { // home, over the wall
    const t = (ball.back += STEP); ball.x = ball.from![0] + F.back[0] * t; ball.y = ball.from![1] + F.back[1] * t - F.drops * t * t / 2;
    if (t > F.gone || (t > 0.3 && ball.y < q.hi)) q.ball = undefined;
    return undefined;
  }
  ball.x -= F.speed * STEP; ball.y = F.y + F.up * ball.t - F.falls * square(ball.t) / 2;
  if (q.mood) { if (ball.t > F.gone + 1) q.ball = undefined; return undefined; }
  if (Math.abs(ball.x - b.x) <= BODY.half + F.r && b.flying && !b.lying && !b.bed && b.y + BODY.stand >= ball.y - F.r && b.y <= ball.y + F.r) { ball.back = 0; ball.from = [ball.x, ball.y]; q.mood = 'cheer'; q.sat = 0; return 'header'; }
  if (ball.x < b.x - BODY.half - F.r) { q.mood = 'aw'; q.sat = 0; return 'miss'; }
  return undefined;
}

/** A puddle: has the middle of his feet come down in it in this very step? Then he slides. */
export function splashes(q: Live, b: Body): boolean {
  if (q.id !== 'puddle' || q.away || b.flying || b.sinceLand !== 0 || b.x <= q.x || b.x >= q.x + q.w) return false;
  b.slide = PUDDLE.slide; q.caught = 0; q.at = b.x - q.x;
  return true;
}

/** The neighbour's yawn: is it catching now? Once; and then he has it, unless there is nothing in him that could. */
export function yawns(q: Live, b: Body): boolean {
  if (q.id !== 'yawn' || q.harmless || q.caught === undefined || q.caught < YAWN.tell) return false;
  q.harmless = true;
  if (q.away || b.cured > 0 || b.bed || b.nearly) return false;
  catchYawn(b, YAWN.lasts);
  return true;
}

/** Band D, a steam lid: a hiccup that comes out over it while it puffs is not as high as he thought. */
export const steamed = (live: readonly Live[], b: Body): boolean => live.some(q => q.id === 'steam' && q.act >= 1 && !q.away && b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w);
/** And whoever only walks over it then, with nothing held in, is lifted off his feet. Once for each lid. */
export function lifted(q: Live, b: Body): boolean {
  if (q.id !== 'steam' || q.act < 1 || q.harmless || q.away || b.flying || b.holding || b.bed || b.cured > 0 || b.x < q.x + STEAM.at || b.x > q.x + q.w) return false;
  q.harmless = true; b.clock = 0; b.sinceLand = 0; b.over = undefined; launch(b, STEAM.lifts);
  return true;
}
/** Band D, a swing: does he come down on its seat now? From above, on his way down. Whoever is too low for that has walked into it. */
export const swings = (q: Live, b: Body): boolean => q.id === 'swing' && !q.harmless && !q.away && b.flying && !b.nearly && !b.bed && b.vy < 0 && b.y < q.hi && b.y >= q.hi - LID.row && b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w;
/** Then it throws him, far and flat. Not a hiccup. A finger that is down stays down. */
export function swingOff(q: Live, b: Body): void {
  const up = Math.sqrt(2 * SWING.gravity * SWING.up);
  q.harmless = true; q.off = 0; b.waiting = 0; b.afters = 0; b.head = 0; b.slipped = false;
  fly(b, q.hi, up, SWING.gravity, (up + Math.sqrt(up * up + 2 * SWING.gravity * q.hi)) / SWING.gravity);
}
/** Band D, the gnomes: does he run off the end of their backs now? Then it throws him on, like a lid so high. */
export function runsOff(q: Live, b: Body): boolean {
  if (q.id !== 'gnomes' || q.harmless || q.away || q.caught === undefined || b.flying || b.bed || b.x < q.x + q.w || b.x > q.x + q.w + 0.5) return false;
  q.hi = GNOMES.ramp;
  return true;
}
/** Wet cement: is the middle of his feet in it, and on it? */
export const wades = (q: Live, b: Body): boolean => q.id === 'cement' && !q.away && !b.flying && b.x > q.x && b.x < q.x + q.w;
/** Band I, the queue at the bakery: is he standing in it? */
export const queues = (q: Live, b: Body): boolean => q.id === 'queue' && !q.away && !b.flying && b.x > q.x && b.x < q.x + q.w;
/** How much of his pace is left to him where he is: half of it in wet cement. */
export const paceIn = (live: readonly Live[], b: Body): number => (live.some(q => wades(q, b)) ? CEMENT.slow : live.some(q => queues(q, b)) ? QUEUE.slow : 1) * climbing(live, b.x); // and on the stairs, which he takes slowly
