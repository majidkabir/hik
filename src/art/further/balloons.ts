// 38 balloons. Three balloons tied to a railing. Catch them and he falls three times slower, across wide holes.
// Size: the knot is at 1.15 m, the balloons between 1.5 and 2.3 m, 0.38 m across each. He takes them with a small hop.
// Idle: they nod against each other and each has a face; they watch him. Tell: they strain at the string towards the hole behind them.
// held: only the bunch, origin at his hand; the strings meet there. strain 0..1: they carry him, cheeks out, the strings straight. away 0..1: he let go (or landed) and they are off, pleased with themselves.
import { type Base, type Ctx, C, circle, clamp, eye, F, seg, shut, smooth, spline, start } from './kit';

export interface BalloonsState extends Base {
  bare?: boolean;  // somebody has them: only the railing
  held?: boolean;  // in his hand: the origin is his hand, not the pavement
  strain?: number; // 0..1 they are carrying him
  away?: number;   // 0..1 they fly off, up and to the right
}
const COL = [C.red, C.sun, C.sky];
export function draw(ctx: Ctx, s: BalloonsState): void {
  const k = start(ctx, s, 227), { p, w, t, c } = k, st = smooth(s.strain ?? 0), aw = clamp(s.away ?? 0), kx = s.held ? 0 : 12, ky = s.held ? 0 : -115;
  if (!s.held) { seg(p, [12, 0, 12, -60, 12, -118], w * 1.5, C.steel); F(p, '2,0! 3,-8! 21,-8! 22,0! z', C.dark, w * 0.8); p.shape(circle(12, -120, 5), C.steel, w * 0.7); }
  c.save(); c.translate(aw * aw * 150, -aw * 260);
  if (!s.bare) [0, 1, 2].forEach((i) => {
    const sway = k.calm ? 0 : Math.sin(t * 1.7 + i * 2.1) * 5 * (1 - st), bx = kx + [-22, 4, 30][i] * (1 - st * 0.35) + sway + (s.held ? 0 : 10), by = ky - [70, 100, 74][i] - st * 12, r = 19;
    p.line(spline([[kx, ky], [(kx + bx) / 2 + (1 - st) * (i - 1) * 6, (ky + by) / 2 + 12], [bx, by + r + 4]], false), w * 0.6);
    p.shape(spline([[bx - r, by - 2], [bx - r * 0.7, by - r], [bx + r * 0.7, by - r], [bx + r, by - 2], [bx + r * 0.6, by + r * 0.85], [bx, by + r + 2], [bx - r * 0.6, by + r * 0.85]], true), COL[i], w); F(p, '0,0! -4,6! 4,6! z', COL[i], w * 0.5, bx, by + r + 1);
    if (k.ink) seg(p, [bx - r * 0.55, by - r * 0.5, bx - r * 0.3, by - r * 0.72], w * 1.1, '#fff');
    if (aw > 0.2) { shut(p, bx - 6, by, 3, w, true); shut(p, bx + 6, by, 3, w, true); if (k.ink) seg(p, [bx - 5, by + 8, bx, by + 10, bx + 5, by + 8], w * 0.7); }
    else { eye(p, bx - 6, by, 4, w * 0.7, -k.look * 0.6, st ? 0.8 : 0.5); eye(p, bx + 6, by, 4, w * 0.7, -k.look * 0.6, st ? 0.8 : 0.5); if (st > 0.5) { for (const d of [-1, 1]) p.shape(circle(bx + d * 11, by + 7, 4), '#fff', w * 0.4); if (k.ink) seg(p, [bx - 3, by + 9, bx + 3, by + 9], w * 0.7); } else if (k.ink) seg(p, [bx - 4, by + 8, bx, by + 9.5, bx + 4, by + 8], w * 0.7); }
  });
  c.restore();
  k.end();
}
