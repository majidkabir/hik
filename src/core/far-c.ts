// Band C (1500 to 1730 m, things-100.md 31 to 38): what the things there do, for the walk (step.ts, live.ts), for the copy that looks ahead (marks.ts) and for the way-finder (way.ts).
import { BALL, BODY } from './tuning';

/** Metres of air under a beach ball whose front is `ahead` metres in front of his toes. `tall`: it is at the top of a high bounce where they meet; otherwise of a low one. */
export function ballY(ahead: number, tall: boolean): number {
  const top = (high: boolean): number => (high ? BALL.high : BALL.low), half = (high: boolean): number => Math.sqrt(2 * top(high) / BALL.g);
  let t = Math.abs(ahead + (0.6 + 2 * BODY.half) / 2) / BALL.pace, high = tall;
  while (t > half(high)) { t -= half(high); high = !high; if (t <= half(high)) return top(high) - BALL.g * (half(high) - t) ** 2 / 2; t -= half(high); }
  return top(high) - BALL.g * t * t / 2;
}
