// 51 gnomes. A row of garden gnomes, each a little taller than the one before. A hiccup tips the first; they fall like dominoes, each on the next, and lie as a ramp he can run up.
// Size: `n` gnomes (6 if not said), 0.5 m apart: 3 m long. The first is 0.4 m tall, the last 0.95 m. Standing, they are a row of things in the way; fallen, their backs are a slope from the pavement up to 0.7 m.
// Idle: they stand to attention and only their eyes move, after him. Tell: the first one sways when he is near (sway 0..1): it wants to go.
// fall: 0..n, how many are down (a fraction is one on its way). Each goes with its eyes wide and its hat a moment behind; down, it shuts them and smiles: this is what they were put there for.
import { type Base, type Ctx, C, circle, clamp, eye, F, shut, smooth, start, ticks } from './kit';

export interface GnomesState extends Base {
  n?: number;
  sway?: number; // 0..1
  fall?: number; // 0..n
}
const TIP = 1.12;
/** Top of the ramp when all are down, x metres from the origin (metres). */
export const rampAt = (s: GnomesState, x: number): number => { const n = s.n ?? 6; return x < 0.2 || x > n * 0.5 + 0.3 ? 0 : 0.12 + (0.6 * (x - 0.2)) / (n * 0.5); };
export function draw(ctx: Ctx, s: GnomesState): void {
  const k = start(ctx, s, 283), { p, w, t, c } = k, n = s.n ?? 6, fall = s.fall ?? 0, sway = clamp(s.sway ?? 0);
  for (let i = n - 1; i >= 0; i--) {
    const g = smooth(clamp(fall - i)), z = 0.62 + (i / Math.max(1, n - 1)) * 0.85, a = g * TIP + (i === 0 && !fall ? sway * (k.calm ? 0.12 : Math.sin(t * 7) * 0.14) : 0), going = g > 0.02 && g < 0.98;
    c.save(); c.translate(i * 50 + 34, 0); c.rotate(a); c.scale(z, z);
    F(p, '-12,0! -13,-8 -8,-10 8,-10 13,-8 12,0! z', C.dark, w * 0.8 / z); F(p, '-13,-10 -15,-34 0,-38 15,-34 13,-10 z', C.blue, w / z);
    p.shape(circle(0, -42, 11.5), C.pale, w / z); F(p, '-11,-40 -12,-26 0,-14 12,-26 11,-40 4,-34 -4,-34 z', '#fff', w * 0.8 / z);
    if (going) { eye(p, -4, -44, 3.4, w * 0.6 / z, 0.6, 0.6); eye(p, 4, -44, 3.4, w * 0.6 / z, 0.6, 0.6); } else if (g > 0.9) { shut(p, -4, -44, 2.6, w / z, true); shut(p, 4, -44, 2.6, w / z, true); } else { eye(p, -4, -44, 3, w * 0.6 / z, -k.look * 0.8, 0); eye(p, 4, -44, 3, w * 0.6 / z, -k.look * 0.8, 0); }
    p.shape(circle(0, -39, 2.6), '#ff8a9c', w * 0.4 / z);
    F(p, '-13,-48 -4,-74 3,-80 6,-70 13,-48 0,-52 z', C.red, w / z, 0, going ? -6 * Math.sin(g * Math.PI) : 0, going ? -0.3 * Math.sin(g * Math.PI) : 0);
    c.restore();
    if (going && g > 0.6) ticks(k, i * 50 + 78, -30 * z, 4, 8, 2, -0.9, -0.1, undefined, 0.8);
  }
  k.end();
}
