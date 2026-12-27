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
const LAST_RESORT = 34;                // and at most when it is already as blurred as it gets: a 60 Hz screen may then show every second picture, evenly, instead of missing every third
const HEAVY = 11, LIGHT = 6, FAR = 1.4; // milliseconds of work: over the first is too much, under the second there is room; so many times too much is two steps at once
const FRAME = 1000 / 60, TIGHT = 0.8;  // milliseconds: one picture in twenty that takes longer than a tick of an ordinary screen is too much, however often this screen ticks; and no room to get sharper when it takes most of one
const OFTEN_LATE = 0.15, SELDOM_LATE = 0.03, ENOUGH = 120, TRUST = 3; // walks in a row without trouble before it gets sharper again

export interface Quality {
  /** Called on every tick of the screen. Is it time for a picture? Always every n-th tick, so that he moves evenly. */
  tick(now: number, rest: boolean): boolean;
  worked(ms: number): void;
  /** Between two walks, and at every door (`door`): there it can only get less sharp, a walk has to be good as a whole before it gets sharper. Has the sharpness changed? */
  judge(door?: boolean): boolean;
  readonly sharpness: number;
  /** Which of SHARP it is: what a phone remembers about itself until the next launch. */
  readonly level: number;
}

/** `start`: the level this phone ended on last time, or a guess at it. */
export function createQuality(start = 0): Quality {
  const ticks = createSamples(120), work = createSamples(1200), last = SHARP.length - 1;
  let before = 0, at = 0, waited = 0, every = 1, level = Math.min(last, Math.max(0, Math.floor(start) || 0)), late = 0, drawn = 0, good = 0, known = false, trouble = false;

  /** The display's own rate if the work fits in, else a whole fraction of it. */
  function divide(): void {
    const tick = ticks.read().median, { median, slow } = work.read(), most = level === last ? LAST_RESORT : SLOWEST;
    every = 1; // at the last sharpness one picture in twenty that does not fit between two ticks is reason enough: nothing else is left to give
    while ((median > FULL * every * tick || (level === last && slow > every * tick)) && (every + 1) * tick <= most) every++;
  }
  return {
    tick(now, rest) {
      const gap = now - at;
      at = now;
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
    judge(door = false) {
      const { median, slow } = work.read(), was = level, share = late / Math.max(1, drawn), enough = drawn >= ENOUGH;
      // too much: the usual picture is heavy, pictures keep coming late, or one in twenty does not fit between two ticks of an ordinary screen
      const heavy = median > HEAVY || share > OFTEN_LATE || slow > FRAME;
      const far = median > FAR * HEAVY || slow > FAR * FRAME; // far too much: one step would not do
      if (enough && heavy) { level = Math.min(last, level + (far ? 2 : 1)); good = 0; trouble = true; }
      else if (enough && !door && !trouble && median < LIGHT && share < SELDOM_LATE && slow < TIGHT * FRAME && ++good >= TRUST) { level = Math.max(0, level - 1); good = 0; }
      if (enough) divide();
      if (!door) trouble = false; // a walk with a heavy stretch in it is not a good walk
      work.clear(); late = drawn = 0;
      return level !== was;
    },
    get sharpness() { return SHARP[level]!; },
    get level() { return level; },
  };
}

/** How sharp this phone can draw, learnt in the walks before. It is about the phone and not about the player, so it has a key of its own and is not in the save. */
export const SHARP_KEY = 'hik-sharp';
const FEW_CORES = 4; // a phone with so few is not asked for the sharpest drawing before it has shown that it can
/** Where to begin: where it ended last time, or a guess from what the phone says about itself. */
export function sharpAtStart(kept: string | null | undefined, cores: number | undefined): number {
  const level = kept === null || kept === undefined || kept === '' ? NaN : Number(kept);
  return Number.isInteger(level) && level >= 0 && level < SHARP.length ? level : cores !== undefined && cores <= FEW_CORES ? 1 : 0;
}
