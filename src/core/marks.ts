// x and o. Nothing is estimated: a copy of Hik walks ahead with the same code, and we look where he hics and lands.
import type { Mark } from '../contract';
import { heldUp, bark, joinIn, goToBed, letOut, onDrum, release, shake, stepBody, throwHigh, throwOn, weighed, type Body, type Hic } from './body';
import { clamp } from './physics';
import { catches, drums, hear, lidUnder, middleOf, sneezes, stepThings, touch, type Live } from './live';
import type { Run } from './run';
import { boards, getsIn, inTrolley, onSofa, rideLeft, sitDown, sitsOn, under, type Ride } from './skate';
import { hushed, windAt } from './far-d';
import { wheelsAt } from './band-h';
import { bedDown, beds, lifted, runsOff, steamed, swings, swingOff, paceIn, splashes, yawns } from './far';
import { echoes, grabs, lift, takesBags, takesRoad } from './far-c';
import { popsUp } from './far-g';
import { doesF, takenUp } from './far-f';
import { hangs } from './things';
import { BODY, CONE, HAMMOCK, HIC, HOUSE, LID, SKATE, SOFT, STEAM, STEP, UNDERPASS, SOFA, TROLLEY } from './tuning';
import { calms, treads } from './far-i';
import { doormatOf, gateOf, passing, visitSpeed } from './visit';

type Speed = (x: number) => number;
export interface Ahead { x: number; y?: number; after: number } // y: on a lid

/** A copy of him and of everything he could come down on or bump into. It goes on with the same code as the real ones, in the same order. */
class Copy {
  private readonly near: Live[];
  private readonly pollen: Live[] = []; // band B: flower beds that will throw him back
  private ride?: { left: number; back: boolean; cart?: boolean; sofa?: Live }; // version 1.4: the skateboard under him, or the one he is about to get on. cart: it is a shopping trolley, and he sits in it
  constructor(readonly b: Body, live: readonly Live[], private readonly speed: Speed, ride?: Ride) {
    this.b = { ...b, bed: b.bed && { ...b.bed }, lying: b.lying && { ...b.lying }, over: b.over && { ...b.over }, castle: b.castle && { ...b.castle }, inside: b.inside && { ...b.inside }, spun: b.spun && { ...b.spun }, drum: b.drum && { ...b.drum } }; this.near = live.filter(q => !q.harmless && !q.away && (LID.ids.includes(q.id) || q.id === 'kerb' || q.id === 'skateboard' || q.id === 'trolley' || q.id === 'seesaw' || q.id === 'sofa' || q.id === 'dog' || q.id === 'trampoline' || q.id === 'swing' || q.id === 'gnomes' || q.id === 'drum' || SOFT.includes(q.id) || (hangs(q) && q.id !== 'kite'))).map(q => ({ ...q })); /* a kite string is stepped over, and that is not reckoned here */ this.pollen = live.filter(q => q.id === 'flowers' && q.caught === undefined && !q.away).map(q => ({ ...q }));
    if (ride) { this.ride = { left: rideLeft(ride), back: ride.back, cart: inTrolley(ride), sofa: onSofa(ride) ? this.near.find(q => q.key === ride.q.key) ?? { ...ride.q } : undefined }; for (const q of this.near) if (q.key === ride.q.key) q.harmless = true; }
  }
  private comeOut(hic: Hic): boolean { if (heldUp(this.b, hic)) return false; hic = weighed(this.b, hic); this.ride = undefined; if (steamed(this.near, this.b)) hic = { ...hic, height: STEAM.high }; letOut(this.b, hic); takenUp(this.near, this.b); this.heard(hic); return true; }
  private heard(hic: Hic, lid?: Live): void { if (hic.how !== 'echo' && echoes(this.near, this.b.x)) this.b.echo = UNDERPASS.after; for (const q of this.near) if (catches(q, lid, hic.plain)) hear(q, this.b.x + BODY.half, quiet, hic.height); }
  /** He lets go. True if it comes out now, false if it waits for his feet. */
  letGo(): boolean {
    const hic = release(this.b);
    return !!hic && this.comeOut(hic);
  }
  /** One step. `down`: his feet are on something again. `top`: how high that is, if it is a lid. */
  step(): { hic?: Hic; down: boolean; x: number; top?: number; bump: boolean } {
    const { b, near } = this, flew = b.flying, wants = (hushed(near, b), stepBody(b, this.speed(b.x) * paceIn(near, b), !(this.ride && !this.ride.back))), down = flew && !b.flying;
    for (const q of this.pollen) sneezes(q, b);
    b.wheels = wheelsAt(near, b.x) || undefined; b.wind = windAt(near, b.x); // band C: a hiccup in there throws him less
    const hic = wants && this.comeOut(wants) ? wants : undefined; // band I: chewing gum holds it up
    stepThings(near, b.x + BODY.half, quiet);
    const woof = near.some(q => q.id === 'dog' && q.caught === 0) ? bark(b) : undefined; // a dog will set it off, there
    const both = near.some(q => q.id === 'otherhik' && q.caught === 0) ? joinIn(b) : undefined; // and so will another Hik
    if (both) { this.comeOut(both); return { hic: both, down, x: b.x, bump: false }; }
    if (woof) { this.comeOut(woof); return { hic: woof, down, x: b.x, bump: false }; }
    for (const q of near) { calms(q, b); treads(q, b); const bed = beds(q, b); if (bed) bedDown(q, b, bed); splashes(q, b); yawns(q, b); takesBags(q, b); takesRoad(q, b); popsUp(q, b); if (grabs(q, b)) { b.floats = true; q.gone = true; } lifted(q, b); }
    doesF(near, b, quiet);
    const board = this.ride ? undefined : near.find(q => boards(q, b));
    if (board) { board.harmless = true; this.ride = { left: SKATE.ride, back: b.sinceLand > SKATE.landed }; }
    const cart = this.ride ? undefined : near.find(q => getsIn(q, b)); // he will come down in a trolley, and sit
    if (cart) { cart.harmless = true; sitDown(b); this.ride = { left: TROLLEY.ride, back: false, cart: true }; return { down: true, x: b.x, bump: false }; }
    const seat = this.ride ? undefined : near.find(q => sitsOn(q, b)); // or on a sofa, which carries him and then throws him on
    if (seat) { seat.harmless = true; sitDown(b); this.ride = { left: SOFA.carry, back: false, sofa: seat }; return { down: true, x: b.x, top: seat.hi, bump: false }; }
    if (this.ride?.sofa && !b.flying && this.ride.left - STEP <= 1e-9) { const top = this.ride.sofa.hi, thrown = throwOn(b, top); this.ride = undefined; if (thrown) this.heard(thrown); return { hic: thrown, down: true, x: b.x, top, bump: false }; }
    const ramp = near.find(q => runsOff(q, b)); if (ramp) { ramp.harmless = true; const thrown = throwOn(b, ramp.hi); if (thrown) this.heard(thrown, ramp); return { hic: thrown, down: true, x: b.x, top: ramp.hi, bump: false }; }
    const drum = b.drum ? undefined : near.find(q => drums(q, b)); if (drum) { drum.harmless = true; onDrum(b, drum.x, drum.hi); return { hic, down: true, x: b.x, top: drum.hi, bump: false }; } // band H
    const swing = near.find(q => swings(q, b)); if (swing) { swingOff(swing, b); return { down: true, x: b.x, top: swing.hi, bump: false }; } // it will throw him on
    const kerb = near.find(q => q.id === 'kerb' && touch(q, b) === 'body');
    if (kerb) { kerb.harmless = true; if (!kerb.gift && !this.ride) shake(b); if (this.ride?.cart && !under(near, b)) this.ride.left = 0; } // a kerb puts him out of a trolley
    if (this.ride && (((this.ride.left -= STEP) <= 1e-9 && !(this.ride.cart && under(near, b))) || b.flying)) { if (!this.ride.back && !b.flying) b.clock = 0; this.ride = undefined; } // rested
    const lid = lidUnder(near, b), bump = b.flying && near.some(q => hangs(q) && touch(q, b) === 'body');
    if (!lid) return { hic, down, x: b.x, bump };
    if (lid.id === 'hammock') { const x = middleOf(lid); goToBed(b, x); lid.harmless = true; return { down: true, x, top: HAMMOCK.y, bump }; }
    if (lid.id === 'trampoline') { throwHigh(b, lid.hi); lid.harmless = true; return { down: true, x: b.x, top: lid.hi, bump }; }
    const top = lid.hi + lid.y, thrown = throwOn(b, top);
    lid.harmless = true;
    if (thrown) this.heard(thrown, lid);
    return { hic: thrown, down: true, x: b.x, top, bump };
  }
}
const quiet = (): void => {};
/** Band C: on a scaffold the mark is on the deck. */
const high = (b: Body, top?: number): number | undefined => (lift(b, b.x) ? lift(b, b.x) + (top ?? 0) : top);

/** Where and when the next hic comes out if the player changes nothing. It may be on a lid. */
export function nextHic(body: Body, speed: Speed, within: number, gate = Infinity, live: readonly Live[] = [], ride?: Ride): Ahead | 'gate' | undefined {
  const c = new Copy(body, live, speed, ride);
  for (let t = STEP; t <= within; t += STEP) {
    const { hic, top } = c.step();
    if (hic) return { x: c.b.x, y: high(c.b, top), after: t };
    if (c.b.x >= gate) return 'gate';
  }
  return undefined;
}
/**
 * Where he comes down if the player lets go now: on the pavement, or `y` metres up on a lid. In the air the hic waits for his feet, so that is the landing after this one.
 * `bump`: he would hit something that hangs on the way.
 */
export function landing(body: Body, speed: Speed, live: readonly Live[] = [], ride?: Ride): { x: number; y?: number; bump: boolean } {
  const c = new Copy(body, live, speed, ride);
  let out = c.letGo(), bump = false;
  for (;;) {
    const s = c.step();
    bump ||= s.bump;
    if (out && s.down) return { x: s.x, y: high(c.b, s.top), bump };
    out ||= !!s.hic;
  }
}

/**
 * Seconds for which an answer of nextHic() is believed. He does what was foretold as long as nothing happens to him, so it only has to be asked again when something has.
 * 0, as on a phone: it is asked for every picture. On a watch that was a quarter of all its work, and of its battery (watch/src/main.ts).
 */
export const believe = { for: 0 };
interface Told { as: string; t: number; next: Ahead | 'gate' | undefined }
const told = new WeakMap<Run, Told>();
function foretold(run: Run, ask: () => Ahead | 'gate' | undefined): Ahead | 'gate' | undefined {
  if (!believe.for) return ask(); const { body: b, t, ride, visit } = run, was = told.get(run);
  const as = [b.holding, b.waiting, b.flying, b.water > 0, b.cured > 0, !!b.calm, b.afters, !!b.lying, !!b.bed, !!b.yawn, !!b.gum, b.floats, !!b.inside, ride?.q.key, visit?.door, run.live.length, run.live.at(-1)?.key].join();
  if (was && was.as === as && t >= was.t && t - was.t < believe.for) { const { next } = was; if (typeof next !== 'object') return next; const after = next.after - (t - was.t); if (after > 0) return { ...next, after }; }
  const next = ask(); told.set(run, { as, t, next }); return next;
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
    const next = foretold(run, () => nextHic(b, speed, HIC.limitWater + 1 + HOUSE.flight, gateOf(door), run.live, run.ride));
    if (next) out.push({ kind: 'x', ...(next === 'gate' ? { x: doormatOf(door) } : { x: next.x, y: next.y }), strength: 1, sleepy });
    if (b.holding) {
      const { x, y, bump } = landing(b, speed, run.live, run.ride);
      out.push({ kind: 'o', x, y, strength: 1, bump: bump || undefined, big: b.hold >= HIC.bigFrom || undefined });
    }
    return out;
  }
  const next = foretold(run, () => nextHic(b, speed, HIC.markFrom, gateOf(door), run.live, run.ride));
  if (next === 'gate') out.push({ kind: 'x', x: doormatOf(door), strength: 1 });
  else if (next) out.push({ kind: 'x', x: next.x, y: next.y, strength: clamp(1.25 - next.after / HIC.markFrom), sleepy });
  return out;
}
