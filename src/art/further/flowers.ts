// 21 flowers. A flower bed at the edge of the pavement. Their pollen makes him sneeze, and a sneeze throws him half a metre backwards.
// Size: 1.6 m long; the bed is 0.16 m high, the tallest flower 0.78 m (a hop, if he must).
// Idle: they sway, each a little late, a bee goes round, a few yellow dots rise. Tell: they all lean his way and shake their heads (puff to 0.3), then let go a yellow cloud that drifts to him (puff 0.3..1).
// After the sneeze (blown 1..0) they lie back the other way with petals in the air, and look offended.
import { type Base, type Ctx, C, circle, clamp, eye, F, hash, seg, type Shape, shut, smooth, spline, start } from './kit';

export interface FlowersState extends Base {
  w?: number;     // metres long, 1.6 if not said
  puff?: number;  // 0..1 the cloud, on its way to him
  reach?: number; // metres the cloud travels to the left of the bed, 1.6 if not said
  blown?: number; // 1..0 after his sneeze
}
const KIND: [number, number, string, number][] = [[0.1, 46, C.red, 0], [0.27, 78, C.sun, 1], [0.45, 52, C.violet, 0], [0.62, 64, '#fff', 2], [0.78, 44, C.pink, 0], [0.92, 58, C.orange, 2]]; // where, how tall, colour, kind: 0 tulip, 1 sunflower, 2 daisy
const rings = new Map<string, Shape>();
function ring(r: number, n: number, lost: number, turn: number): Shape {
  const key = `${r}|${n}|${lost}|${turn}`; let s = rings.get(key); if (s) return s; const q: number[] = [];
  for (let j = lost; j < n; j++) for (let m = 0; m < 5; m++) { const b = ((j + (m - 2) * 0.22) / n) * Math.PI * 2 + turn, R = r + (m === 0 || m === 4 ? 0.5 : m === 2 ? 9 : 7); q.push(Math.cos(b) * R, Math.sin(b) * R); }
  if (lost) q.push(0, 0); s = { closed: true, p: q }; rings.set(key, s); return s;
}
export function draw(ctx: Ctx, s: FlowersState): void {
  const k = start(ctx, s, 131), { p, w, t, c } = k, W = (s.w ?? 1.6) * 100, pf = clamp(s.puff ?? 0), bl = clamp(s.blown ?? 0), lean0 = -smooth(pf / 0.25) * (1 - smooth((pf - 0.5) / 0.5)) * 0.42 + smooth(bl) * 0.7, shake = pf > 0 && pf < 0.35 && !k.calm ? Math.sin(t * 38) * 0.07 : 0;
  // the bed: boards, earth
  p.shape(spline([[4, -12, 1], [W * 0.3, -20], [W * 0.7, -19], [W - 4, -12, 1]], true), '#6b4a34', w * 0.9);
  KIND.forEach(([f, h, col, kind], i) => {
    const x = W * f, a = lean0 * (0.7 + 0.3 * hash(i, 2)) + shake * (i % 2 ? 1 : -1) + (k.calm ? 0 : Math.sin(t * 1.5 - i * 0.7) * 0.07), tx = x + Math.sin(a) * h, ty = -14 - Math.cos(a) * h, mx = x + Math.sin(a * 0.4) * h * 0.5, my = -14 - h * 0.5;
    p.line({ closed: false, p: [x, -14, mx, my, tx, ty] }, w * 1.5, C.leaf); F(p, '0,0 9,-7 19,-6 10,1 z', C.leaf, w * 0.6, mx, my + 4, a + (i % 2 ? 0 : 2.5));
    c.save(); c.translate(tx, ty); c.rotate(a);
    if (kind === 0) { F(p, '-9,2 -10,-12! -5,-7! 0,-15! 5,-7! 10,-12! 9,2 0,7 z', col, w * 0.9); }
    else {
      const r = kind === 1 ? 10.5 : 7, n = kind === 1 ? 9 : 7, lost = bl > 0.3 ? 3 : 0;
      p.shape(ring(r, n, lost, i), col, w * 0.6); // all its petals are one line
      p.shape(circle(0, 0, r), kind === 1 ? '#8a5a3a' : C.sun, w * 0.85);
      if (bl > 0.3) { shut(p, -r * 0.4, -r * 0.15, r * 0.25, w * 0.8); shut(p, r * 0.4, -r * 0.15, r * 0.25, w * 0.8); if (k.ink) seg(p, [-r * 0.3, r * 0.5, 0, r * 0.35, r * 0.3, r * 0.5], w * 0.6); }
      else if (kind === 1) { eye(p, -4, -2, 3.3, w * 0.7, -0.6, 0.2); eye(p, 4, -2, 3.3, w * 0.7, -0.6, 0.2); if (k.ink) { if (pf > 0.25) p.fill(circle(0, 5, 2.6), '#5c0a2c'); else seg(p, [-3.5, 4.5, 0, 6, 3.5, 4.5], w * 0.6, '#fff'); } }
      else if (k.ink) { p.fill(circle(-2.4, -1, 1.2), p.ink); p.fill(circle(2.4, -1, 1.2), p.ink); seg(p, [-2, 3, 0, 4, 2, 3], w * 0.45); }
    }
    c.restore();
  });
  F(p, `0,-16! ${W / 2},-17! ${W},-16! ${W + 1},0! -1,0! z`, C.straw, w); if (k.ink) { seg(p, [3, -8, W / 2, -9, W - 3, -8], w * 0.5); for (const f of [0.33, 0.66]) seg(p, [W * f, -15, W * f + 1, -1], w * 0.6); }
  if (k.ink) {
    // pollen: a few dots at rest, a cloud when they mean it
    const R = (s.reach ?? 1.6) * 100, T = k.calm ? 0.4 : t;
    for (let i = 0; i < 4; i++) { const f = (T * 0.25 + i / 4) % 1; c.globalAlpha = 1 - f; p.fill(circle(W * (0.15 + 0.2 * i) + Math.sin(f * 6 + i) * 6, -60 - f * 46 - (i % 3) * 8, 2.2), C.sun); } c.globalAlpha = 1;
    if (pf > 0.25) { const g = smooth((pf - 0.25) / 0.75), cx = W * 0.3 - g * (R + W * 0.3), cy = -66 - Math.sin(g * Math.PI) * 14; c.globalAlpha = clamp((1 - pf) * 5); for (let i = 0; i < 4; i++) p.shape(circle(cx + (i - 1.5) * 15 + hash(i, 7) * 6, cy + (i % 2 ? 9 : -7), 13 - (i % 2) * 3, 10.5), '#fff3a0', w * 0.6); for (let i = 0; i < 8; i++) p.fill(circle(cx + (hash(i, 3) - 0.5) * 84 + g * 20 * hash(i, 5), cy + (hash(i, 4) - 0.5) * 46, 2.8), C.sun); c.globalAlpha = 1; }
    if (bl > 0.05) for (let i = 0; i < 7; i++) { const g = 1 - bl, x = W * (0.3 + 0.1 * i) + g * (50 + 60 * hash(i, 8)), y = -70 - hash(i, 9) * 30 - Math.sin(g * 3) * 18 + g * g * 60; F(p, '0,-5 4,0 0,5 -4,0 z', i % 2 ? C.sun : '#fff', w * 0.5, x, y, g * 9 + i); }
    // the bee
    if (bl < 0.05) { const a = (k.calm ? 1 : t) * 2.3, bx = W * 0.62 + Math.cos(a) * 30, by = -92 + Math.sin(a * 2) * 10; p.shape(circle(bx, by, 5, 3.8), C.sun, w * 0.6); seg(p, [bx - 1, by - 3.5, bx - 1, by + 3.5], w * 0.6); p.shape(circle(bx + 1, by - 5.5, 3.6, 2.6), '#fff', w * 0.4); }
  }
  k.end();
}
