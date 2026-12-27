// 65 walkway. A moving walkway, as in an airport, laid along the pavement. On it he is half as fast again: everything comes sooner.
// Size: `len` metres long (8 if not said), the belt 0.12 m high, with a short ramp at each end; a low glass side with a handrail stands BEHIND him, 0.9 m tall, and is not in the way.
// Idle: yellow arrows run along the belt, faster than he walks; the handrail runs too; the two end rollers have eyes and watch him get on and off. Tell: the arrows.
// on 0..1: he is on it: the arrows under him are brighter, and the roller at the far end begins to look worried about how fast he is coming.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, start } from './kit';

export interface WalkwayState extends Base {
  len?: number;   // metres, 8
  speed?: number; // metres a second the belt moves, 1.8
  on?: number;    // 0..1
}
export function draw(ctx: Ctx, s: WalkwayState): void {
  const k = start(ctx, s, 379), { p, w, t } = k, L = (s.len ?? 8) * 100, on = clamp(s.on ?? 0), off = k.calm ? 20 : ((t * (s.speed ?? 1.8) * 100) % 60);
  // the side behind him: posts, glass, a rail that runs
  for (let x = 30; x <= L - 30; x += (L - 60) / Math.max(1, Math.round((L - 60) / 180))) seg(p, [x, -12, x, -50, x, -86], w * 1.1, C.steel);
  if (k.ink) { ctx.globalAlpha = 0.35; p.fill(poly([30, -84, L - 30, -84, L - 30, -16, 30, -16]), '#bfe6ff'); ctx.globalAlpha = 1; }
  p.tube({ closed: false, p: [22, -88, L / 2, -89, L - 22, -88] }, 5, C.dark, w * 0.7); if (k.ink) for (let x = 30 + off; x < L - 30; x += 60) seg(p, [x, -89, x + 10, -89], w * 0.8, '#fff');
  // the belt
  p.shape(poly([-26, 0, 12, -12, L - 12, -12, L + 26, 0]), C.grey, w * 1.05); p.shape(poly([12, -12, L - 12, -12, L - 12, -6, 12, -6]), '#4a4563', w * 0.6);
  if (k.ink) for (let x = 20 + off; x < L - 24; x += 60) seg(p, [x - 5, -11.5, x + 3, -9, x - 5, -6.5], w * (on ? 1.3 : 1), C.sun);
  for (const [x, d] of [[2, 1], [L - 2, -1]]) { p.shape(circle(x, -6, 9), C.dark, w * 0.8); const worry = d < 0 && on > 0.5; eye(p, x - 3, -7, worry ? 3.4 : 2.8, w * 0.5, d * 0.7, worry ? 0 : 0.3); eye(p, x + 4, -7, worry ? 3.4 : 2.8, w * 0.5, d * 0.7, worry ? 0 : 0.3); }
  F(p, '-34,0! -8,0! -8,-3! -30,-2! z', C.sun, w * 0.6); F(p, '-34,0! -8,0! -8,-3! -30,-2! z', C.sun, w * 0.6, L + 42, 0);
  k.end();
}
