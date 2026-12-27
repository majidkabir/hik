// 22 sofa. Two removal men carry a sofa along the pavement, the same way he is going, slower. Land on it and he is carried for 2 s, sitting.
// Size: 2.6 m from the back man's heel to the front man's toe; the sofa is 1.7 m long, its seat 0.95 m up (he lands on it: under a metre), its back 1.4 m. The men are 1.7 m.
// Idle: four legs out of step, the front one whistles, the back one cannot see a thing over the arm, a cushion hops. Tell: the empty seat, at the height of a good hiccup.
// load 0..1: he sits. Their knees give, the back one's eyes come up over the arm, the front one looks round. They carry on: nobody puts a sofa down for that.
import { type Base, type Ctx, C, circle, eye, F, limb, seg, shut, smooth, spline, start, ticks } from './kit';

export interface SofaState extends Base {
  walk?: number;      // metres they have walked, for the legs. Not said: they walk by t
  load?: number;      // 0..1 he came down on it
  guest?: () => void; // called when the back of the sofa is drawn and before its arms: draw him here, sitting; the seat is at x 1.3 m, y 0.95 m
}
export function draw(ctx: Ctx, s: SofaState): void {
  const k = start(ctx, s, 137), { p, w, t, c } = k, ld = smooth(s.load ?? 0), ph = k.calm ? 0.8 : s.walk !== undefined ? s.walk * 9 : t * 7, sag = ld * 9 + (k.calm ? 0 : Math.abs(Math.sin(ph)) * 2.5);
  const man = (x: number, front: boolean, a: number): void => {
    const up = Math.abs(Math.cos(a)) * 2.5 - ld * 5, hip = -78 + ld * 6 - up, sh = hip - 52, hy = sh - 16;
    for (const d of [0, Math.PI]) { const f = Math.sin(a + d), l = Math.max(0, Math.cos(a + d)); limb(p, x, hip, x + f * 17, -8 - l * 9, 7 + ld * 8, 8.5, C.blue, w); F(p, '-8,-6! 4,-7 11,-1 12,3! -8,3! z', '#3a3550', w * 0.8, x + f * 17, -3 - l * 9, l * 0.3); }
    p.shape(spline([[x - 13, sh, 1], [x + 13, sh, 1], [x + 15, hip - 20], [x + 14, hip + 6, 1], [x - 14, hip + 6, 1], [x - 15, hip - 20]], true), C.blue, w); if (k.ink) { seg(p, [x - 6, sh + 1, x - 7, sh + 20], w * 0.8, '#fff'); seg(p, [x + 6, sh + 1, x + 7, sh + 20], w * 0.8, '#fff'); }
    // arms down to the sofa: the front one holds it behind his back
    const gx = front ? x - 24 : x + 22, gy = -64 + sag; limb(p, x + (front ? -8 : 8), sh + 6, gx, gy, front ? -7 : 7, 6.5, front ? C.tan : C.pale, w); p.shape(circle(gx, gy, 5), front ? C.tan : C.pale, w * 0.7);
    const turn = front && ld > 0.5; p.shape(circle(x + 2, hy, 13, 13.6), front ? C.tan : C.pale, w);
    F(p, turn ? '13,-5 8,-15 -4,-17 -13,-11 -12,-4! -24,-3! -24,0! 13,-1! z' : '-13,-5 -8,-15 4,-17 13,-11 12,-4! 24,-3! 24,0! -13,-1! z', C.orange, w * 0.8, x + 2, hy - 2);
    if (front) { if (turn) { eye(p, x - 5, hy + 1, 4.2, w * 0.8, -0.7, 0.5); eye(p, x + 4, hy + 1, 4.2, w * 0.8, -0.7, 0.5); p.shape(circle(x - 1, hy + 9, 2.4, 3), '#5c0a2c', w * 0.5); } else { eye(p, x + 6, hy + 1, 3.6, w * 0.8, 0.7, 0); if (k.ink) { p.line(circle(x + 14, hy + 7, 2.4), w * 0.6); if (!k.calm && Math.sin(t * 3) > 0) { const nx = x + 26 + Math.sin(t * 3) * 3, ny = hy - 2 - (t * 12) % 14; p.fill(circle(nx, ny, 2.6, 2), p.ink); seg(p, [nx + 2, ny, nx + 2.4, ny - 9, nx + 6, ny - 7], w * 0.6); } } } } // he whistles
    else { if (ld > 0.3) { eye(p, x + 3, hy, 5, w * 0.8, 0.6, -0.6); eye(p, x + 12, hy, 4.6, w * 0.8, 0.6, -0.6); } else { shut(p, x + 4, hy + 1, 3, w); shut(p, x + 11, hy + 1, 3, w); } if (k.ink) seg(p, [x + 5, hy + 8, x + 11, hy + 8.5], w * 0.7); }
    if (ld > 0.4) for (const d of [-1, 1]) p.shape(circle(x + 2 + d * 19, hy - 6 + (k.calm ? 0 : ((t * 30 + d * 5) % 12)), 2, 3), C.sky, w * 0.4); // sweat
  };
  man(235, true, ph + 1.3);
  // the sofa: its back first, then whoever sits on it, then seat and arms
  c.save(); c.translate(130, -60 + sag); c.rotate(k.calm ? 0 : Math.sin(ph) * 0.012);
  p.shape(spline([[-78, -32, 1], [-80, -70], [-60, -82], [0, -84], [60, -82], [80, -70], [78, -32, 1]], true), C.green, w * 1.05); if (k.ink) { seg(p, [0, -82, 0, -38], w * 0.6); for (const x of [-40, 40]) p.fill(circle(x, -62, 2.4), p.ink); }
  c.translate(-130, 60 - sag); s.guest?.(); c.translate(130, -60 + sag);
  { const hop = ld > 0 ? ld * 16 * (k.calm ? 0.6 : Math.abs(Math.sin(t * 15))) : k.calm ? 0 : Math.max(0, Math.sin(ph * 2)) * 2.5; F(p, '-15,-12 0,-16 15,-12 16,2 0,5 -16,2 z', C.pink, w * 0.8, -42, -44 - hop, -0.25 + ld * 0.6); } // a cushion
  p.shape(spline([[-84, -36, 1], [-40, -40 + ld * 2], [40, -40 + ld * 5], [84, -36, 1], [84, -4, 1], [-84, -4, 1]], true), C.green, w * 1.05); if (k.ink) { seg(p, [-70, -20, 0, -19, 70, -20], w * 0.6); seg(p, [0, -38, 0, -6], w * 0.6); }
  for (const d of [-1, 1]) { p.shape(spline([[d * 70, -4, 1], [d * 69, -44], [d * 76, -58], [d * 90, -58], [d * 96, -44], [d * 95, -4, 1]], true), C.leaf, w * 1.05); F(p, '-5,0! 5,0! 3,11! -3,11! z', C.wood, w * 0.7, d * 76, -4); }
  c.restore();
  man(25, false, ph);
  if (ld > 0.2 && ld < 0.9) ticks(k, 130, -110, 96, 10, 2, -3.0, -0.14);
  k.end();
}
