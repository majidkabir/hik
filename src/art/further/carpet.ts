// 59 carpet. A red carpet unrolls towards him along the pavement. On it he walks proud, with no hiccups of his own: a stretch of peace.
// Size: the origin is the FAR end, where it is fixed between two brass posts; it lies to the left of that, `len` metres unrolled, and the roll at its near end is 0.3 m high at first and gets smaller.
// Idle: laid out, its fringe lifts in the wind. Tell: the roll comes rolling at him, with a face on its end that is very pleased to see him, and a thump at each turn.
// on 0..1: he is on it: the edge lights up in small stars, one after the other.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, start, ticks } from './kit';

export interface CarpetState extends Base {
  len?: number;  // metres unrolled so far
  full?: number; // metres it has in all, 12 if not said
  on?: number;   // 0..1
}
export function draw(ctx: Ctx, s: CarpetState): void {
  const k = start(ctx, s, 347), { p, w, t, c } = k, full = s.full ?? 12, len = clamp(s.len ?? full, 0, full), L = len * 100, left = 1 - len / full, r = 5 + 11 * Math.sqrt(left), rolling = left > 0.01;
  for (const x of [-10, 26]) { seg(p, [x, 0, x, -50, x, -84], w * 1.5, C.sun); p.shape(circle(x, -88, 5.5), C.sun, w * 0.7); F(p, '-8,0! 8,0! 6,-6! -6,-6! z', C.sun, w * 0.7, x, 0); } p.line({ closed: false, p: [-10, -78, 8, -66, 26, -78] }, w * 1.3, C.violet);
  if (L > 4) { p.shape(poly([-L, 1, 0, 1, 0, 10, -L, 10]), C.red, w); if (k.ink) { seg(p, [-L + 2, 2.6, -L / 2, 3, -2, 2.6], w * 0.7, C.sun); seg(p, [-L + 2, 8.4, -L / 2, 8, -2, 8.4], w * 0.7, C.sun); const on = clamp(s.on ?? 0); if (on > 0) for (let x = 40; x < L; x += 90) if (((x / 90 + (k.calm ? 0 : t * 4)) | 0) % 3 === 0) { seg(p, [-x - 5, -3, -x + 5, -3], w * 0.6, C.sun); seg(p, [-x, -8, -x, 2], w * 0.6, C.sun); } } }
  if (rolling) { const a = -(len * 100) / r, hop = k.calm ? 0 : Math.abs(Math.sin(a * 0.5)) * 2; c.save(); c.translate(-L - r * 0.4, -r - hop); p.shape(circle(0, 0, r + 2), C.red, w * 1.05); if (k.ink) { const q: number[] = []; for (let i = 0; i < 16; i++) { const b = a + i * 0.7, rr = (r - 1) * (1 - i / 22); q.push(Math.cos(b) * rr, Math.sin(b) * rr); } p.line({ closed: false, p: q }, w * 0.6, '#8a0f1c'); }
    if (r > 9) { eye(p, -4, -2, 3.2, w * 0.6, -0.7, 0); eye(p, 4, -2, 3.2, w * 0.6, -0.7, 0); if (k.ink) seg(p, [-4, 4, 0, 6, 4, 4], w * 0.7, '#fff'); } c.restore(); if (!k.calm && Math.sin(a) > 0.8) ticks(k, -L - r * 1.6, -2, 3, 7, 2, -3.0, -2.3, undefined, 0.8); }
  else if (k.ink) for (let i = 0; i < 5; i++) seg(p, [-L - 2, 2 + i * 2, -L - 9 - (k.calm ? 0 : Math.sin(t * 6 + i) * 2), 1 + i * 2.2], w * 0.6, C.sun); // the fringe
  k.end();
}
