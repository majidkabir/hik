// Band H, from 3570 m: what the street knows about itself before anybody walks on it. Pure, for the generator, the pace, the way-finder, the walk and the x and the o alike. What the things do to him is in far-h.ts.
import type { ObstacleId } from '../contract';
import { SIZE, WIND } from './tuning';

/** As much of a thing as is needed here. */
export interface Stood { id: ObstacleId; x: number; w?: number; tail?: boolean; away?: boolean; kinder?: boolean }
export type Blow = readonly [from: number, to: number, part: number];

/** Where the wind blows, and what is left of a hiccup there: first the one way, then the other. */
export const gusts = (q: Stood): Blow[] => { const parts = q.tail ? [WIND.tail, WIND.head] : [WIND.head, WIND.tail], turn = q.x + WIND.half + WIND.dead; return [[q.x, q.x + WIND.half, parts[0]!], [turn, turn + WIND.half, parts[1]!]]; };
export const WIND_LONG = 2 * WIND.half + WIND.dead;

/** A thing of this band that is a piece of street: how much of it, and what may stand in there. */
const STREETS: Partial<Record<ObstacleId, { long: number; made: ObstacleId[] }>> = { wind: { long: WIND_LONG, made: WIND.made } };
export const longOf = (id: ObstacleId): number => STREETS[id]?.long ?? 0;
/** What may stand at x, if that is in one of them, or a moment behind it. */
export function madeAt(things: readonly Stood[], x: number, after: number): ObstacleId[] | undefined {
  const q = things.find(t => t.id in STREETS && x > t.x - 1 && x < t.x + STREETS[t.id]!.long + after);
  return q && STREETS[q.id]!.made;
}
/** How far behind its front edge it is still to be seen. */
export const reachOf = (id: ObstacleId): number => Math.max(SIZE[id].w, longOf(id));
