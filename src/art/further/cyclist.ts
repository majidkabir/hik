// 9 cyclist. Comes from behind, rings, and passes close. The right thing to do is nothing: a jump at that moment meets the bicycle.
// Size: 1.75 m long, the rider's head is at 1.75 m. It rides to the right, so it is drawn facing right; the caller moves it (origin: the back of the back wheel).
// Idle: pedals, wheels, a scarf that flies behind. Tell: the bell (bell 0..1: the bell jumps, rings fly off it; the game should show it at the left edge 0.45 s before the wheel is there).
// If he does jump into it nobody falls: the front wheel wags, her feet leave the pedals, the bread hops in the basket.
import { type Base, type Ctx, C, circle, clamp, eye, F, limb, poly, seg, shut, smooth, spline, start, ticks, wheel } from './kit';

export interface CyclistState extends Base {
  bell?: number;   // 0..1 how hard she rings
  wave?: number;   // 0..1 a hand goes up: thanks for standing still
  wobble?: number; // 1..0 after he jumped into her way
  speed?: number;  // metres a second, for wheels and pedals; 6 if not said
  lamp?: boolean;  // the front lamp is on (night)
}
export function draw(ctx: Ctx, s: CyclistState): void {
  const k = start(ctx, s, 73), { p, w, t, c } = k, bell = clamp(s.bell ?? 0), wave = smooth(s.wave ?? 0), wob = clamp(s.wobble ?? 0), turn = k.calm ? 0.6 : (t * (s.speed ?? 6)) / 0.3, wag = k.calm ? wob * 0.2 : Math.sin(t * 21) * 0.3 * wob;
  const ped = turn * 0.45, bx = 80, by = -34, feet = [0, Math.PI].map((a) => [bx + Math.cos(ped + a) * 12, by + Math.sin(ped + a) * 12]);
  const bounce = k.calm ? 0 : Math.abs(Math.sin(t * 9)) * 1.2 + wob * Math.sin(t * 30) * 2;
  if (s.lamp && k.ink) { c.globalAlpha = 0.5; p.scrib(poly([134, -78, 250, -46, 262, -2, 150, -2]), '#ffe14d', 5, 9, -1.1, 5); c.globalAlpha = 1; }
  // the far leg, behind the frame
  const leg = (i: number): void => { const [fx, fy] = wob > 0.3 ? [bx + (i ? 44 : -30), by - 26 - i * 14] : feet[i]; limb(p, 66, -84 - bounce, fx, fy - 4, wob > 0.3 ? 4 : -13, 6, i ? '#3a3550' : '#4a4563', w); F(p, '-7,-4! 5,-5 9,1! -7,2! z', C.wood, w * 0.7, fx, fy - 1, wob > 0.3 ? -0.6 : 0); };
  leg(1);
  wheel(k, 32, -30, 29, turn, '#fff', C.steel, 3); if (k.ink) p.line(circle(32, -30, 29), w * 1.5);
  c.save(); c.translate(128, -84); c.rotate(wag); c.translate(-128, 84);
  wheel(k, 140, -30, 29, turn, '#fff', C.steel, 3); if (k.ink) p.line(circle(140, -30, 29), w * 1.5);
  seg(p, [128, -86, 134, -58, 140, -30], w * 1.7, C.red);
  c.restore();
  // frame
  seg(p, [32, -30, 56, -54, bx, by], w * 1.6, C.red); seg(p, [32, -30, 48, -55, 62, -78], w * 1.6, C.red); seg(p, [62, -80, 70, -56, bx, by], w * 1.7, C.red); seg(p, [bx, by, 104, -58, 127, -80], w * 1.9, C.red); seg(p, [64, -74, 96, -78, 128, -84], w * 1.7, C.red);
  p.line(circle(bx, by, 7), w * 0.9); seg(p, [feet[0][0], feet[0][1], bx, by, feet[1][0], feet[1][1]], w * 1.1);
  F(p, '-12,-3! 8,-5 12,0 4,4 -11,3 z', C.dark, w * 0.8, 64, -84 - bounce * 0.4); // saddle
  p.shape(poly([4, -58, 34, -60, 36, -64, 4, -62]), C.steel, w * 0.5); // carrier
  // the handlebar, the bell on it, a basket with tomorrow's bread
  c.save(); c.translate(128, -84); c.rotate(wag * 0.7); c.translate(-128, 84);
  seg(p, [128, -84, 127, -98, 122, -106], w * 1.5); seg(p, [124, -105, 116, -107, 106, -103], w * 1.5);
  const hop = wob * (k.calm ? 6 : Math.abs(Math.sin(t * 17)) * 12);
  c.save(); c.translate(0, -hop); p.tube(poly([139, -104, 163, -131], false), 6, '#e8b05a', w * 0.7); if (k.ink) for (const f of [0.25, 0.5, 0.75]) seg(p, [139 + 24 * f - 2, -104 - 27 * f - 2.4, 139 + 24 * f + 2.4, -104 - 27 * f + 1], w * 0.5); c.restore();
  F(p, '132,-106! 160,-108! 156,-82! 136,-81! z', C.straw, w * 0.9); if (k.ink) { seg(p, [133, -98, 158, -100], w * 0.55); seg(p, [134, -90, 157, -91], w * 0.55); seg(p, [146, -106, 146, -82], w * 0.55); }
  if (s.lamp) p.shape(circle(131, -74, 4.5), '#ffe14d', w * 0.7);
  const jump = bell * (k.calm ? 2 : Math.abs(Math.sin(t * 38)) * 3); p.shape(circle(119, -112 - jump, 5.4), C.sun, w * 0.8); if (k.ink) seg(p, [116.5, -113 - jump, 119, -114.5 - jump], w * 0.6, '#fff');
  c.restore();
  if (bell > 0.05) { ticks(k, 119, -114, 9, 5 + 7 * bell, 5, -2.9, -0.25, undefined, 0.9); if (bell > 0.5) ticks(k, 119, -114, 21 + (k.calm ? 0 : (t * 40) % 6), 5, 4, -2.6, -0.55, undefined, 0.7); }
  // she sits bolt upright, as on every bicycle in this town
  const hy = -150 - bounce, sx = 73, sy = -128 - bounce;
  { const q: number[][] = [[sx - 2, sy - 6]], n = 5; for (let i = 1; i <= n; i++) q.push([sx - 2 - i * 13, sy - 9 + Math.sin((k.calm ? 1 : t * 8) - i * 1.1) * (2 + i * 1.6) + wob * (i % 2 ? 6 : -6)]); p.tube(spline(q, false), 6.5, C.sun, w * 0.7); if (k.ink) for (let i = 1; i < n; i++) seg(p, [q[i][0] + 3, q[i][1] - 3.4, q[i][0] + 4, q[i][1] + 3.4], w * 1.1, '#fff'); }
  p.shape(spline([[sx - 10, sy - 4], [sx + 4, sy - 9], [sx + 12, sy - 2], [80, -100 - bounce], [78, -78 - bounce, 1], [52, -76 - bounce, 1], [56, -100 - bounce]], true), C.violet, w);
  leg(0);
  // arms: both on the bar, or one in the air
  limb(p, sx + 6, sy + 2, 110, -105, 9, 5.4, C.violet, w); p.shape(circle(111, -105, 4), C.pale, w * 0.6);
  if (wave > 0.02) { const ax = sx - 6 - wave * 8 + (k.calm ? 0 : Math.sin(t * 13) * 5 * wave), ay = sy - 50 * wave; limb(p, sx - 4, sy + 2, ax, ay, 8, 5.4, C.violet, w); p.shape(circle(ax, ay - 5, 6.5, 7.5), C.pale, w * 0.7); if (wave > 0.6) ticks(k, ax, ay - 6, 12, 6, 3, -2.5, -0.7, undefined, 0.7); }
  p.shape(circle(sx + 5, hy, 12, 12.6), C.pale, w); p.shape(circle(sx - 7, hy - 9, 7, 6.4), '#e9e6ef', w * 0.8); F(p, '-11,-4 -5,-13 6,-13 12,-5 3,-9 z', '#e9e6ef', w * 0.6, sx + 5, hy);
  if (wob > 0.3) { eye(p, sx + 6, hy - 1, 4.3, w * 0.8, 0.5, 0.4); eye(p, sx + 14, hy - 1, 4, w * 0.8, 0.5, 0.4); p.shape(circle(sx + 11, hy + 7.5, 2.6, 3), '#5c0a2c', w * 0.5); }
  else if (wave > 0.4) { shut(p, sx + 6, hy - 1, 3, w, true); shut(p, sx + 13, hy - 1, 3, w, true); if (k.ink) seg(p, [sx + 5, hy + 6, sx + 10, hy + 8, sx + 15, hy + 5], w * 0.7); }
  else { eye(p, sx + 6, hy - 1, 3.6, w * 0.8, 0.7, 0.2); eye(p, sx + 13.5, hy - 1, 3.4, w * 0.8, 0.7, 0.2); if (k.ink) { if (bell > 0.3) seg(p, [sx + 6, hy + 7, sx + 10, hy + 6, sx + 14, hy + 7], w * 0.7); else seg(p, [sx + 7, hy + 7, sx + 13, hy + 6.5], w * 0.7); } }
  if (k.ink) seg(p, [sx + 16, hy + 1, sx + 19.5, hy + 3, sx + 16.5, hy + 4.5], w * 0.6); // a nose that points where she is going
  k.end();
}
