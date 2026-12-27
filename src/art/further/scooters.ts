// 45 scooters. Three children on scooters, low and fast, one after another from the front. Three quick hops.
// This draws ONE of them (kid 0, 1 or 2: three helmets, three scooters); the game sends three, a hop apart.
// Size: 0.75 m long, 0.8 m to the top of the helmet: crouched low over the handlebar, so one small hop clears each. They come from the right, so they face left.
// Idle: one foot pushes, the scarf or the plaits fly behind, the tongue is out. Tell: each rings a small bell before it is in the picture (bell 0..1), and they come in the order red, yellow, blue.
// whee 0..1: he went over; the child looks up after him with its mouth open, delighted. Nobody is ever touched.
import { type Base, type Ctx, C, circle, clamp, eye, F, limb, seg, spline, start, ticks, wheel } from './kit';

export interface ScootersState extends Base {
  kid?: 0 | 1 | 2;
  bell?: number; // 0..1
  whee?: number; // 0..1
}
export function draw(ctx: Ctx, s: ScootersState): void {
  const k = start(ctx, s, 263), { p, w, t } = k, kid = s.kid ?? 0, col = [C.red, C.sun, C.sky][kid], shirt = [C.green, C.violet, C.orange][kid], whee = clamp(s.whee ?? 0), a = k.calm ? 1 : t * 10 + kid * 2, push = Math.sin(a), turn = k.calm ? 0.5 : t * 24;
  if (!k.calm) for (const [y, l] of [[-52, 30], [-30, 44], [-12, 26]]) seg(p, [80, y, 80 + l * 0.5, y - 1, 80 + l, y], w * 0.7);
  limb(p, 50, -34, 60 + push * 14, -4 - Math.max(0, -Math.cos(a)) * 8, -5, 5.5, C.tan, w); F(p, '-7,-5! 4,-5 6,0! -7,0! z', C.dark, w * 0.6, 60 + push * 14, -1 - Math.max(0, -Math.cos(a)) * 8); // the pushing leg
  wheel(k, 12, -8, 8, -turn, C.dark, '#fff', 1); wheel(k, 60, -8, 8, -turn, C.dark, '#fff', 1); seg(p, [12, -9, 36, -7, 60, -9], w * 2, col); seg(p, [12, -10, 13, -40, 14, -62], w * 1.5, col); seg(p, [6, -62, 14, -63, 22, -62], w * 1.6);
  limb(p, 46, -34, 40, -10, 5, 5.5, C.tan, w); F(p, '-7,-5! 4,-5 6,0! -7,0! z', C.dark, w * 0.6, 37, -9);
  p.shape(spline([[30, -56, 1], [44, -58], [56, -44], [54, -30, 1], [40, -28, 1], [34, -40]], true), shirt, w); limb(p, 36, -52, 18, -61, -5, 4.6, shirt, w); p.shape(circle(17, -62, 3.6), C.tan, w * 0.6);
  const hx = 28, hy = -66 - whee * 3; if (kid !== 1) p.tube({ closed: false, p: [hx + 10, hy + 6, hx + 22, hy + 4 + Math.sin(a) * 3, hx + 34, hy + 8 + Math.sin(a + 1) * 4] }, 4, kid ? '#2b1b14' : C.sun, w * 0.6);
  p.shape(circle(hx, hy, 11.5), C.tan, w); p.shape({ closed: true, p: [hx - 12, hy - 2, hx - 10, hy - 10, hx, hy - 14, hx + 10, hy - 10, hx + 12, hy - 2, hx, hy - 5] }, col, w * 0.9);
  if (whee > 0.3) { eye(p, hx - 5, hy + 1, 3.6, w * 0.7, -0.3, -0.9); eye(p, hx + 3, hy + 1, 3.6, w * 0.7, -0.3, -0.9); p.shape(circle(hx - 2, hy + 7.5, 3, 2.6), '#5c0a2c', w * 0.5); } else { eye(p, hx - 6, hy + 1, 3.4, w * 0.7, -0.8, 0); eye(p, hx + 2, hy + 1, 3.4, w * 0.7, -0.8, 0); if (k.ink) { seg(p, [hx - 6, hy + 7, hx, hy + 7], w * 0.6); p.fill(circle(hx - 5, hy + 8.4, 2, 1.6), '#ff4b6e'); } }
  if ((s.bell ?? 0) > 0.1) { p.shape(circle(8, -67, 4), C.sun, w * 0.6); ticks(k, 8, -68, 7, 6 + 5 * (s.bell ?? 0), 4, -3.0, -0.6, undefined, 0.8); }
  k.end();
}
