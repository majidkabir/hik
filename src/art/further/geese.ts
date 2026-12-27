// 44 geese. A goose and her three children walk the same way as he does, slower, in a row. Hiccup behind them and she honks and comes for him: one long hiccup past the whole family.
// Size: 2.1 m from her tail to the first child's beak; she is 0.8 m tall with her neck up, the children 0.35 m. They walk to the right, so they are drawn facing right and the caller moves them.
// Idle: four walks out of step, heads going forward and back; the last child keeps stopping to look at something and running to catch up. Tell: she looks back over her wing at him every few steps (wary 0..1 keeps her looking).
// honk 0..1: her neck goes flat and long towards him, beak wide, wings up, and the children run on ahead. Nobody is ever touched.
import { type Base, type Ctx, C, circle, clamp, F, type Pen, smooth, spline, start, ticks } from './kit';

export interface GeeseState extends Base {
  wary?: number; // 0..1 she keeps her eye on him
  honk?: number; // 0..1 she turns on him
}
function goose(p: Pen, x: number, z: number, w: number, a: number, neck: number, back: number, wings: number, open: number, col: string): void { // neck 0..1 up, back 0..1 head turned to the left
  const c = p.ctx; c.save(); c.translate(x, -Math.abs(Math.sin(a)) * 2); c.scale(z, z); const W = w / Math.max(z, 0.6), nod = Math.sin(a * 2) * 3;
  for (const d of [0, Math.PI]) { const f = Math.sin(a + d); p.line({ closed: false, p: [f * 4, -14, f * 8, -6, f * 10, 0, f * 10 + 6, 0] }, W * 0.9, C.orange); }
  p.shape(spline([[-26, -30, 1], [-12, -36], [10, -34], [20, -24], [14, -12], [-8, -10], [-20, -18]], true), col, W);
  if (wings > 0.05) F(p, '0,0 -6,-20 -22,-30 -14,-8 z', col, W * 0.8, 0, -28, wings * 0.5); else if (p.halo <= 0) p.line({ closed: false, p: [-14, -24, -2, -20, 10, -25] }, W * 0.8);
  const dir = 1 - back * 2, hx = 16 + dir * (4 + (1 - neck) * 30) + (back ? -14 : 0) + nod * neck, hy = -34 - neck * 40;
  p.tube({ closed: false, p: [14, -26, 16 + dir * 2, (hy - 26) / 2 - 6, hx, hy] }, 6.5, col, W * 0.8); p.shape(circle(hx, hy, 6.4), col, W);
  c.save(); c.translate(hx + dir * 5, hy + 1); c.scale(dir, 1); F(p, '0,-3! 11,-1! 0,1! z', C.orange, W * 0.6, 0, 0, -open * 0.5); F(p, '0,0! 10,1! 0,3! z', C.orange, W * 0.6, 0, 0, open * 0.5); c.restore();
  p.fill(circle(hx + dir * 1.5, hy - 1.5, 1.6), p.ink); if (open > 0.3 && p.halo <= 0) p.line({ closed: false, p: [hx - dir * 3, hy - 8, hx + dir * 3, hy - 6] }, W * 0.8);
  c.restore();
}
export function draw(ctx: Ctx, s: GeeseState): void {
  const k = start(ctx, s, 257), { p, w, t } = k, honk = smooth(s.honk ?? 0), wary = clamp(s.wary ?? 0), a = k.calm ? 0.7 : t * 8, looks = honk > 0.1 || wary > 0.5 || (!k.calm && Math.sin(t * 1.3) > 0.75);
  for (let i = 0; i < 3; i++) { const lag = i === 0 && !honk && !k.calm ? Math.max(0, Math.sin(t * 1.1)) * 14 : 0; goose(p, 96 + i * 38 - lag + honk * (20 + i * 8), 0.45, w * 0.8, a * (honk ? 2.2 : 1.4) + i * 2, 0.5, 0, honk * 0.8, 0, i === 1 ? '#e9e6ef' : C.sun); }
  goose(p, 34, 1, w, honk ? 0.4 : a, 1 - honk * 0.85, looks ? 1 : 0, honk, honk, '#fff');
  if (honk > 0.4) ticks(k, -26, -44, 6, 12, 4, 2.3, 4.0, undefined, 1.1);
  k.end();
}
