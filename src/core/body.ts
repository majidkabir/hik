// Hik and his hiccup, and nothing else. Marks, solver and game all use these same functions, so x and o cannot lie.
import type { GameEvent, NearlyId } from '../contract';
import { square } from './exact';
import { bounceOn, floatOn, pop, spinBack, tapOn } from './far-f';
import { airTime, clamp, hicHeight, lerp, ownEvery, smooth, upSpeed } from './physics';
import { GUM, ALARM, BAGS, BALLOONS, BODY, FEATHER, DRUM, HAMMOCK, HIC, LID, MATTRESS, NEARLY, PACE, PUDDLE, SCAFFOLD, SPRINGS, STEP, TRAMPOLINE, UNDERPASS, WATER } from './tuning';

/** Band C: how high one of his own comes out now. Twice as high while a car alarm is going. */
const own = (b: Body, height: number): number => (b.loud ? height * ALARM.times : height);

/** A gag that takes him from where he was to behind the thing. `over`, `top`: where the middle of it is. */
export interface Ride { id: NearlyId; time: number; x: number; y: number; to: number; over: number; top: number }

export interface Body {
  x: number; y: number; vy: number;
  flying: boolean; airT: number; airFor: number; y0: number; v0: number; g: number;
  holding: boolean; hold: number; limit: number;
  waiting: number;        // height of a hic that was let go in the air, 0 = none
  clock: number;          // seconds on the ground since he landed
  head: number;           // what the clock starts from at the next landing
  afters: number;         // aftershocks still to come
  slipped: boolean;       // the last hic escaped by itself
  bed?: { t: number; x: number; y: number; to: number }; // he lies in a hammock: seconds, where he came in, and where he lies
  lying?: { t: number; from: number; to: number; y: number; soft: boolean; washes?: number }; // version 1.5: he lies on a mattress: seconds, where he came in and where he lies, how high, and whether he came down on it
  yawn?: number;          // version 1.5: seconds for which he still yawns, and cannot hiccup at all
  taps?: number;          // band C: how often he has let go where no hiccup can come out. On the stairs that is a small one, and a note
  slide?: number;         // version 1.5: metres that he still slides, out of a puddle
  road?: { at: 'up' | 'low'; from: number; to: number; cars?: { h0?: number; t0: number } }; // band C: he is on a scaffold, or under it. His height is counted from whatever he walks on. cars: band H, it is the parked cars; h0, t0: for the flight that brought him up there, what his height was counted from when it became theirs, and when that was
  laden?: number;         // band C: he carries a neighbour's shopping as far as this, and his hiccups are half as high
  echo?: number;          // band C: seconds until his last hic comes back
  floats?: boolean;       // band C: he has balloons in his hand, and comes down so much slower
  loud?: number;          // band C: seconds for which a car alarm still doubles his own hiccups
  castle?: { x: number; taps: number; tap: number; hits: number; out?: boolean }; // band F: he is on a bouncy castle: where it begins, how often he has tapped, seconds since the last tap that has not counted yet, how often he has come down on it; out: it has thrown him out
  inside?: { key: number; tap?: boolean }; // he is in a revolving door, this one; a finger has come down
  spun?: { t: number; from: number; to: number }; // and it has put him out at the wrong side: he is on his way back
  springs?: number; sprung?: boolean; // spring shoes, for so many seconds yet; he is in the bounce that they add to a landing
  ticks?: number;         // a feather has tickled him: so many small ones still to come
  float?: number;         // band F: he is in a soap bubble, and has been going up for so many seconds
  nearly?: Ride;          // something funny is being done to him
  over?: { t: number; to: number }; // he walks on nothing, and has not noticed: seconds, and where there is pavement again
  gum?: boolean;          // band I: chewing gum under his shoe: his next hiccup starts late
  late?: number;          // seconds until it does, on a string
  lateHic?: Hic;          // and which one it was
  calm?: number;          // band I: seconds for which none of his own comes: an owl has scared them out of him, or it is too cold
  cold?: boolean;         // and after a cold corner two come at once
  pair?: boolean;         // the first of those two is on its way: when his feet touch, the second follows
  duck: number;           // 0 standing, 1 knees bent
  drum?: { x: number; hi: number; next: number; from: number; level: number; t: number; left: number; tap?: boolean; off?: boolean; free?: boolean }; // band H: he is on a big drum: where it begins, which star is next, where the last bounce began, beats that he was on, seconds since the last beat and until the next; and whether a finger was on that one, or beside it. free: nobody touched before the last one, so a moment after it still counts
  wheels?: boolean;       // band H: he has roller skates on, and cannot bend his knees
  wind?: number;          // band C: what is left of a hiccup in a leaf blower's wind, 0..1. Not there: there is none
  water: number; cured: number; // seconds left
  sinceHic: number; sinceLand: number; sinceHeld: number;
}
export interface Hic { how: Extract<GameEvent, { type: 'hic' }>['how']; height: number; plain?: boolean } // plain: a lid threw him, he had nothing to do with it

export const createBody = (x: number): Body => ({
  x, y: 0, vy: 0, flying: false, airT: 0, airFor: 0, y0: 0, v0: 0, g: HIC.gravity,
  holding: false, hold: 0, limit: HIC.limit, waiting: 0, clock: 0, head: 0, afters: 0, slipped: false, duck: 0,
  water: 0, cured: 0, sinceHic: 99, sinceLand: 99, sinceHeld: 99,
});
export const hitHeight = (b: Body): number => BODY.stand - (BODY.stand - BODY.held) * b.duck;

/** A finger comes down. A hic that was waiting to land, or an aftershock, is swallowed again. */
export function press(b: Body): boolean {
  if (b.float !== undefined) { pop(b); return false; }
  if (b.castle && !b.castle.out) { tapOn(b.castle, b.airT); return false; }
  if (b.inside) { b.inside.tap = true; return false; }
  b.ticks = undefined;
  if (b.holding || b.cured > 0) return false;
  if (b.drum) onBeat(b.drum);
  b.holding = true; b.hold = 0; b.waiting = 0; b.echo = undefined; b.pair = undefined;
  b.limit = b.water > 0 ? HIC.limitWater : HIC.limit;
  if (b.afters > 0) b.afters--;
  return true;
}

/** The finger goes up. On the ground the hic comes out now; in the air it waits for his feet. */
export function release(b: Body): Hic | undefined {
  if (!b.holding) return undefined;
  b.holding = false; if (b.late !== undefined) return undefined; // the one before is still on its string
  const height = hicHeight(b.hold);
  if (b.drum) { b.waiting = 0; return undefined; }
  if (b.yawn) { b.taps = (b.taps ?? 0) + 1; return undefined; } // it comes out as a yawn
  if (b.flying) { b.waiting = height; return undefined; }
  return { how: 'let', height };
}

export function drink(b: Body): void {
  b.water = WATER.lasts; b.clock = 0;
  if (b.holding) b.limit = HIC.limitWater;
}

/** Throw him: up `height` metres from the ground. */
export function launch(b: Body, height: number): void {
  fly(b, 0, upSpeed(height), HIC.gravity, airTime(height));
}
export function fly(b: Body, y0: number, v0: number, g: number, time: number): void {
  if (b.road?.cars) b.road = { ...b.road, cars: { t0: 0 } };
  b.floats = undefined; b.flying = true; b.airT = 0; b.airFor = time; b.y0 = y0; b.v0 = v0; b.g = g; b.y = y0; b.vy = v0;
}
/** Band C: what is left of a hiccup with a bag in each hand, or with a deck right over his hat. */
export function weighed(b: Body, hic: Hic): Hic {
  const height = Math.min(hic.height * (b.laden === undefined ? 1 : BAGS.part), b.road?.at === 'low' && !b.road.cars ? SCAFFOLD.under : Infinity);
  return height === hic.height ? hic : { ...hic, height };
}
/** Band I: with chewing gum under his shoe it does not come out yet. True if it is held up. */
export function heldUp(b: Body, hic: Hic): boolean {
  if (!b.gum || b.flying) return false;
  b.gum = undefined; b.late = GUM.late; b.lateHic = hic; if (hic.how === 'slip') b.holding = false; return true;
}
export function letOut(b: Body, hic: Hic): void {
  b.slipped = hic.how === 'slip';
  if (hic.how === 'slip') { b.afters = HIC.afters; b.holding = false; }
  if (hic.how === 'after') b.afters--;
  b.waiting = b.pair ? HIC.low : 0; b.pair = undefined; b.clock = 0; b.sinceHic = 0; b.over = undefined;
  launch(b, hic.height * (b.wind ?? 1));
}

/**
 * He comes down on something `top` metres high and it throws him on. A hic that was waiting for his feet comes out here, as if it were the pavement.
 * With a finger down he only bobs, and goes on holding: then nothing comes out, and nobody hears it.
 */
export function throwOn(b: Body, top: number): Hic | undefined {
  const plain = !b.waiting, height = b.holding ? LID.held : b.waiting * (b.laden === undefined ? 1 : BAGS.part) || LID.plain, up = upSpeed(height);
  b.waiting = 0; b.pair = undefined; b.afters = 0; b.head = 0; b.slipped = false;
  fly(b, top, up, HIC.gravity, (up + Math.sqrt(up * up + 2 * HIC.gravity * top)) / HIC.gravity);
  if (b.holding) return undefined;
  b.sinceHic = 0;
  return { how: 'let', height, plain };
}
/** Band C: a trampoline throws him, from `top` metres up. It is not a hiccup, and nothing that he does with his thumb changes it: what was waiting for his feet is gone, a finger that is down stays down. */
export function throwHigh(b: Body, top: number): void {
  const up = upSpeed(TRAMPOLINE.throws);
  b.waiting = 0; b.pair = undefined; b.afters = 0; b.head = 0; b.slipped = false;
  fly(b, top, up, HIC.gravity, (up + Math.sqrt(up * up + 2 * HIC.gravity * top)) / HIC.gravity);
}
/** Band H: he comes down on a big drum. From here on it carries him, and nothing comes out of him until it has thrown him on. */
export function onDrum(b: Body, x: number, hi: number): void {
  const first = DRUM.stars.findIndex(s => x + s > b.x + 0.05), next = first < 0 ? DRUM.stars.length - 1 : first, left = (x + DRUM.stars[next]! - b.x) / (PACE.slow + PACE.gain) / DRUM.pace;
  b.drum = { x, hi, next, from: b.x, level: 0, t: 0, left, tap: (b.holding && b.hold + left <= DRUM.early) || undefined }; b.flying = true; b.y = hi; b.vy = 0; b.y0 = hi; b.v0 = 0; b.airT = 0; b.airFor = 1; b.waiting = 0; b.afters = 0; b.echo = undefined; b.head = 0; b.slipped = false;
}
/** A finger comes down on it: on the beat, or beside it. */
function onBeat(d: NonNullable<Body['drum']>): void {
  if (d.left <= DRUM.early) { if (d.tap) d.off = true; else if (!d.off) d.tap = true; } else if (d.t <= DRUM.late && d.free) { d.free = undefined; d.level++; } else d.off = true;
}
/** From star to star. The last one throws him on. */
function stepDrum(b: Body, speed: number): void {
  const d = b.drum!, star = d.x + DRUM.stars[d.next]!, u = clamp((b.x - d.from) / Math.max(0.01, star - d.from)), top = DRUM.low + DRUM.more * d.level;
  d.t += STEP; d.left = (star - b.x) / speed; b.airT = u; b.airFor = 1; b.y = d.hi + 4 * u * (1 - u) * top; b.vy = 1 - 2 * u;
  if (b.x < star) return;
  if (d.tap && !d.off) d.level++;
  d.free = !d.tap && !d.off; d.tap = d.off = undefined; d.from = b.x; d.t = 0; d.next++; d.left = 9;
  if (d.next < DRUM.stars.length) return;
  const up = upSpeed(DRUM.throws[d.level]!); b.drum = undefined;
  fly(b, d.hi, up, HIC.gravity, (up + Math.sqrt(up * up + 2 * HIC.gravity * d.hi)) / HIC.gravity);
}
/** He comes down beside Preben. Nothing comes out, and nobody wakes. */
export function goToBed(b: Body, middle: number): void {
  b.bed = { t: 0, x: b.x, y: b.y, to: middle }; b.vy = 0; b.afters = 0; b.head = 0; b.slipped = false;
}
/** Version 1.5: he has caught a yawn. Whatever he had in him is gone, and nothing new comes for so long. */
export function catchYawn(b: Body, lasts: number): void { b.yawn = lasts; b.echo = undefined; b.waiting = 0; b.afters = 0; b.hold = 0; b.slipped = false; }
/** Version 1.5: he lies down on a mattress, at `to`. For as long as he lies he counts as in the air: nothing comes out, and a hic that he lets go waits for his feet. */
export function lieDown(b: Body, to: number, top: number, soft: boolean): void {
  b.lying = { t: 0, from: b.x, to, y: top - MATTRESS.sinks, soft }; b.flying = true; b.airT = 0; b.airFor = MATTRESS.lies; b.y0 = b.y; b.v0 = 0; b.vy = 0; b.afters = 0; b.head = 0; b.slipped = false;
}
/** Band G: the street sweeper has him for so many seconds. As on a mattress he counts as in the air. */
export function wash(b: Body, to: number, high: number, washes: number): void { lieDown(b, to, 0, false); b.lying!.washes = washes; b.lying!.y = high; b.airFor = washes; b.holding = false; b.waiting = 0; }
/** And gets up. Soft: his next own hic is skipped, so the one after is two waits away. */
function stepLying(b: Body): Hic | undefined {
  const l = b.lying!;
  l.t += STEP; b.airT = l.t;
  if (l.washes !== undefined) { b.x = lerp(l.from, l.to, smooth(l.t / l.washes)); b.y = l.y * Math.min(smooth(l.t / 0.3), smooth((l.washes - l.t) / 0.2)); if (l.t < l.washes - 1e-9) return undefined; }
  else b.x = lerp(l.from, l.to, smooth(l.t / MATTRESS.falls)); if (l.washes === undefined) b.y = lerp(b.y0, l.y, smooth(l.t / MATTRESS.falls));
  if (l.t < (l.washes ?? MATTRESS.lies) - 1e-9) return undefined;
  b.lying = undefined; b.flying = false; b.y = 0; b.vy = 0; b.sinceLand = 0; b.clock = l.soft ? -ownEvery(b.x) : 0;
  const height = b.waiting; b.waiting = 0;
  return height ? { how: 'let', height } : undefined;
}
/** He nearly got over it. From here on it is done to him: what he had in him is knocked out, a finger that is down stays down. */
export function carryOver(b: Body, ride: Ride): void {
  b.nearly = ride; b.flying = true; b.airT = 0; b.airFor = ride.time; b.vy = 0; b.y0 = Math.max(ride.y, ride.top); b.v0 = 0;
  b.waiting = 0; b.pair = undefined; b.afters = 0; b.head = 0; b.slipped = false;
}
function rideAt({ id, time, x, y, to, over, top }: Ride, t: number): [x: number, y: number] {
  const k = clamp(t / time), part = (a: number, b: number): number => smooth((k - a) / (b - a));
  if (id === 'duckling') return [lerp(lerp(x, over, part(0, 0.3)), to, part(0.5, 1)), lerp(lerp(y, top, part(0, 0.25)), 0, part(0.72, 1))];
  if (id === 'waltz') return [lerp(x, to, part(0.1, 0.9)), lerp(y, 0, part(0, 0.2))];
  const { on, head } = NEARLY.belly; // first over the edge, then down it, then a roll
  return [lerp(lerp(x, over, part(0, 0.18)), to, 0.72 * part(on - 0.04, on + 0.15) + 0.28 * part(0.78, 1)), lerp(lerp(lerp(y, top, part(0, 0.12)), head, part(on + 0.05, 0.8)), 0, part(0.8, 0.94))];
}
function stepInBed(b: Body): void {
  const bed = b.bed!;
  bed.t += STEP;
  b.x = lerp(bed.x, bed.to, smooth(bed.t / HAMMOCK.time)); b.y = lerp(bed.y, HAMMOCK.y, smooth(bed.t / HAMMOCK.settles));
  if (bed.t < HAMMOCK.time) return;
  const up = upSpeed(HAMMOCK.throws);
  b.bed = undefined;
  fly(b, HAMMOCK.y, up, HIC.gravity, (up + Math.sqrt(up * up + 2 * HIC.gravity * HAMMOCK.y)) / HIC.gravity);
}
/** He trips. It shakes one loose: his own hic comes a second later, unless he is holding it, or cannot have any. */
export function shake(b: Body): void {
  if (b.holding || b.waiting || b.water > 0 || b.cured > 0 || b.yawn || b.calm) return;
  b.afters = Math.max(1, b.afters); b.clock = 0;
}

/** Version 1.4: a dog barks. Unless he is holding it in, or cannot have any, his hic comes out now; in the air it waits for his feet (and a touch before then swallows it, like any other). */
export function bark(b: Body): Hic | undefined {
  if (b.holding || b.cured > 0 || b.bed || b.lying || b.nearly || b.yawn) return undefined;
  if (b.flying) { b.waiting ||= own(b, HIC.low); return undefined; }
  return { how: 'own', height: own(b, HIC.low) };
}

/** Seconds until his feet touch. (On a big drum the pace has to say: bot.ts.) */
export function untilDown(b: Body): number {
  const left = b.airFor - b.airT, up = b.floats ? Math.max(0, b.v0 / b.g - b.airT) : left;
  return up + (left - up) * BALLOONS.slower;
}
/** Band D: he meets another Hik, and they hiccup together. On his feet: a small one, or as high as he has loaded if he was holding it in. In the air he is at it already. */
export function joinIn(b: Body): Hic | undefined {
  if (b.flying || b.cured > 0 || b.bed || b.lying || b.nearly || b.yawn) return undefined;
  return b.holding ? release(b) : { how: 'own', height: HIC.low };
}

/** The highest point of the flight he is in. */
export const topOf = (b: Body): number => b.y0 + (b.g ? square(b.v0) / (2 * b.g) : 0) || Number.MIN_VALUE;

/** Drops everything he was holding in or had waiting. */
export function forget(b: Body): void { b.echo = undefined; b.pair = undefined; b.calm = undefined; b.cold = undefined; b.gum = b.late = b.lateHic = undefined; b.holding = false; b.waiting = 0; b.afters = 0; b.clock = 0; b.slipped = false; }

/** Band I: the calm goes by. When a cold one is over, two are due: true if the first comes out in this step; in the air it waits for his feet, and with a finger down there are none. */
function thaws(b: Body, ownHics: boolean): boolean {
  if (!b.calm) return false;
  if (!ownHics) { b.calm = undefined; b.cold = undefined; return false; } // his own gate
  if (b.calm > STEP * 1.5) { b.calm -= STEP; return false; }
  const two = b.cold && !b.holding && b.water <= 0 && b.cured <= 0 && !b.yawn && !b.bed && !b.lying && !b.nearly; b.calm = undefined; b.cold = undefined;
  if (!two) return false;
  b.pair = true; if (b.flying) b.waiting ||= HIC.low;
  return !b.flying;
}
/** One step. Returns the hic that wants out now, if there is one; the caller lets it out. */
export function stepBody(b: Body, speed: number, ownHics = true): Hic | undefined {
  if (b.over && ((b.over.t += STEP) && (b.flying || b.x >= b.over.to))) b.over = undefined;
  if (b.slide) { const d = b.flying || b.bed || b.nearly || b.lying ? b.slide : Math.min(b.slide, PUDDLE.slide / PUDDLE.time * STEP); b.slide -= d; if (!b.flying) b.x += d; if (b.slide < 1e-9) b.slide = undefined; } // in the air it is over
  if (!b.bed && !b.nearly && !b.lying && !b.spun) b.x += speed * STEP * (b.over ? NEARLY.look.slow : 1);
  b.sinceHic += STEP; b.sinceLand += STEP; b.sinceHeld = b.holding ? 0 : b.sinceHeld + STEP;
  b.duck = Math.min(1, Math.max(0, b.duck + (b.holding && !b.wheels ? STEP : -STEP) / BODY.duckTime));
  if (b.water > 0) b.water = Math.max(0, b.water - STEP);
  if (b.springs) b.springs = b.springs > STEP * 1.5 ? b.springs - STEP : undefined;
  if (b.yawn) b.yawn = b.yawn > STEP * 1.5 ? b.yawn - STEP : undefined;
  if (b.road && b.x >= b.road.to && !(b.road.cars && b.road.at === 'up' && b.flying)) b.road = undefined; // from the cars he comes down first
  if (b.laden !== undefined && b.x >= b.laden) b.laden = undefined;
  if (b.echo) b.echo = Math.max(1e-6, b.echo - STEP);
  if (b.loud) b.loud = b.loud > STEP * 1.5 ? b.loud - STEP : undefined;
  if (b.holding && !b.yawn) b.hold = b.flying ? Math.max(b.hold, Math.min(HIC.full, b.hold + STEP)) : b.hold + STEP;
  if (b.late !== undefined) { // it is on its way, whatever he does
    b.late -= STEP; b.clock = 0; if (b.late > STEP / 2) return undefined;
    const hic = b.lateHic; b.late = b.lateHic = undefined; return hic;
  }
  const two = thaws(b, ownHics);
  if (b.bed) { stepInBed(b); return undefined; }
  if (b.lying) return stepLying(b);
  if (b.float !== undefined) { floatOn(b); return undefined; }
  if (b.spun) { spinBack(b); return undefined; }
  if (b.drum) { stepDrum(b, speed); return undefined; }
  if (b.flying) {
    b.airT += b.floats && !b.nearly && b.airT >= b.v0 / b.g ? STEP / BALLOONS.slower : STEP; if (b.castle) b.castle.tap += STEP;
    if (b.nearly) { [b.x, b.y] = rideAt(b.nearly, b.airT); if (b.airT < b.airFor - 1e-9) return undefined; b.nearly = undefined; }
    if (b.airT < b.airFor - 1e-9) { b.y = b.y0 + b.airT * (b.v0 - b.g * b.airT / 2); b.vy = b.v0 - b.g * b.airT; return undefined; }
    if (b.castle && !b.castle.out) { bounceOn(b); return undefined; }
    b.castle = undefined;
    if (b.springs && !b.sprung && !b.waiting && b.cured <= 0) { b.sprung = true; b.head = 0; fly(b, 0, upSpeed(SPRINGS.high), HIC.gravity, airTime(SPRINGS.high)); return undefined; } // his shoes think that he should
    b.sprung = undefined;
    b.flying = false; b.floats = undefined; b.y = 0; b.vy = 0; b.clock = b.head; b.head = 0; b.sinceLand = 0;
    if (b.waiting && !b.yawn) return { how: 'let', height: b.waiting };
  }
  if (b.yawn) { b.waiting = 0; b.clock = 0; return undefined; } // not one, of any kind
  if (b.cured > 0) {
    b.cured -= STEP;
    if (b.cured > 0) return undefined;
    b.cured = 0;
    return { how: 'own', height: HIC.low };
  }
  if (b.holding) return b.hold >= b.limit ? { how: 'slip', height: HIC.slip } : undefined;
  if (two) return { how: 'own', height: HIC.low };
  if (b.calm) { b.clock = 0; b.afters = 0; return undefined; } // band I: not one by itself
  if (b.echo !== undefined && b.echo < STEP / 2 && ownHics) { b.echo = undefined; return { how: 'echo', height: UNDERPASS.height }; }
  if (b.ticks && b.sinceLand > 0) { b.ticks = b.ticks > 1 ? b.ticks - 1 : undefined; return { how: 'own', height: FEATHER.high }; }
  if (b.water > 0 || !ownHics || b.sinceLand === 0) return undefined;
  b.clock += STEP;
  if (b.clock < untilOwn(b)) return undefined;
  return b.afters > 0 ? { how: 'after', height: own(b, HIC.after) } : { how: 'own', height: own(b, HIC.low) };
}
/** Seconds between a landing and the hic that comes by itself. */
export const untilOwn = (b: Body): number => (b.afters > 0 ? HIC.afterEvery : ownEvery(b.x));
