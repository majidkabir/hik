// How often and how sharp to draw on this phone. No screen in here, so that it can be tested.
//
// What counts is how long the work takes, not how far apart the pictures are: in Low Power Mode an iPhone gives every
// page 30 even pictures a second, and that is no reason to blur them.
import { createSamples } from './samples';

export const SHARP = [2.5, 2, 1.5] as const;
const PAUSE = 400;                     // a longer gap was not a frame
const LEARN = 30;                      // ticks until the screen's rate is known
const FULL = 0.6;                      // of the time between two pictures may be work
const SLOWEST = 23, REST = 32;         // milliseconds between pictures: at most while he walks, about that much when nothing moves
const HEAVY = 11, LIGHT = 6;           // milliseconds of work: over the first is too much, under the second there is room
const OFTEN_LATE = 0.15, SELDOM_LATE = 0.03, ENOUGH = 120, TRUST = 3; // walks in a row without trouble before it gets sharper again

export interface Quality {
  /** Called on every tick of the screen. Is it time for a picture? Always every n-th tick, so that he moves evenly. */
  tick(now: number, rest: boolean): boolean;
  worked(ms: number): void;
  /** Between two walks. Has the sharpness changed? */
  judge(): boolean;
  readonly sharpness: number;
}

export function createQuality(): Quality {
  const ticks = createSamples(120), work = createSamples(1200);
  let last = 0, before = 0, waited = 0, every = 1, level = 0, late = 0, drawn = 0, good = 0, known = false;

  /** The display's own rate if the work fits in, else a whole fraction of it. */
  function divide(): void {
    const tick = ticks.read().median, { median } = work.read();
    every = 1;
    while (median > FULL * every * tick && (every + 1) * tick <= SLOWEST) every++;
  }
  return {
    tick(now, rest) {
      const gap = now - last;
      last = now;
      if (gap > 0 && gap < PAUSE) ticks.add(gap);
      if (!known && ticks.read().count >= LEARN) { known = true; divide(); }
      const { median } = ticks.read(), n = rest && median ? Math.max(every, Math.round(REST / median)) : every;
      const limit = 1.5 * median;
      if (known && gap > limit && gap < PAUSE && before <= limit) late++; // one after the other is a slower screen, not a late picture
      before = gap;
      if (++waited < n) return false;
      waited = 0; drawn++;
      return true;
    },
    worked(ms) { work.add(ms); },
    judge() {
      const { median } = work.read(), was = level, share = late / Math.max(1, drawn), enough = drawn >= ENOUGH;
      if (enough && (median > HEAVY || share > OFTEN_LATE)) { level = Math.min(SHARP.length - 1, level + 1); good = 0; }
      else if (enough && median < LIGHT && share < SELDOM_LATE && ++good >= TRUST) { level = Math.max(0, level - 1); good = 0; }
      if (enough) divide();
      work.clear(); late = drawn = 0;
      return level !== was;
    },
    get sharpness() { return SHARP[level]!; },
  };
}
