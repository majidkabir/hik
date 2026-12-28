// 70 snail. A snail. It overtakes him. That is all.
// Size: 0.42 m long, 0.32 m high with the horns up. It goes to the right, a little faster than he walks; the caller moves it.
// Idle: it stretches and gathers itself in waves, the shell bobs a beat behind, and the shell has a racing number. It does not look at him until it is level with him (pass 0..1): then one eye bends back on its stalk to look at him while the other keeps looking where it is going, and three speed lines stand behind it. Past him: both horns up, very straight.
// There is no tell, because there is nothing to do. shy 0..1: he hiccuped beside it: it is in its shell, two eyes in the dark of the door, and the shell keeps sliding.
import { turned } from '../lettering'; // what can be read is not read in a mirror
import { type Base, type Ctx, C, circle, clamp, eye, type Kit, seg, smooth, spline, start } from './kit';

export interface SnailState extends Base {
  pass?: number; // 0..1 it is level with him, and then past
  shy?: number;  // 0..1 in its shell
}
/** A snail going right, its tail at (x, y). z: 1 is 0.42 m. look -1..1: where the back eye looks (1 is back at him). wave: phase of its crawl. */
export function snail(k: Kit, x: number, y: number, z: number, wave: number, look = 0, shy = 0, shell: string = C.orange, num = true): void {
  const { p, c } = k, w = k.w / Math.max(z, 0.62), st = Math.sin(wave) * 3, bob = Math.sin(wave - 1) * 1.2, out = 1 - shy;
  c.save(); c.translate(x, y); c.scale(z, z);
  p.shape(spline([[0, 0, 1], [6, -5], [18, -7], [30 + st, -6 * out - 1], [36 + st * 1.5 + out * 3, -13 * out - 2], [40 + st * 1.5 + out * 2, -4 * out - 1], [34 + st, 0, 1]], true), '#f2e3a8', w);
  if (out > 0.5) { const hx = 36 + st * 1.5, b = smooth(look); for (const [dx, bend] of [[-2, b], [5, 0]]) { const ex = hx + dx - bend * 9, ey = -29 + bend * 4; p.line({ closed: false, p: [hx + dx, -12, hx + dx + 1 - bend * 2, -21, ex, ey + 3] }, w * 0.8); eye(p, ex, ey, 3.3, w * 0.6, bend ? -0.9 : 0.8, bend ? 0.3 : 0); } if (k.ink) seg(p, [hx + 2, -6, hx + 5, -4.5, hx + 7, -6], w * 0.6); }
  c.translate(16, -17 - bob); c.rotate(shy * 0.15);
  p.shape(circle(0, 0, 14, 13.5), shell, w); if (k.ink) { const q: number[] = []; for (let i = 0; i < 13; i++) { const a = 2.6 + i * 0.62, r = 11.5 - i * 0.82; q.push(Math.cos(a) * r, Math.sin(a) * r); } p.line({ closed: false, p: q }, w * 0.7); }
  if (num) { p.shape(circle(0, -1, 6), '#fff', w * 0.5); const m = turned.on ? -1 : 1; if (k.ink) seg(p, [-2 * m, -3, 0.5 * m, -5, 0.5 * m, 3], w * 0.7); }
  if (shy > 0.5) { p.shape(circle(15, 9, 6, 5), '#3a3550', w * 0.5); if (k.ink) for (const d of [-2, 2]) p.fill(circle(15 + d, 9, 1.3), '#fff'); }
  c.restore();
}
export function draw(ctx: Ctx, s: SnailState): void {
  const k = start(ctx, s, 431), { p, w, t } = k, pass = clamp(s.pass ?? 0), shy = smooth(s.shy ?? 0), level = Math.sin(clamp(pass / 0.7) * Math.PI);
  if (k.ink && pass > 0.1 && !shy) for (let i = 0; i < 3; i++) { const y = -8 - i * 9, l = 12 + (i % 2) * 8 + (k.calm ? 0 : Math.sin(t * 20 + i) * 3); seg(p, [-8 - l, y, -8 - l / 2, y - 0.5, -8, y], w * 0.8); }
  snail(k, 0, 0, 1, k.calm ? 1 : t * 6, level, shy);
  k.end();
}
