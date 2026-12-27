// 29 kite. Somebody has tied a kite to a peg and gone in for tea. Its string slants across the pavement: low at the near end, high at the far end.
// Size: 3.2 m from the peg to where the string is 2.3 m up; at the peg it is 0.3 m up. So he hops it early (the first 0.9 m of it is under 0.9 m) or ducks it late (from about 1.5 m along it is above 1.25 m). The kite is 0.7 m tall.
// Idle: the kite leans on the wind and looks down at him, its tail swings, the bows on the string flutter, the string hums. Tell: the string is black with a yellow core and has four red bows on it, so that the slant is read at once.
// gust 0..1: it pulls, the string is one straight line and the peg bends.
import { type Base, type Ctx, C, circle, clamp, eye, F, lerp, seg, smooth, spline, start } from './kit';

export interface KiteState extends Base {
  w?: number;    // metres along the pavement from the peg to the far end, 3.2 if not said
  lo?: number;   // metres up at the peg, 0.3
  hi?: number;   // metres up at the far end, 2.3
  gust?: number; // 0..1 the wind takes it
  kite?: boolean; // false: only the string (the kite is out of the picture). Drawn if not said
}
/** How high the string is, x metres along from the peg (for the game's hit test and for us). */
export const stringAt = (s: KiteState, x: number): number => lerp(s.lo ?? 0.3, s.hi ?? 2.3, clamp(x / (s.w ?? 3.2)));
export function draw(ctx: Ctx, s: KiteState): void {
  const k = start(ctx, s, 173), { p, w, t, c } = k, W = (s.w ?? 3.2) * 100, y0 = -(s.lo ?? 0.3) * 100, y1 = -(s.hi ?? 2.3) * 100, g = smooth(s.gust ?? 0), hum = k.calm ? 0 : Math.sin(t * 26) * (1.5 + g * 1.5), sag = (1 - g) * 16;
  // the peg, a tuft of grass, the reel
  for (const d of [-9, -3, 4, 10]) seg(p, [8 + d, 0, 8 + d * 1.5, -9 - Math.abs(d) * 0.4], w * 0.9, C.leaf);
  c.save(); c.translate(8, 0); c.rotate(g * 0.3); F(p, '-4,0! -5,-30! 5,-30! 4,0! z', C.wood, w * 0.9); p.shape(circle(0, y0 - 0 + 0, 7.5, 6.5), C.sun, w * 0.8); if (k.ink) { seg(p, [-5, y0 - 2, 5, y0 - 1], w * 0.5); seg(p, [-5, y0 + 2, 5, y0 + 3], w * 0.5); } c.restore();
  const q: number[][] = [], n = 10, sx = 8 + g * 9; for (let i = 0; i <= n; i++) { const f = i / n; q.push([lerp(sx, W, f), lerp(y0, y1, f) + Math.sin(f * Math.PI) * (sag + hum)]); }
  p.tube(spline(q, false), 2.6, C.sun, w * 0.8);
  for (const i of [2, 4, 6, 8]) { const [x, y] = q[i], fl = k.calm ? 0.2 : Math.sin(t * 9 + i) * 0.35; F(p, '0,0! -11,-7! -11,7! z', C.red, w * 0.7, x, y, fl - 0.5); F(p, '0,0! 11,-7! 11,7! z', C.red, w * 0.7, x, y, fl - 0.5); }
  if (s.kite !== false) {
    const sw = k.calm ? 0.1 : Math.sin(t * 1.7) * 0.12 + g * 0.15;
    c.save(); c.translate(W, y1); c.rotate(0.5 + sw); c.translate(0, -30);
    { const tq: number[][] = [[0, 34]]; for (let i = 1; i <= 5; i++) tq.push([Math.sin((k.calm ? 1 : t * 4) + i * 1.3) * (4 + i * 2), 34 + i * 14]); p.line(spline(tq, false), w * 0.8); for (const i of [2, 4]) { F(p, '0,0! -8,-5! -8,5! z', C.sky, w * 0.5, tq[i][0], tq[i][1]); F(p, '0,0! 8,-5! 8,5! z', C.sky, w * 0.5, tq[i][0], tq[i][1]); } }
    F(p, '0,-36! 27,-6! 0,34! -27,-6! z', C.red, w * 1.05); if (k.ink) { p.fill({ closed: true, p: [0, -35, 26, -6, 0, -6] }, C.sun); p.fill({ closed: true, p: [0, 33, -26, -6, 0, -6] }, C.sun); seg(p, [0, -35, 0, 33], w * 0.6); seg(p, [-26, -6, 26, -6], w * 0.6); }
    p.line(S0, w * 1.05);
    eye(p, -9, -11, 5.4, w * 0.8, -0.5, 0.7); eye(p, 9, -11, 5.4, w * 0.8, -0.5, 0.7); if (g > 0.5) p.shape(circle(0, 6, 4, 5), '#5c0a2c', w * 0.6); else if (k.ink) { seg(p, [-7, 4, 0, 8, 7, 4], w * 0.8); F(p, '-3,7! -3,13 2,14 4,8! z', '#ff4b6e', w * 0.4); }
    c.restore();
  }
  if (g > 0.5) { seg(p, [W * 0.5 - 8, lerp(y0, y1, 0.5) - 22, W * 0.5 + 2, lerp(y0, y1, 0.5) - 30], w * 0.7); seg(p, [W * 0.5 + 8, lerp(y0, y1, 0.5) + 14, W * 0.5 + 18, lerp(y0, y1, 0.5) + 6], w * 0.7); }
  k.end();
}
const S0 = { closed: true, p: [0, -36, 13, -21, 27, -6, 13, 14, 0, 34, -13, 14, -27, -6, -13, -21] };
