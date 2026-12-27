// 40 bucket. The window cleaner is somewhere up there; his bucket hangs on a rope and swings across the pavement like a pendulum. Pass when it swings away.
// Size: the rope hangs from 3.0 m (out of the picture) and is 2.15 m long, so the bucket's underside is 0.7 m above the pavement at its lowest and it is 0.34 m wide: head height. The origin is the point on the pavement under the hook.
// It has no idle: it swings (`angle`, radians, plus is towards the right). Tell: the rope (yellow, with a black edge), the water that leans in the bucket and slops over at each end of the swing, and its eyes, which look where it is going.
import { type Base, type Ctx, C, circle, clamp, eye, F, seg, start } from './kit';

export interface BucketState extends Base {
  angle?: number;  // radians from straight down; it swings by itself (0.6 each way, 2.6 s) if not said
  speed?: number;  // -1..1 which way it is moving, for the eyes and the water; worked out from t if angle is not said
  hook?: number;   // metres up to the hook, 3.0 if not said
  rope?: number;   // metres of rope, 2.15 if not said
}
/** Where the bucket's middle is: metres from the origin, y up. */
export function bucketAt(s: BucketState): { x: number; y: number } { const a = s.angle ?? Math.sin(s.t * 2.4) * 0.6, r = (s.rope ?? 2.15) + 0.13; return { x: Math.sin(a) * r, y: (s.hook ?? 3) - Math.cos(a) * r }; }
export function draw(ctx: Ctx, s: BucketState): void {
  const k = start(ctx, s, 233), { p, w, t, c } = k, a = s.angle ?? Math.sin(t * 2.4) * 0.6, v = clamp(s.speed ?? Math.cos(t * 2.4), -1, 1), R = (s.rope ?? 2.15) * 100, H = (s.hook ?? 3) * 100;
  c.save(); c.translate(0, -H); c.rotate(-a);
  p.tube({ closed: false, p: [0, 0, 0, R / 2, 0, R] }, 3, C.sun, w * 0.8); p.line({ closed: false, p: [-13, R + 8, -8, R - 4, 0, R - 8, 8, R - 4, 13, R + 8] }, w);
  c.translate(0, R + 6); const slop = Math.abs(a) > 0.45 ? (a > 0 ? 1 : -1) : 0;
  if (k.ink) { c.save(); c.rotate(a * 0.9); p.fill({ closed: true, p: [-15, 4, 15, 4 - v * 3, 14, 12, -14, 12] }, C.sky); for (const d of [-7, 2, 9]) p.shape(circle(d, 1 - Math.abs(d) * 0.2, 4), '#fff', w * 0.4); c.restore(); }
  F(p, '-17,2! 17,2! 13,30! -13,30! z', C.grey, w * 1.05); if (k.ink) seg(p, [-16, 7, 0, 8, 16, 7], w * 0.6);
  eye(p, -6, 16, 4.6, w * 0.7, v * 0.8, 0.3); eye(p, 6, 16, 4.6, w * 0.7, v * 0.8, 0.3); if (k.ink) seg(p, [-4, 24.5, 0, slop ? 23 : 25.5, 4, 24.5], w * 0.7);
  F(p, '-7,-4! 7,-4! 7,3! -7,3! z', C.sun, w * 0.6, slop * -9 + 10, 0, 0.2); // the sponge
  if (slop && k.ink) for (const i of [0, 1, 2]) p.shape(circle(slop * (20 + i * 7), 2 + i * i * 6, 2.4, 3.4), C.sky, w * 0.4);
  c.restore();
  if (k.ink) { const z = 1 - Math.abs(a); p.scrib(circle(Math.sin(a) * (R + 20), 6, 20 * z + 6, 4), '#7f6bd6', 2.4, 4, 0.1, 2); }
  k.end();
}
