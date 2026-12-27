// 43 photo. A street photographer with a camera on three legs. A flash takes his picture in whatever pose he is in, and it goes on the fridge. Twelve poses to collect.
// Size: 1.1 m wide with the tripod, the camera at 1.25 m, the flash pan at 1.8 m. He stands beside the way.
// Idle: he is under the black cloth, only legs and one arm; the lens is an eye and follows him. Tell: the arm goes up with three, two, one fingers (count 3..1), and the lens opens wide.
// flash 0..1: a white star as big as the camera, gone in a tenth. After it (got 0..1) he comes out from under the cloth and holds the picture up: a small square with a pink blot and an orange hat on it.
import { type Base, type Ctx, C, circle, clamp, F, limb, poly, seg, shut, smooth, start, ticks } from './kit';

export interface PhotoState extends Base {
  count?: 0 | 1 | 2 | 3; // fingers in the air: 3, 2, 1, then the flash. 0 or not said: none
  flash?: number;        // 0..1 through the flash (keep it under 0.15 s)
  got?: number;          // 0..1 he shows the picture
}
export function draw(ctx: Ctx, s: PhotoState): void {
  const k = start(ctx, s, 251), { p, w, t, c } = k, n = s.count ?? 0, fl = clamp(s.flash ?? 0), got = smooth(s.got ?? 0), X = 70;
  for (const d of [-1, 1]) { limb(p, X + d * 7, -70, X + d * 10, -6, d * 2, 8.5, '#8a5a3a', w); F(p, '-10,-7! 6,-7 9,0! -10,0! z', C.dark, w * 0.7, X + d * 10 - 2, 0); }
  // tripod and camera
  for (const x of [8, 30, 52]) seg(p, [30, -104, (30 + x) / 2, -52, x, 0], w * 1.3, C.wood);
  F(p, '8,-140! 52,-141! 53,-104! 7,-103! z', C.wood, w * 1.05); F(p, '-2,-134! 8,-132! 8,-112! -2,-110! z', C.dark, w * 0.8);
  { const open = n ? 1 : 0, lx = fl ? 0 : -0.5; p.shape(circle(-4, -122, 10 + open * 2), '#fff', w * 0.9); p.shape(circle(-4 + lx * 3, -122, 4 + open * 2.5), p.ink, w * 0.3); if (k.ink) seg(p, [-9, -128, -6, -130], w * 0.7, '#fff'); }
  seg(p, [44, -140, 46, -160, 46, -172], w); F(p, '34,-172! 58,-173! 54,-186! 38,-185! z', C.grey, w * 0.8); // the flash pan
  if (got > 0.3) { // out from under the cloth, pleased
    p.shape({ closed: true, p: [X - 16, -128, X + 16, -128, X + 18, -68, X - 18, -68] }, C.plum, w); const hy = -144; p.shape(circle(X, hy, 14), C.tan, w); F(p, '-15,-3 -9,-14 8,-15 15,-4 0,-8 z', C.dark, w * 0.7, X, hy - 3); shut(p, X - 7, hy, 3, w, true); shut(p, X + 3, hy, 3, w, true); if (k.ink) { seg(p, [X - 8, hy + 6, X - 2, hy + 9, X + 5, hy + 6], w * 0.8); seg(p, [X - 12, hy + 3, X - 2, hy + 4.5, X + 8, hy + 3], w * 1.3, C.dark); }
    limb(p, X - 14, -122, X - 36, -150 - got * 14, 7, 7, C.plum, w); c.save(); c.translate(X - 40, -168 - got * 14); c.rotate(-0.12 + (k.calm ? 0 : Math.sin(t * 9) * 0.05)); p.shape(poly([-17, -20, 17, -20, 17, 20, -17, 20]), '#fff', w * 0.9); if (k.ink) { p.fill(poly([-13, -16, 13, -16, 13, 10, -13, 10]), '#ffe9a8'); p.fill(circle(0, 2, 6, 7), C.pink); F(p, '-5,-4! 0,-13! 5,-4! z', C.hat, w * 0.4); } c.restore();
  } else { // under the cloth
    p.shape({ closed: true, p: [48, -146, 66, -152, 84, -142, 92, -112, 90, -66, 54, -64, 50, -104] }, C.dark, w); if (k.ink) { seg(p, [60, -140, 62, -112, 58, -76], w * 0.6, '#6d7380'); seg(p, [76, -138, 80, -110, 78, -74], w * 0.6, '#6d7380'); }
    const ay = n ? -176 : -96, ax = n ? X + 26 : X + 30; limb(p, X + 14, -122, ax, ay, n ? -8 : 8, 7, C.plum, w); p.shape(circle(ax, ay - 2, 5.4), C.tan, w * 0.7); for (let i = 0; i < n; i++) seg(p, [ax + (i - (n - 1) / 2) * 5, ay - 6, ax + (i - (n - 1) / 2) * 7, ay - 17], w * 1.3, C.tan); if (n) ticks(k, ax, ay - 16, 9, 6, 3, -2.3, -0.8, undefined, 0.7);
  }
  if (fl > 0 && fl < 1) { const r = 30 + Math.sin(fl * Math.PI) * 60, q: number[] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, R = i % 2 ? r * 0.45 : r; q.push(46 + Math.cos(a) * R, -180 + Math.sin(a) * R); } p.shape({ closed: true, p: q }, '#fff', w * 0.9); }
  k.end();
}
