// x and o. Nothing is estimated: a copy of Hik walks ahead with the same code, and we look where he hics and lands.
import type { Mark } from '../contract';
import { letOut, release, stepBody, type Body } from './body';
import { clamp } from './physics';
import { touch, type Live } from './live';
import type { Run } from './run';
import { hangs } from './things';
import { CONE, HIC, STEP } from './tuning';
import { doormatOf, gateOf } from './visit';

export interface Ahead { x: number; after: number }
type Speed = (x: number) => number;

/** Where and when the next hic comes out if the player changes nothing. */
export function nextHic(body: Body, speed: Speed, within: number, gate = Infinity): Ahead | 'gate' | undefined {
  const b = { ...body };
  for (let t = STEP; t <= within; t += STEP) {
    if (stepBody(b, speed(b.x))) return { x: b.x, after: t };
    if (b.x >= gate) return 'gate';
  }
  return undefined;
}
/**
 * Where he lands if the player lets go now. In the air the hic waits for his feet, so that is the landing after this one.
 * `bump`: he would hit something that hangs on the way.
 */
export function landing(body: Body, speed: Speed, hanging: Live[] = []): { x: number; bump: boolean } {
  const b = { ...body }, now = release(b);
  let bump = false;
  if (now) letOut(b, now);
  for (;;) {
    const hic = stepBody(b, speed(b.x));
    bump ||= b.flying && hanging.some(q => touch(q, b) === 'body');
    if (hic) letOut(b, hic); else if (!b.flying) return { x: b.x, bump };
  }
}

export function marksOf(run: Run): Mark[] {
  const { body: b, street, visit } = run, out: Mark[] = [];
  for (const q of run.live) if (q.id === 'cone' && q.caught !== undefined && q.caught < CONE.puff) out.push({ kind: 'coneX', x: q.x + q.w / 2, strength: q.act });
  if (run.fallen) return run.hicX === undefined ? out : [...out, { kind: 'x', x: run.hicX, strength: 1 }]; // where it went wrong
  if (visit && visit.since === undefined) return [...out, { kind: 'x', x: doormatOf(visit.door), strength: 1 }];
  const door = street.at(b.x).door, sleepy = b.water > 0;
  if (b.waiting || b.holding) {
    const next = nextHic(b, street.speed, HIC.limitWater + 1, gateOf(door));
    if (next) out.push({ kind: 'x', x: next === 'gate' ? doormatOf(door) : next.x, strength: 1, sleepy });
    if (b.holding) {
      const { x, bump } = landing(b, street.speed, run.live.filter(hangs));
      out.push({ kind: 'o', x, strength: 1, bump: bump || undefined });
    }
    return out;
  }
  const next = nextHic(b, street.speed, HIC.markFrom, gateOf(door));
  if (next === 'gate') out.push({ kind: 'x', x: doormatOf(door), strength: 1 });
  else if (next) out.push({ kind: 'x', x: next.x, strength: clamp(1.25 - next.after / HIC.markFrom), sleepy });
  return out;
}
