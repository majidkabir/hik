// 41 blower. A man with a leaf blower, blowing straight at him. Jumps in its wind are a third shorter: hold longer, or go under the wind.
// Size: he is 0.8 m wide and 1.75 m tall and stands beside the way, at the far end of his wind. The wind is a band from 0.5 to 1.5 m above the pavement, `reach` metres long to the left of him.
// Idle: ear muffs on, eyes shut, he hums and sweeps the tube from side to side; he has no idea. Tell: before it starts (rev 0..1) the machine on his back shakes and a puff comes out of the tube; then (on 0..1) long lines and leaves fly left along the whole band.
import { type Base, type Ctx, C, circle, clamp, F, hash, limb, moved, S, seg, shut, spline, start, ticks } from './kit';
import { unturn } from '../lettering';

export interface BlowerState extends Base {
  rev?: number;   // 0..1 it is about to blow
  on?: number;    // 0..1 how hard it blows
  reach?: number; // metres of wind to the left of him, 4 if not said
}
export function draw(ctx: Ctx, s: BlowerState): void {
  const k = start(ctx, s, 239), { p, w, t, c } = k, on = clamp(s.on ?? 0), rev = clamp(s.rev ?? 0), R = (s.reach ?? 4) * 100, sh = (rev || on) && !k.calm ? Math.sin(t * 50) * 1.2 : 0, X = 44, sweep = k.calm ? 0 : Math.sin(t * 1.4) * 0.12 * (1 - on);
  // the wind: drawn first, it goes behind everything
  if (on > 0.05) { for (let i = 0; i < 7; i++) { const f = ((k.calm ? 0.3 : t * 1.6) + hash(i, 2)) % 1, y = -54 - (i * 97) % 92, x = -8 - f * (R - 60), l = 50 + hash(i, 3) * 60; seg(p, [x, y, x - l * 0.5, y + Math.sin(f * 9 + i) * 4, x - l, y], w * (0.6 + on * 0.5)); } if (k.ink) for (let i = 0; i < 5; i++) { const f = ((k.calm ? 0.5 : t * 1.3) + i / 5) % 1; p.shape(moved(S('0,-8 5,-3 6,3 0,9 -6,3 -5,-3 z'), -10 - f * R, -70 - ((i * 53) % 70) + Math.sin(f * 12 + i) * 10, f * 14 + i), [C.orange, C.sun, '#c98a5a'][i % 3], w * 0.5); } }
  for (const d of [-1, 1]) { limb(p, X + d * 8, -80, X + d * 12, -6, d * 2, 9, C.dark, w); F(p, '-10,-7! 6,-7 9,0! -10,0! z', C.wood, w * 0.7, X + d * 12 - 2, 0); }
  F(p, '-13,-22! 13,-22! 15,22! -15,22! z', C.orange, w, X + 22 + sh, -108); p.shape(circle(X + 24 + sh, -108, 8), C.dark, w * 0.6); if (rev > 0.3 || on > 0.3) ticks(k, X + 40, -112, 4, 7, 3, -0.6, 0.6, undefined, 0.8); // the machine on his back
  p.shape(spline([[X - 15, -134, 1], [X + 15, -134, 1], [X + 18, -100], [X + 16, -76, 1], [X - 16, -76, 1], [X - 18, -100]], true), C.green, w);
  c.save(); c.translate(X - 8, -112); c.rotate(sweep - on * 0.06); p.tube({ closed: false, p: [26, 6, 0, 4, -30, 8, -52, 12] }, 9, C.dark, w * 0.8); F(p, '-50,5! -64,3! -64,23! -50,19! z', C.orange, w * 0.8); limb(p, 2, -16, -22, 2, 6, 7, C.green, w); p.shape(circle(-23, 4, 5), C.pale, w * 0.7); c.restore();
  if (rev > 0.3 && on < 0.3) p.shape(circle(X - 84 - rev * 10, -98, 9 + rev * 6, 7 + rev * 4), '#fff', w * 0.6);
  const hy = -150; p.shape(circle(X, hy, 14, 14.6), C.pale, w); F(p, '-14,-4 -8,-15 8,-15 14,-4! -22,-3! -22,0! z', C.sun, w * 0.8, X, hy - 2); p.line({ closed: false, p: [X - 3, hy - 16, X + 6, hy - 19, X + 13, hy - 8] }, w); p.shape(circle(X + 12, hy, 6, 8), C.red, w * 0.7);
  shut(p, X - 8, hy, 3, w, true); if (k.ink) { p.line(circle(X - 9, hy + 8, 2.2), w * 0.6); if (!k.calm && !on && Math.sin(t * 2.5) > 0) { const nx = X - 26, ny = hy - 4 - ((t * 10) % 12); unturn(c, nx - 2.6, nx + 6, () => { p.fill(circle(nx, ny, 2.6, 2), p.ink); seg(p, [nx + 2, ny, nx + 2.4, ny - 9, nx + 6, ny - 7], w * 0.6); }); } }
  k.end();
}
