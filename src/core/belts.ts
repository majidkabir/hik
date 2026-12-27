// Band F, from 2500 m: pieces of street on which he is as fast as the street, and not as he is (a moving walkway, a bouncy castle, a revolving door), or where his own hiccups rest (a red carpet).
// The street itself knows them (Stretch.belts), so his pace, the way-finder's, the bot's and that of the x and the o are one and the same.
import type { Size } from './tuning';
import type { ObstacleId } from '../contract';
import { CASTLE, REVOLVE, WALKWAY } from './tuning';

/** by: so many times as fast as he walks. at: so many metres a second, whatever he walks. calm: none of his own hiccups. For the middle of his feet, on them or in the air. */
export interface Belt { key: number; from: number; to: number; by?: number; at?: number; calm?: boolean }

export function beltOf({ id, key, x, w }: Size & { id: ObstacleId; key: number; x: number }): Belt | undefined {
  switch (id) {
    case 'walkway': return { key, from: x, to: x + w, by: WALKWAY.fast };
    case 'carpet': return { key, from: x, to: x + w, calm: true };
    case 'castle': return { key, from: x, to: x + CASTLE.spots[2], at: CASTLE.speed };
    case 'revolving': return { key, from: x, to: x + w, at: w / REVOLVE.turns };
    default: return undefined;
  }
}
/** His speed at x, if he would walk at v there. */
export function speedAt(belts: readonly Belt[], x: number, v: number): number {
  for (const b of belts) if (x >= b.from && x < b.to) return b.at ?? v * (b.by ?? 1);
  return v;
}
/** Do his own hiccups rest at x? */
export const calmAt = (belts: readonly Belt[] = [], x: number): boolean => belts.some(b => b.calm && x >= b.from && x < b.to);
