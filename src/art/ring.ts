// The red pencil's ring round what stopped him: which thing, and where on the screen. The button after a fall (boast.ts) keeps clear of it, because that ring is how one learns.
import type { GameView, ObstacleView } from '../contract';
import { type Cam, holeDepth, narrow, sx } from './ground';
import { clamp, smooth } from './pen';
import { RUNS } from '../core/tuning';
import { wordHeight } from './things';
import { WEDDING } from '../core/tuning';

/** What he fell over: the nearest of its kind; or that very one, where several come running one after another (band C, the scooters). */
export function culpritOf(v: GameView): ObstacleView | undefined {
  let d = 1e9, found: ObstacleView | undefined; if (!v.hik.fall) return undefined;
  for (const q of v.obstacles) if (q.id === v.hik.fall.by && (v.hik.fall.key === undefined || v.hik.fall.key === q.key) && q.ghost === undefined) { const e = Math.abs(clamp(v.hik.x, q.x, q.x + q.w) - v.hik.x); if (e < d) { d = e; found = q; } }
  return found;
}
/** Round all of it, with air. hx: where he sits, in pixels. */
export function ringOf(best: ObstacleView, cam: Cam, hx: number): { x: number; y: number; rx: number; ry: number } {
  if (best.id === 'drawbridge' && best.bridge) best = { ...best, id: 'undrawn', x: best.x + (best.w - best.bridge.gap) / 2, w: best.bridge.gap }; // band G: it is the water
  if (best.id === 'wedding') best = { ...best, x: best.x + WEDDING.cake.at, w: WEDDING.cake.w, y: WEDDING.table, hi: WEDDING.cake.hi }; // band G: it is the cake
  const { ppm, ground, w: W } = cam, u = W / 390, out = best.id === 'crossout' ? [11, 10] : best.id === 'barrier' ? [0, 6] : best.id === 'bin' ? [0, 4] : [0, 0], x0 = sx(cam, best.x) - (out[0]! / 100) * ppm, w = Math.min(best.w * ppm + (out[0]! / 100) * ppm, W * (best.id === 'bus' ? 0.34 : 0.5)) /* of a bus the door that he walked into: the button stands beside it */, lift = (best.y ?? 0) * ppm, hangs = best.lo > 0.05;
  const lo = best.id === 'undrawn' || best.id === 'plank' ? -holeDepth(cam) * 0.6 + 18 * u : lift + (hangs ? best.lo * ppm - 4 : 0), hi = best.id === 'undrawn' || best.id === 'plank' ? 4 : hangs ? lo + (best.word ? wordHeight(best) * ppm : (best.id === 'boom' ? 26 : 58) * u) : lift + (best.hi + out[1]! / 100) * ppm, wide = best.w * ppm > W * 0.5, cx = wide ? clamp(hx, x0 + w / 2, sx(cam, best.x + best.w) - w / 2) : x0 + w / 2;
  const up = 18 * u, down = narrow(cam) < 1 && lo > -1 ? Math.min(up, (cam.h - ground) * 0.03) : up; // on a wrist his excuse begins right below the pavement, and it is for reading
  return { x: cx, y: ground - (lo + hi + up - down) / 2, rx: w / 2 + up, ry: (hi - lo + up + down) / 2 };
}

/** Where the middle of him should be when he sits, as a part of the width of the page: where he walks, and a little more. */
const ROOM = 0.21;
/**
 * Version 1.3: after a fall he is not in the corner. dx: he falls to the left of what he fell over, so that both can be seen (or to the right of it, where there is no room for him; she runs on, and he does not go with her), in metres.
 * pan: and then the page itself slides to the right by so many metres, in half a second, until he sits where he walks. It is a look, not slow motion: nothing in the street waits for it.
 */
export function settle(v: GameView): { dx: number; pan: number } {
  const h = v.hik, f = h.fall; if (!f || v.home) return { dx: 0, pan: 0 }; let dx = 0; const q = culpritOf(v);
  if (q && !RUNS[q.id] && (f.kind === 'trip' || f.kind === 'bonk')) { const left = q.x - 0.62, right = q.x + q.w + 0.55, want = (left > v.camX + 0.42 ? left : right) - h.x; if (want > -1.1 && want < 1.3 && (want < 0 || left <= v.camX + 0.42)) dx = want; }
  const room = q ? Math.max(0, v.camX + v.streetW - (q.x + q.w) - 0.42 * v.streetW) : 1.4; // but never so far that there is no room left at the right of the thing for a button a thumb can hit
  return { dx, pan: clamp(ROOM * v.streetW - (h.x + dx - v.camX), 0, Math.min(1.4, room)) * smooth((f.t - 0.14) / 0.55) };
}
/** The view with the page slid: everything that is drawn, and the button that is laid over it (boast.ts), looks through this. */
export function settled(v: GameView): GameView { const { pan } = settle(v); return pan > 0.001 ? { ...v, camX: v.camX - pan } : v; }
