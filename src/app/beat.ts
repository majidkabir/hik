// Somebody sent his record, and the link has the number in it: ?beat=397. A flag stands there until it has been passed, once. The last link counts. The street itself is not changed by it.
import type { GameView } from '../contract';

export const MOST = 99999;
/** A whole number from 1 to 99999, and written as one; anything else is ignored. */
export const readBeat = (text: string | null): number | undefined => (text && /^[1-9]\d{0,4}$/.test(text) ? +text : undefined);
export const isBeat = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= MOST;

export interface Beat {
  /** Puts the flag into the picture. `counts`: this is a walk that somebody walks. */
  look(v: GameView, counts: boolean): GameView;
}
/** `passed`: once for every number, at the moment when the walk is worth more than it. */
export function createBeat(keep: { beat?: number }, passed: (n: number) => void): Beat {
  let was: { n: number; at: number; seed: number } | undefined; // passed on this walk: it stays in the picture as long as the walk does
  return {
    look(v, counts) {
      if (was && was.seed !== v.seed) was = undefined;
      const n = keep.beat;
      if (n !== undefined && counts && !v.hik.fall && Math.floor(v.dist) > n) { was = { n, at: v.t, seed: v.seed }; keep.beat = undefined; passed(n); }
      return was ? { ...v, beat: { n: was.n, since: Math.max(0, v.t - was.at) } } : n === undefined ? v : { ...v, beat: { n } };
    },
  };
}
