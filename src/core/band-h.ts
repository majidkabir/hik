// Band H, from 3570 m: what the street knows about itself before anybody walks on it. Pure, for the generator, the pace, the way-finder, the walk and the x and the o alike. What the things do to him is in far-h.ts.
import type { ObstacleId } from '../contract';
import { DRUM, SKATES, WIND } from './tuning';

/** As much of a thing as is needed here. */
export interface Stood { id: ObstacleId; x: number; w?: number; tail?: boolean; away?: boolean; kinder?: boolean }
export type Blow = readonly [from: number, to: number, part: number];

/** Where the wind blows, and what is left of a hiccup there: first the one way, then the other. */
export const gusts = (q: Stood): Blow[] => { const parts = q.tail ? [WIND.tail, WIND.head] : [WIND.head, WIND.tail], turn = q.x + WIND.half + WIND.dead; return [[q.x, q.x + WIND.half, parts[0]!], [turn, turn + WIND.half, parts[1]!]]; };
export const WIND_LONG = 2 * WIND.half + WIND.dead;

/** A thing of this band that is a piece of street: how much of it, and what may stand in there. */
const STREETS: Partial<Record<ObstacleId, { long: number; made: ObstacleId[] }>> = { wind: { long: WIND_LONG, made: WIND.made }, skates: { long: SKATES.long, made: SKATES.made } };
export const longOf = (id: ObstacleId): number => STREETS[id]?.long ?? 0;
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
