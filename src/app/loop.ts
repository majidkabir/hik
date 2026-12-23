import { STEP } from '../core/tuning';

const LONGEST = 0.1;      // seconds; after a hiccup of the phone's own, time is lost and not caught up with
const EASE = 0.6;         // seconds back to full speed after a pause

/**
 * Turns real time into fixed steps. A touch first brings the simulation up to its own moment and is then applied,
 * so a hold is exactly as long as the finger was down, whatever the frame rate.
 */
export interface Loop {
  advance(now: number): void;       // now: milliseconds, as in event.timeStamp
  readonly part: number;            // how far the present moment is into the next step, 0..1
  start(now: number): void;
  resume(now: number): void;        // like start, but the street eases back
}
export function createLoop(step: () => void): Loop {
  let last = 0, spare = 0, eased = EASE;
  return {
    advance(now) {
      const dt = Math.min(LONGEST, Math.max(0, (now - last) / 1000));
      last = Math.max(last, now);
      eased = Math.min(EASE, eased + dt);
      spare += dt * (0.15 + 0.85 * eased / EASE);
      while (spare >= STEP) { spare -= STEP; step(); }
    },
    get part() { return spare / STEP; },
    start(now) { last = now; spare = 0; },
    resume(now) { last = now; spare = 0; eased = 0; },
  };
}
