// 92 lampsabed. The lamps have gone to bed. Every lamp lies across the pavement in a nightcap: what he ducked he now hops.
// One lamp, asleep: 2.4 m long. Its head (the shade, light out) lies on a pillow at the near end and is 0.55 m high with the nightcap; the post lies under a quilt, 0.3 m high, and its iron foot sticks out at the far end, in a sock.
// Idle: it snores: the quilt goes up and down along its whole length, the tassel of the cap goes with it, z's. A moth sleeps on the shade. Tell: it is what always stood there, lying down, and the cap is the palest thing on the pavement.
// stir 0..1: he goes over it: one eye opens and follows him, the light in the shade comes on low for a moment, and goes out. The lamp does not get up for this.
import { type Base, type Ctx, C, circle, eye, F, seg, shut, smooth, spline, start, zzz } from './kit';

export interface LampsabedState extends Base {
  stir?: number; // 0..1 he is going over it
}
export function draw(ctx: Ctx, s: LampsabedState): void {
  const k = start(ctx, s, 571), { p, w, t, c } = k, stir = smooth(s.stir ?? 0), br = k.calm ? 0.5 : (Math.sin(t * 1.5) + 1) / 2, iron = '#2f8f8a', lilac = '#b79aec';
  // the foot, far end, in a sock
  F(p, '-9,-26! 9,-26! 11,-4 4,0! -8,0! z', iron, w, 228, 0); F(p, '-11,-30! 11,-30! 12,-14! -12,-14! z', '#fff', w * 0.8, 228, 0); if (k.ink) for (const y of [-26, -19]) seg(p, [218, y, 238, y], w * 1.2, C.green);
  // the quilt over the post: patches
  { const q: number[][] = [[52, 0, 1], [50, -18], [62, -27 - br * 3]]; for (let i = 1; i <= 5; i++) q.push([62 + i * 26, -28 - br * (3 + Math.sin(i * 1.3) * 2) - (i % 2) * 2]); q.push([214, -22], [220, 0, 1]); p.shape(spline(q, true), C.sky, w * 1.05);
    if (k.ink) { for (let i = 0; i < 4; i++) { const x = 78 + i * 36; p.fill({ closed: true, p: [x, -22 - br * 2, x + 16, -23 - br * 2, x + 15, -8, x - 1, -7] }, [C.pink, C.sun, '#fff', C.green][i]); } for (let i = 0; i < 5; i++) seg(p, [66 + i * 36, -26 - br * 3, 68 + i * 36, -3], w * 0.6); seg(p, [56, -14, 136, -15, 216, -13], w * 0.6); } }
  p.shape(spline([[50, -4, 1], [48, -24], [56, -30 - br * 2], [72, -30 - br * 3], [74, -18], [70, -4, 1]], true), '#fff', w * 0.9); // the turned-down sheet
  // pillow, head, cap
  p.shape(spline([[-12, 0, 1], [-16, -12], [-6, -20], [30, -22], [58, -18], [62, -8], [56, 0, 1]], true), '#fff', w); if (k.ink) seg(p, [-6, -4, 10, -6], w * 0.5, C.steel);
  c.save(); c.translate(26, -24); c.rotate(-Math.PI / 2 + 0.12 + br * 0.03);
  if (stir > 0.3 && k.ink && !p.mono) { c.globalAlpha = 0.5 * stir; p.scrib({ closed: true, p: [-24, 26, 24, 26, 40, 70, -40, 70] }, '#ffe14d', 5, 11, 1.2, 6); c.globalAlpha = 1; }
  F(p, '-30,24! -25,2 -12,-13 12,-13 25,2 30,24! z', iron, w * 1.1); F(p, '-26,20 0,16 26,20 20,27 -20,27 z', stir > 0.3 ? '#ffe14d' : '#fff3cf', w * 0.9);
  c.rotate(Math.PI / 2); // the face, the right way up for somebody lying down
  if (stir > 0.3) { eye(p, 2, -8, 6.4, w * 0.7, 0.3, -0.9); shut(p, 4, 8, 5, w); if (k.ink) seg(p, [-8, -15, 4, -18], w * 0.8); } else { shut(p, 2, -8, 5, w); shut(p, 4, 8, 5, w); }
  if (k.ink) p.line({ closed: false, p: stir > 0.3 ? [16, -4, 18, 0, 16, 4] : [14, -3, 18, 0, 14, 3] }, w * 0.8);
  c.restore();
  { const sw = br * 5; p.shape(spline([[4, -40, 1], [-6, -52], [-22, -52 + sw * 0.3], [-34, -36 + sw], [-30, -30 + sw], [-18, -40], [-4, -32, 1]], true), lilac, w); if (k.ink) { seg(p, [-2, -46, -6, -36], w * 1.4, '#fff'); seg(p, [-14, -51, -17, -41], w * 1.4, '#fff'); } p.shape(circle(-33, -30 + sw, 5.5), '#fff', w * 0.7); F(p, '2,-30! 30,-42! 34,-34! 6,-24! z', '#fff', w * 0.8); }
  if (stir < 0.3) zzz(k, 40, -62, 1, 1); else if (k.ink) { seg(p, [52, -60, 46, -68, 52, -76, 58, -72, 57, -65], w * 0.8); p.fill(circle(55, -55, 1.8), p.ink); }
  k.end();
}
