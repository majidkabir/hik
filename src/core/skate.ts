// Version 1.4: the skateboard. It never ends a walk. Come down on it and he rides it forwards, and his hiccups rest; walk into it and he rides anyway, backwards, and they do not.
// The same few lines are used by the walk (step.ts) and by the copy of him that looks ahead for the x and the o (marks.ts), so that those cannot lie.
import type { Body } from './body';
import type { Live } from './live';
import { hangs } from './things';
import { BODY, LID, SKATE, SOFA, STEP, TROLLEY } from './tuning';

/** t: seconds on it. back: he walked into it. n: what it has bowled over. q: the board. */
export interface Ride { t: number; back: boolean; n: number; q: Live; dx?: number } // dx, on a sofa: how far from its middle he sits

/** Is he getting on this board now? His feet are on the pavement and reach it. */
export const boards = (q: Live, b: Body): boolean => q.id === 'skateboard' && !q.harmless && !q.away && !b.flying && !b.bed && b.y <= 0 && b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w;
/** He came down on it, or as good as: then he stands the right way round. */
export const getOn = (q: Live, b: Body): Ride => { q.passed = true; q.act = 1; return { t: 0, back: b.sinceLand > SKATE.landed, n: 0, q }; };
/** While it carries him, a hiccup of his own cannot come, if he stands the right way round. */
export const rests = (ride: Ride | undefined): boolean => !!ride && !ride.back;
/** Kerbs do not count, and bins and cones go over. */
export const rollsOver = (ride: Ride | undefined, q: Live): boolean => !!ride && (SKATE.ignores.includes(q.id) || SKATE.bowls.includes(q.id));
/** It goes with him. A trolley does not put him down under something that hangs. */
export function carry(ride: Ride, b: Body, live: readonly Live[] = []): boolean {
  ride.t += STEP; ride.q.x = b.x - ride.q.w / 2 - (ride.dx ?? 0);
  return ride.t < lasts(ride) - 1e-9 || (inTrolley(ride) && under(live, b));
}
// Band B, the shopping trolley: the same ride, sitting. He gets in from above, nothing that hangs can touch him, and a kerb puts him out.
/** Does he come down in this trolley now? On his way down, and anywhere on it: he is not particular. */
export const getsIn = (q: Live, b: Body): boolean => q.id === 'trolley' && !q.harmless && !q.away && b.flying && !b.nearly && !b.bed && b.vy < 0 && b.y < q.hi && b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w;
export const inTrolley = (ride: Ride | undefined): boolean => ride?.q.id === 'trolley';
const lasts = (ride: Ride): number => (inTrolley(ride) ? TROLLEY.ride : onSofa(ride) ? SOFA.carry : SKATE.ride);
/** Band B, the removal men's sofa: does he come down on it now? From above, on his way down. Whoever is too low for that has walked into it. */
export const sitsOn = (q: Live, b: Body): boolean => q.id === 'sofa' && !q.harmless && !q.away && b.flying && !b.nearly && !b.bed && b.vy < 0 && b.y < q.hi && b.y >= q.hi - LID.row && b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w;
export const onSofa = (ride: Ride | undefined): boolean => ride?.q.id === 'sofa';
/** Seconds that it still carries him, if nothing ends it sooner. */
export const rideLeft = (ride: Ride): number => lasts(ride) - ride.t;
/** He sits: his flight is over, and what he had let go in the air is swallowed. */
export function sitDown(b: Body): void { b.flying = false; b.y = 0; b.vy = 0; b.waiting = 0; b.afters = 0; b.clock = 0; b.head = 0; b.sinceLand = 0; b.slipped = false; }
/** Is something that hangs over him, or less than `clear` metres in front of him? */
export const under = (live: readonly Live[], b: Body): boolean => live.some(q => hangs(q) && !q.harmless && !q.away && q.x - TROLLEY.clear < b.x + BODY.half && q.x + q.w > b.x - BODY.half);
/** He is off it: it rolls on by itself and is nobody's business. If he rode it the right way round to the end, he is rested: his next hiccup is a whole wait away. */
export function getOff(ride: Ride, b: Body, hopped: boolean): void {
  ride.q.harmless = true; ride.q.caught = 0;
  if (!hopped && !ride.back) b.clock = 0;
}
