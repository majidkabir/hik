// 35 beachball. A beach ball bounces along the pavement towards him, high then low. Walk under the high bounce, hop the low one.
// Size: 0.6 m across. The caller moves it; `y` is how high its underside is above the pavement.
// It has no idle: it is always on its way. Tell: its shadow on the pavement (small when it is high, and it is there before the ball lands), and dots that show the bow it has just flown.
// land 0..1: it is on the pavement and goes flat, then round again. A small paper flag stuck in its valve points the way it turns.
import { type Base, type Ctx, C, circle, clamp, F, seg, start, ticks } from './kit';

export interface BeachballState extends Base {
  y?: number;     // metres from the pavement to its underside
  spin?: number;  // radians
  land?: number;  // 1..0 it has just hit the pavement
  trail?: { x: number; y: number }[]; // where its middle was, a few moments back, metres from the origin (y up): drawn as dots
}
const COLS = [C.red, '#fff', C.sun, '#fff', C.sky, '#fff'];
export function draw(ctx: Ctx, s: BeachballState): void {
  const k = start(ctx, s, 197), { p, w, c } = k, y = (s.y ?? 0) * 100, ld = clamp(s.land ?? 0), fl = Math.sin(ld * Math.PI) * 0.3 + (ld > 0.6 ? 0.2 : 0), R = 30, spin = s.spin ?? 0;
  if (k.ink) { const z = clamp(1 - y / 260, 0.3, 1); p.scrib(circle(R, 6, R * z * 1.1, 5 * z), '#7f6bd6', 2.4, 4, 0.1, 2); } // its shadow
  for (const d of s.trail ?? []) p.shape(circle(d.x * 100, -d.y * 100, 3), '#fff', w * 0.5);
  c.save(); c.translate(R, -y - R * (1 - fl)); c.scale(1 + fl * 0.5, 1 - fl);
  p.shape(circle(0, 0, R), '#fff', w * 1.05);
  if (k.ink) { for (let i = 0; i < 6; i++) { const a0 = spin + (i / 6) * Math.PI * 2, a1 = a0 + Math.PI / 3, q: number[] = [0, 0]; for (let j = 0; j <= 4; j++) { const a = a0 + ((a1 - a0) * j) / 4; q.push(Math.cos(a) * R * 0.97, Math.sin(a) * R * 0.97); } if (COLS[i] !== '#fff') p.fill({ closed: true, p: q }, COLS[i]); } p.line(circle(0, 0, R), w * 1.05); p.shape(circle(0, 0, 5), '#fff', w * 0.6); seg(p, [-12, -17, -6, -21, 1, -22], w * 0.9, '#fff'); }
  c.rotate(spin); seg(p, [0, -R, 0, -R - 13], w * 0.7); F(p, '0,-13! 11,-9! 0,-5! z', C.orange, w * 0.5, 0, -R);
  c.restore();
  if (ld > 0.5) { ticks(k, R - 34, -4, 4, 10, 2, -3.0, -2.4, undefined, 0.8); ticks(k, R + 34, -4, 4, 10, 2, -0.75, -0.15, undefined, 0.8); }
  k.end();
}
