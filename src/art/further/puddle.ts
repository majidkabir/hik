// 8 puddle. It lies on the pavement and does nothing. Whoever comes down in it slides 1.5 m further.
// Size: 1.4 m long, flat (nothing to hop: it only matters where he lands).
// Idle: a paper boat sails on it, rings run out from the boat, two glints wink. Tell: the shine. Afterwards: a splash to both sides and the wet line he drew.
import { type Base, type Ctx, C, circle, clamp, F, hash, lerp, seg, spline, start } from './kit';

export interface PuddleState extends Base {
  w?: number;       // metres long, 1.4 if not said
  splash?: number;  // 1..0 after he came down in it
  splashX?: number; // metres from the front edge to where he came down; a third in if not said
  slide?: number;   // 0..1 the wet line he pulls out of it; at 1 it is `slideLen` long and stays
  slideLen?: number; // metres, 1.5 if not said
}
export function draw(ctx: Ctx, s: PuddleState): void {
  const k = start(ctx, s, 71), { p, w, t, c } = k, W = (s.w ?? 1.4) * 100, sp = s.splash ?? 0, u = 1 - sp, X = (s.splashX ?? (s.w ?? 1.4) * 0.33) * 100, sl = clamp(s.slide ?? 0), SL = (s.slideLen ?? 1.5) * 100;
  if (sl > 0 && k.ink) { // what he drew with his shoe
    for (const [y, a, b] of [[2, 0, 1], [6, 0.06, 0.86], [10, 0.02, 0.6]]) { const x0 = W - 8 + SL * a * sl, x1 = W - 8 + SL * b * sl; seg(p, [x0, y, lerp(x0, x1, 0.5), y + 1, x1, y + 0.4], w * (y === 2 ? 1.5 : 0.9), C.sky); }
    for (let i = 0; i < 4; i++) p.fill(circle(W + SL * sl * (0.25 + i * 0.22), 13 + hash(i, 5) * 3, 2.2, 1.4), C.sky);
  }
  p.shape(spline([[1, 5], [W * 0.1, -4], [W * 0.34, -6], [W * 0.5, -3.5], [W * 0.72, -5.5], [W * 0.93, -3], [W + 1, 6], [W * 0.9, 15], [W * 0.62, 16], [W * 0.4, 18], [W * 0.14, 15]], true), C.sky, w);
  if (k.ink) {
    const bob = k.calm ? 0 : t;
    for (let i = 0; i < 2; i++) { const f = ((bob * 0.5 + i * 0.5) % 1), r = 10 + f * 26; c.globalAlpha = 1 - f; p.line({ closed: false, p: [W * 0.62 - r, 5, W * 0.62 - r * 0.5, 5 + r * 0.16, W * 0.62, 5 + r * 0.2, W * 0.62 + r * 0.5, 5 + r * 0.16, W * 0.62 + r, 5] }, w * 0.6, '#0b6fc4'); } c.globalAlpha = 1;
    seg(p, [W * 0.13, 3, W * 0.22, 0.5, W * 0.33, 1], w * 1.2, '#fff'); seg(p, [W * 0.18, 8, W * 0.27, 7], w * 0.9, '#fff');
    if (!k.calm && Math.sin(t * 2.6) > 0.55) for (const [x, y] of [[W * 0.42, 2], [W * 0.86, 4]]) { seg(p, [x - 5, y, x + 5, y], w * 0.7, '#fff'); seg(p, [x, y - 5, x, y + 5], w * 0.7, '#fff'); } // a wink of light
  }
  // the boat: folded from the squared paper. A splash throws it up, and it comes down the right way round
  const up = sp > 0 ? Math.sin(clamp(u / 0.7) * Math.PI) : 0, rock = k.calm ? 0 : Math.sin(t * 2) * 0.09 + up * Math.sin(u * 14) * 0.5;
  c.save(); c.translate(W * 0.62, 3 - up * 34 + (k.calm ? 0 : Math.sin(t * 2.4) * 1)); c.rotate(rock);
  F(p, '-1,-22! 10,-7! -1,-7! z', '#fff', w * 0.7); F(p, '-16,-8! 16,-8! 10,1! -11,1! z', '#fff', w * 0.8); if (k.ink) { seg(p, [-1, -22, -1, -29], w * 0.6); F(p, '-1,-30! 8,-27! -1,-24! z', C.orange, w * 0.5); }
  c.restore();
  if (sp > 0 && k.ink) { // water to both sides, more to the front
    const g = 1 - (1 - clamp(u / 0.8)) ** 2;
    F(p, '-26,2 -18,-9 -9,-3 0,-15 9,-4 19,-10 26,2! z', C.sky, w * 0.8, X, 2, 0, 1 + 0.6 * Math.sin(clamp(u / 0.4) * Math.PI));
    for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, vx = d * (22 + hash(i, 3) * 46), vy = 50 + hash(i, 4) * 60, x = X + vx * g, y = -(vy * g - 78 * g * g); if (y > 6) continue; c.globalAlpha = clamp(sp * 2.4); p.shape(circle(x, y, 3.2 + hash(i, 9) * 2, 4.4), C.sky, w * 0.6); } c.globalAlpha = 1;
  }
  k.end();
}
