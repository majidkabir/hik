// Band H, from 3570 m: what the street knows about itself before anybody walks on it. Pure, for the generator, the pace, the way-finder, the walk and the x and the o alike. What the things do to him is in far-h.ts.
import type { ObstacleId } from '../contract';
import { DRUM, PACE, ROOFS, SKATES, WIND } from './tuning';

/** As much of a thing as is needed here. */
export interface Stood { id: ObstacleId; x: number; w?: number; tail?: boolean; away?: boolean; kinder?: boolean }
export type Blow = readonly [from: number, to: number, part: number];

/** Where the wind blows, and what is left of a hiccup there: first the one way, then the other. */
export const gusts = (q: Stood): Blow[] => { const parts = q.tail ? [WIND.tail, WIND.head] : [WIND.head, WIND.tail], turn = q.x + WIND.half + WIND.dead; return [[q.x, q.x + WIND.half, parts[0]!], [turn, turn + WIND.half, parts[1]!]]; };
export const WIND_LONG = 2 * WIND.half + WIND.dead;

/** A thing of this band that is a piece of street: how much of it, and what may stand in there. */
const STREETS: Partial<Record<ObstacleId, { long: number; made: ObstacleId[] }>> = { wind: { long: WIND_LONG, made: WIND.made }, skates: { long: SKATES.long, made: SKATES.made } };
export const longOf = (id: ObstacleId): number => STREETS[id]?.long ?? 0;
/** How many lots it has in the draw. What needs so much room has it only seldom, and would hardly ever come otherwise. */
export const oftener = (id: ObstacleId): number => (id in STREETS || id === 'film' ? 3 : 1);
/** What may stand at x, if that is in one of them, or a moment behind it. */
export function madeAt(things: readonly Stood[], x: number, after: number): ObstacleId[] | undefined {
  const q = things.find(t => t.id in STREETS && x > t.x - 1 && x < t.x + STREETS[t.id]!.long + after);
  return q && STREETS[q.id]!.made;
}
/** Where he is faster or slower than he walks, on foot and in the air, and how much. */
export const pacesOf = (things: readonly Stood[]): Blow[] => things.filter(q => !q.away).flatMap(q => (q.id === 'skates' ? [[q.x, q.x + SKATES.long, SKATES.fast]] : q.id === 'drum' ? [[q.x, q.x + DRUM.stars[2], DRUM.pace]] : []));
export const paceAt = (things: readonly Stood[], x: number): number => { for (const [a, b, k] of pacesOf(things)) if (x >= a && x < b) return k; return 1; };
/** Has he skates on there? */
export const wheelsAt = (things: readonly Stood[], x: number): boolean => things.some(q => q.id === 'skates' && !q.away && x >= q.x && x < q.x + SKATES.long);
/** The top of the parked cars, d metres along them, for his feet: bonnet, roof, boot, and over to the next one. (As src/art/further/roofs.ts draws them.) */
export function carsAt(d: number): number {
  const { long, cars, bonnet, roof } = ROOFS, whole = long * cars, x = ((d % long) + long) % long, up = (a: number, b: number, k: number): number => a + (b - a) * Math.max(0, Math.min(1, k));
  if (d < 0 || d >= whole) return 0;
  if (d > whole - 0.25) return up(bonnet, 0, (d - whole + 0.25) / 0.25);
  return x < 1.1 ? bonnet : x < 1.35 ? up(bonnet, roof, (x - 1.1) / 0.25) : x < 2.9 ? roof : up(roof, bonnet, (x - 2.9) / 0.2);
}
/** In the air over them he goes from the one height to the other, and not over every bonnet on the way. `h0`: what the height was counted from when he took off, or when he came over the first car, `t0` seconds into the flight. */
export function overCars(d: number, h0: number | undefined, t0: number, airT: number, airFor: number): number {
  const v = PACE.slow + PACE.gain, to = carsAt(d + v * (airFor - airT)), k = airFor > t0 ? Math.max(0, Math.min(1, (airT - t0) / (airFor - t0))) : 1, from = h0 ?? carsAt(d - v * (airT - t0));
  return from + (to - from) * k;
}
/** A hop so high that began so long ago: does it bring him down on the first bonnet? And if it does, how long after it began. */
export function ontoCars(height: number, since: number, g: number, spare = 0): number | undefined {
  const { bonnet, grace } = ROOFS, top = Math.sqrt(2 * height / g);
  if (since < 0 || since > 2 * top || height < bonnet + spare) return undefined;
  const y = since * (Math.sqrt(2 * g * height) - g * since / 2);
  return since > top && y < bonnet - (spare ? 0 : grace) ? undefined : Math.max(since, top + Math.sqrt(2 * (height - bonnet) / g));
}
