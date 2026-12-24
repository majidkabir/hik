// x and o. Nothing is estimated: a copy of Hik walks ahead with the same code, and we look where he hics and lands.
import type { Mark } from '../contract';
import { goToBed, letOut, release, shake, stepBody, throwOn, type Body, type Hic } from './body';
import { clamp } from './physics';
import { catches, hear, lidUnder, middleOf, stepThings, touch, type Live } from './live';
import type { Run } from './run';
import { hangs } from './things';
import { BODY, CONE, HAMMOCK, HIC, HOUSE, LID, STEP } from './tuning';
import { doormatOf, gateOf, passing, visitSpeed } from './visit';

type Speed = (x: number) => number;
export interface Ahead { x: number; y?: number; after: number } // y: on a lid

/** A copy of him and of everything he could come down on or bump into. It goes on with the same code as the real ones, in the same order. */
class Copy {
  private readonly near: Live[];
  constructor(readonly b: Body, live: readonly Live[], private readonly speed: Speed) {
    this.b = { ...b, bed: b.bed && { ...b.bed }, over: b.over && { ...b.over } }; this.near = live.filter(q => !q.harmless && !q.away && (LID.ids.includes(q.id) || q.id === 'kerb' || hangs(q))).map(q => ({ ...q }));
  }
  private comeOut(hic: Hic): void { letOut(this.b, hic); this.heard(hic); }
  private heard(hic: Hic, lid?: Live): void { for (const q of this.near) if (catches(q, lid, hic.plain)) hear(q, this.b.x + BODY.half, quiet, hic.height); }
  /** He lets go. True if it comes out now, false if it waits for his feet. */
  letGo(): boolean {
    const hic = release(this.b);
    if (hic) this.comeOut(hic);
    return !!hic;
  }
  /** One step. `down`: his feet are on something again. `top`: how high that is, if it is a lid. */
  step(): { hic?: Hic; down: boolean; x: number; top?: number; bump: boolean } {
    const { b, near } = this, flew = b.flying, hic = stepBody(b, this.speed(b.x)), down = flew && !b.flying;
    if (hic) this.comeOut(hic);
    stepThings(near, b.x + BODY.half, quiet);
    const kerb = near.find(q => q.id === 'kerb' && touch(q, b) === 'body');
    if (kerb) { kerb.harmless = true; if (!kerb.gift) shake(b); }
    const lid = lidUnder(near, b), bump = b.flying && near.some(q => hangs(q) && touch(q, b) === 'body');
    if (!lid) return { hic, down, x: b.x, bump };
    if (lid.id === 'hammock') { const x = middleOf(lid); goToBed(b, x); lid.harmless = true; return { down: true, x, top: HAMMOCK.y, bump }; }
    const top = lid.hi + lid.y, thrown = throwOn(b, top);
    lid.harmless = true;
    if (thrown) this.heard(thrown, lid);
    return { hic: thrown, down: true, x: b.x, top, bump };
  }
}
const quiet = (): void => {};

/** Where and when the next hic comes out if the player changes nothing. It may be on a lid. */
export function nextHic(body: Body, speed: Speed, within: number, gate = Infinity, live: readonly Live[] = []): Ahead | 'gate' | undefined {
  const c = new Copy(body, live, speed);
  for (let t = STEP; t <= within; t += STEP) {
    const { hic, top } = c.step();
    if (hic) return { x: c.b.x, y: top, after: t };
    if (c.b.x >= gate) return 'gate';
  }
  return undefined;
}
/**
 * Where he comes down if the player lets go now: on the pavement, or `y` metres up on a lid. In the air the hic waits for his feet, so that is the landing after this one.
 * `bump`: he would hit something that hangs on the way.
 */
export function landing(body: Body, speed: Speed, live: readonly Live[] = []): { x: number; y?: number; bump: boolean } {
  const c = new Copy(body, live, speed);
  let out = c.letGo(), bump = false;
  for (;;) {
    const s = c.step();
    bump ||= s.bump;
    if (out && s.down) return { x: s.x, y: s.top, bump };
    out ||= !!s.hic;
  }
}

export function marksOf(run: Run): Mark[] {
  const { body: b, street, visit } = run, out: Mark[] = [];
  for (const q of run.live) if (q.id === 'cone' && q.caught !== undefined && q.caught < CONE.puff) out.push({ kind: 'coneX', x: q.x + q.w / 2, strength: q.act });
  if (run.fallen) return run.hicX === undefined ? out : [...out, { kind: 'x', x: run.hicX, y: run.hicY, strength: 1 }]; // where it went wrong
  if (visit && visit.since === undefined && visit.wrong !== undefined) return out; // no hiccups, no x
  if (visit && visit.since === undefined) return [...out, { kind: 'x', x: doormatOf(visit.door), strength: 1 }];
  const over = visit && passing(visit) ? visit.door + HOUSE.landing : -Infinity; // on his way over the house he goes at her pace, as far as the landing
  const speed: Speed = x => (visit && x < over ? visitSpeed(visit, x, 0) : street.speed(x)), door = street.at(Math.max(b.x, over)).door, sleepy = b.water > 0;
  if (b.waiting || b.holding) {
    const next = nextHic(b, speed, HIC.limitWater + 1 + HOUSE.flight, gateOf(door), run.live);
    if (next) out.push({ kind: 'x', ...(next === 'gate' ? { x: doormatOf(door) } : { x: next.x, y: next.y }), strength: 1, sleepy });
    if (b.holding) {
      const { x, y, bump } = landing(b, speed, run.live);
      out.push({ kind: 'o', x, y, strength: 1, bump: bump || undefined, big: b.hold >= HIC.bigFrom || undefined });
    }
    return out;
  }
  const next = nextHic(b, speed, HIC.markFrom, gateOf(door), run.live);
  if (next === 'gate') out.push({ kind: 'x', x: doormatOf(door), strength: 1 });
  else if (next) out.push({ kind: 'x', x: next.x, y: next.y, strength: clamp(1.25 - next.after / HIC.markFrom), sleepy });
  return out;
}
