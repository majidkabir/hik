// 17 pram. A baby is asleep in it. A loud hiccup within 5 m wakes it, and every window in the street opens.
// Size: 1.05 m long with the handle, 1.05 m to the top of the hood (he walks past it; if he must, he can hop the low end, 0.7 m).
// Idle: the blanket breathes, the dummy goes in and out, a star swings from the hood, z's. Tell: all of that says "asleep", and so "quiet".
// stir 0..1: a middling hiccup. It turns over and one eye comes open, looks at him, and shuts. awake 0..1: it sits up and lets everybody know. Nobody is hurt and nobody is sad; it is only very, very loud.
import { type Base, type Ctx, C, circle, clamp, eye, F, seg, shut, smooth, spline, start, ticks, wheel, zzz } from './kit';

export interface PramState extends Base {
  stir?: number;  // 0..1..0 the warning
  awake?: number; // 0..1 up it comes
  roll?: number;  // metres it has been rocked along, for the wheels
}
export function draw(ctx: Ctx, s: PramState): void {
  const k = start(ctx, s, 107), { p, w, t, c } = k, st = smooth(s.stir ?? 0), aw = smooth(s.awake ?? 0), rock = aw * (k.calm ? 0.03 : Math.sin(t * 17) * 0.05), br = k.calm || aw ? 0 : Math.sin(t * 1.6);
  c.save(); c.translate(50, -14); c.rotate(rock); c.translate(-50, 14);
  // springs and wheels
  seg(p, [24, -15, 38, -34, 50, -38], w * 1.1); seg(p, [76, -15, 62, -34, 50, -38], w * 1.1);
  wheel(k, 24, -15, 15, (s.roll ?? 0) / 0.15, '#fff', C.steel, 3); wheel(k, 76, -15, 15, (s.roll ?? 0) / 0.15 + 0.5, '#fff', C.steel, 3);
  // handle
  seg(p, [88, -62, 100, -80, 108, -97], w * 1.3); p.tube({ closed: false, p: [101, -98, 108, -98, 115, -96] }, 4.5, C.dark, w * 0.6);
  // the hood, from behind which the star hangs
  p.shape(spline([[52, -66, 1], [54, -88], [70, -103], [92, -98, 1], [93, -66, 1]], true), C.plum, w); if (k.ink) { seg(p, [92, -68, 76, -84, 62, -96], w * 0.6, '#fff'); seg(p, [92, -68, 68, -76, 54, -84], w * 0.6, '#fff'); }
  { const a = k.calm ? 0.1 : Math.sin(t * 2.4) * 0.35 + rock * 6, x = 54 + Math.sin(a) * 15, y = -86 + Math.cos(a) * 15; seg(p, [54, -87, x, y], w * 0.5); F(p, '0,-6! 2,-2! 6,-2! 3,1! 4,6! 0,3! -4,6! -3,1! -6,-2! -2,-2! z', C.sun, w * 0.5, x, y + 4, a); }
  // the baby
  if (aw > 0.05) {
    const up = aw * 24, hx = 42, hy = -72 - up, yell = k.calm ? 1 : 0.85 + Math.sin(t * 26) * 0.15;
    p.shape(spline([[hx - 13, -60, 1], [hx - 12, hy + 16], [hx, hy + 10], [hx + 12, hy + 16], [hx + 13, -60, 1]], true), '#fff', w * 0.9);
    for (const d of [-1, 1]) { seg(p, [hx + d * 10, hy + 18, hx + d * 19, hy + 8, hx + d * 22, hy - 6 * aw], w * 1.6, C.pale); p.shape(circle(hx + d * 22, hy - 8 * aw, 4.4), C.pale, w * 0.7); }
    p.shape(circle(hx, hy, 14, 13.4), C.pale, w); if (k.ink) seg(p, [hx - 2, hy - 13, hx + 2, hy - 19, hx + 6, hy - 15], w * 0.7);
    shut(p, hx - 7, hy - 5, 3.4, w); shut(p, hx + 6, hy - 5, 3.4, w); p.shape(circle(hx, hy + 4.5, 6.4 * yell, 5.6 * yell), '#5c0a2c', w * 0.7); if (k.ink) p.fill(circle(hx, hy + 7.5, 3.4, 2), '#ff4b6e');
    ticks(k, hx, hy, 21, 9 + 5 * yell, 7, -3.4, 0.25, undefined, 1.05); if (k.ink) { const f = clamp((s.awake ?? 0) * 1.4), dx = hx - 26 - f * 26, dy = hy - 10 - Math.sin(f * 3) * 30; p.shape(circle(dx, dy, 4.6), C.sun, w * 0.6); p.line(circle(dx - 5, dy + 3, 3.4), w * 0.7, C.sun); } // and there goes the dummy
  } else {
    const hx = 54 - st * 6, hy = -70 - st * 3, dm = k.calm ? 0 : Math.sin(t * 3.2) * 1.2;
    p.shape(circle(hx, hy, 12.5, 12), C.pale, w); if (k.ink) seg(p, [hx + 2, hy - 12, hx + 5, hy - 17, hx + 9, hy - 13], w * 0.7);
    if (st > 0.4) { eye(p, hx - 7, hy - 1, 4.4, w * 0.8, -0.7, 0.2); shut(p, hx + 3, hy - 1, 3, w); } else { shut(p, hx - 7, hy - 1, 3, w); shut(p, hx + 3, hy - 1, 3, w); }
    p.shape(circle(hx - 3 - dm, hy + 7, 3.6), C.sun, w * 0.6); p.line(circle(hx - 8 - dm, hy + 8, 2.8), w * 0.7, C.sun);
  }
  // the body of the pram, the blanket over its edge
  p.shape(spline([[8, -62, 1], [92, -64, 1], [92, -50], [80, -36], [50, -32], [20, -36], [8, -50]], true), C.plum, w * 1.05);
  if (k.ink) seg(p, [14, -45, 50, -40, 86, -46], w * 0.7, '#fff');
  if (aw < 0.5) { p.shape(spline([[8, -62, 1], [14, -70 - br * 1.5 - st * 3], [28, -73 - br * 2.5 - st * 2], [42, -68 - br], [46, -62, 1], [44, -52, 1], [9, -53, 1]], true), C.sun, w * 0.9); if (k.ink) { seg(p, [20, -70 - br * 2, 19, -54], w * 0.9, '#fff'); seg(p, [32, -71 - br * 2, 32, -54], w * 0.9, '#fff'); } }
  else { F(p, '6,-62! 30,-64! 34,-50! 20,-46 8,-48! z', C.sun, w * 0.9); }
  c.restore();
  if (aw < 0.05 && st < 0.3) zzz(k, 58, -108, 0.85, -1);
  if (st > 0.4 && aw < 0.05) { seg(p, [30, -92, 33, -99, 39, -98, 40, -92, 36, -88, 36, -84], w * 0.8); p.shape(circle(36, -79, 2), p.ink, w * 0.3); }
  k.end();
}
