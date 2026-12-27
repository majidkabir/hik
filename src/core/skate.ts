// Version 1.4: the skateboard. It never ends a walk. Come down on it and he rides it forwards, and his hiccups rest; walk into it and he rides anyway, backwards, and they do not.
// The same few lines are used by the walk (step.ts) and by the copy of him that looks ahead for the x and the o (marks.ts), so that those cannot lie.
import type { Body } from './body';
import type { Live } from './live';
import { BODY, SKATE, STEP } from './tuning';

/** t: seconds on it. back: he walked into it. n: what it has bowled over. q: the board. */
export interface Ride { t: number; back: boolean; n: number; q: Live }

/** Is he getting on this board now? His feet are on the pavement and reach it. */
export const boards = (q: Live, b: Body): boolean => q.id === 'skateboard' && !q.harmless && !q.away && !b.flying && !b.bed && b.y <= 0 && b.x + BODY.half > q.x && b.x - BODY.half < q.x + q.w;
/** He came down on it, or as good as: then he stands the right way round. */
export const getOn = (q: Live, b: Body): Ride => { q.passed = true; q.act = 1; return { t: 0, back: b.sinceLand > SKATE.landed, n: 0, q }; };
/** While it carries him, a hiccup of his own cannot come, if he stands the right way round. */
export const rests = (ride: Ride | undefined): boolean => !!ride && !ride.back;
/** Kerbs do not count, and bins and cones go over. */
export const rollsOver = (ride: Ride | undefined, q: Live): boolean => !!ride && (SKATE.ignores.includes(q.id) || SKATE.bowls.includes(q.id));
/** It goes with him. */
export function carry(ride: Ride, b: Body): boolean {
  ride.t += STEP; ride.q.x = b.x - ride.q.w / 2;
  return ride.t < SKATE.ride - 1e-9;
}
/** He is off it: it rolls on by itself and is nobody's business. If he rode it the right way round to the end, he is rested: his next hiccup is a whole wait away. */
export function getOff(ride: Ride, b: Body, hopped: boolean): void {
  ride.q.harmless = true; ride.q.caught = 0;
  if (!hopped && !ride.back) b.clock = 0;
}
