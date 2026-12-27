// 79 skates. A pair of roller skates on the pavement. For 15 s he is faster and cannot duck: jump everything.
// Two pictures, as springs.ts has them. 'pair': two skates, each 0.32 m long and 0.24 m high, rolling a hand's width to and fro on the spot, against each other: they cannot stand still, and that is the tell. He walks into them and has them on.
// 'worn': ONE skate for under one of his feet: origin on the pavement under the foot, his sole 0.09 m up. roll: metres travelled, for the wheels. land 0..1: he comes down: sparks from under the wheels. Three speed lines behind it, always.
// left 1..0: how much of the 15 s there is still: under 0.2 the laces trail; off 0..1: it has left his foot and rolls on by itself, to the right, a wheel in the air.
import { type Base, type Ctx, C, clamp, F, type Kit, seg, start, ticks, wheel } from './kit';

export interface SkatesState extends Base {
  mode?: 'pair' | 'worn';
  roll?: number; // metres it has rolled
  land?: number; // 'worn': 0..1 sparks
  left?: number; // 'worn': 1..0 of the 15 s
  off?: number;  // 'worn': 0..1 it rolls away by itself
}
/** The part with the wheels, its middle at x: 9 cm high. */
function truck(k: Kit, x: number, turn: number): void { const { p, w } = k; F(p, '-16,-9! 15,-9! 15,-6! -16,-6! z', C.steel, w * 0.6, x, 0); wheel(k, x - 9, -4.6, 4.6, turn, C.orange, '#fff', 1); wheel(k, x + 9, -4.6, 4.6, turn + 1, C.orange, '#fff', 1); k.p.shape({ closed: true, p: [x + 15, -8, x + 20, -7, x + 20, -3, x + 15, -4] }, C.dark, w * 0.5); }
export function draw(ctx: Ctx, s: SkatesState): void {
  const k = start(ctx, s, 479), { p, w, t, c } = k, roll = (s.roll ?? (k.calm ? 0 : t * 2)) * 22;
  if (s.mode === 'worn') {
    const off = clamp(s.off ?? 0), land = clamp(s.land ?? 0), left = s.left ?? 1;
    c.save(); c.translate(off * 90, 0); c.rotate(-off * 0.35); truck(k, 0, roll + off * 20); if (off > 0) { F(p, '-13,-9! -14,-24 -2,-26! 0,-16 15,-13 16,-9! z', C.sky, w * 0.8); } c.restore();
    if (k.ink) { for (let i = 0; i < 3; i++) seg(p, [-22 - i * 3, -3 - i * 5, -34 - i * 3, -3.5 - i * 5, -46 - (i % 2) * 10, -3 - i * 5], w * 0.6); if (left < 0.2 && !off) seg(p, [-12, -9, -22, -4 + (k.calm ? 0 : Math.sin(t * 20) * 3), -34, -1], w * 0.7, '#fff'); }
    if (land > 0.05 && land < 0.9) { ticks(k, -9, -1, 4, 7 + land * 5, 3, 2.3, 3.5, C.orange, 0.8); ticks(k, 9, -1, 4, 7 + land * 5, 3, -0.4, 0.8, C.orange, 0.8); }
    k.end(); return;
  }
  [0, 1].forEach((i) => { const d = k.calm ? (i ? 4 : -4) : Math.sin(t * 5 + i * Math.PI) * 8, x = 18 + i * 40 + d; truck(k, x, (d / 4.6) * (i ? 1 : -1));
    F(p, '-13,-9! -15,-22 -11,-30! -1,-30! 1,-18 15,-14 17,-9! z', i ? C.sky : C.pink, w, x, 0); F(p, '-15,-30! 1,-30! 1,-25! -15,-25! z', '#fff', w * 0.6, x, 0);
    if (k.ink) { for (const q of [0, 1]) seg(p, [x - 3 + q * 5, -20 + q * 3, x + 4 + q * 5, -23 + q * 3], w * 0.6, '#fff'); if (!k.calm && Math.abs(d) > 7) seg(p, [x - d * 2.6, -4, x - d * 3.4, -4.4, x - d * 4.2, -4], w * 0.6); } });
  k.end();
}
