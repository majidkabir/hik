// The red pencil's ring round what stopped him: which thing, and where on the screen. The button after a fall (boast.ts) keeps clear of it, because that ring is how one learns.
import type { GameView, ObstacleView } from '../contract';
import { type Cam, holeDepth, sx } from './ground';
import { clamp } from './pen';
import { wordHeight } from './things';

/** What he fell over: the nearest of its kind. */
export function culpritOf(v: GameView): ObstacleView | undefined {
  let d = 1e9, found: ObstacleView | undefined; if (!v.hik.fall) return undefined;
  for (const q of v.obstacles) if (q.id === v.hik.fall.by && q.ghost === undefined) { const e = Math.abs(clamp(v.hik.x, q.x, q.x + q.w) - v.hik.x); if (e < d) { d = e; found = q; } }
  return found;
}
/** Round all of it, with air. hx: where he sits, in pixels. */
export function ringOf(best: ObstacleView, cam: Cam, hx: number): { x: number; y: number; rx: number; ry: number } {
  const { ppm, ground, w: W } = cam, u = W / 390, out = best.id === 'crossout' ? [11, 10] : best.id === 'barrier' ? [0, 6] : best.id === 'bin' ? [0, 4] : [0, 0], x0 = sx(cam, best.x) - (out[0]! / 100) * ppm, w = Math.min(best.w * ppm + (out[0]! / 100) * ppm, W * 0.5), lift = (best.y ?? 0) * ppm, hangs = best.lo > 0.05;
  const lo = best.id === 'undrawn' ? -holeDepth(cam) * 0.6 + 18 * u : lift + (hangs ? best.lo * ppm - 4 : 0), hi = best.id === 'undrawn' ? 4 : hangs ? lo + (best.word ? wordHeight(best) * ppm : 58 * u) : lift + (best.hi + out[1]! / 100) * ppm, wide = best.w * ppm > W * 0.5, cx = wide ? clamp(hx, x0 + w / 2, sx(cam, best.x + best.w) - w / 2) : x0 + w / 2;
  return { x: cx, y: ground - (lo + hi) / 2, rx: w / 2 + 18 * u, ry: (hi - lo) / 2 + 18 * u };
}
