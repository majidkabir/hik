// 74 drum. A big drum lies on the pavement, skin up. Each landing is a beat, and a tap on the beat bounces him higher. Three beats, three heights.
// Size: 3.2 m across (`len`), the skin 0.5 m above the pavement. Three stars on the shell under the three places to land, 0.8 m apart, the first at 0.8 m (markX()).
// Idle: a beater on a pedal at its near end keeps the time: it swings back and comes down on the rim (beat 0..1, the blow is at 0; by t if not said, 1.4 a second as the band plays). Tell: that beater, seen for a whole beat before he is on the skin, and the star of the next place, which is the yellow one.
// hit 0..1 at spot 0, 1 or 2: the skin goes down under him and throws him; level 0..3: so many taps were on the beat: the rings off the skin get bigger and one more note goes up each time. done: places used.
import { type Base, type Ctx, C, circle, clamp, F, poly, seg, spline, start, ticks } from './kit';

export interface DrumState extends Base {
  len?: number;       // metres across, 3.2
  beat?: number;      // 0..1 through the beat
  spot?: 0 | 1 | 2;   // where he lands
  hit?: number;       // 0..1 through the landing
  level?: number;     // 0..3 taps on the beat so far
  done?: number;      // 0..3 places used
}
/** Middle of place i, metres from the origin. */
export const markX = (i: number): number => 0.8 + i * 0.8;
export function draw(ctx: Ctx, s: DrumState): void {
  const k = start(ctx, s, 449), { p, w, t, c } = k, L = (s.len ?? 3.2) * 100, beat = s.beat ?? (k.calm ? 0.35 : (t * 1.43) % 1), hit = clamp(s.hit ?? 0), sp = s.spot ?? 0, lv = Math.round(s.level ?? 0), done = s.done ?? 0, dent = hit > 0 ? Math.sin(Math.min(1, hit * 2.2) * Math.PI) * 20 - (hit > 0.45 ? Math.sin((hit - 0.45) * 22) * 5 * (1 - hit) : 0) : 0, shiver = !k.calm && beat < 0.12 ? 1.2 : 0;
  // the beater: back, and down on the rim
  { const a = -0.25 - Math.sin(Math.min(1, beat * 1.25) * Math.PI) * 1.35; F(p, '-40,0! -4,0! -6,-7! -34,-5! z', C.dark, w * 0.8); c.save(); c.translate(-12, -8); c.rotate(a); seg(p, [0, 0, 6, -26, 12, -50], w * 1.3, C.wood); p.shape(circle(13, -54, 9), '#fff', w * 0.9); c.restore(); if (beat < 0.14) ticks(k, 4, -56, 5, 7, 3, -2.6, -1.1, undefined, 0.9); }
  for (const x of [26, L - 26]) F(p, '-9,0! 9,0! 6,-9! -6,-9! z', C.dark, w * 0.7, x, 0);
  p.shape(poly([4, -8, L - 4, -8, L - 4, -44, 4, -44]), '#e8427c', w * 1.05); // the shell
  if (k.ink) { const q: number[] = []; for (let i = 0, n = Math.round(L / 20); i <= n; i++) q.push(6 + ((L - 12) * i) / n, i % 2 ? -14 : -38); p.line({ closed: false, p: q }, w * 0.9, '#fff'); }
  for (const y of [-8, -44]) p.shape(poly([0, y + 5, L, y + 5, L, y - 4, 0, y - 4]), C.sun, w * 0.9);
  { const q: number[][] = [[0, -48, 1]]; for (let i = 1; i < 14; i++) { const x = (L * i) / 14; q.push([x, -52 - shiver + dent * Math.exp(-(((x - markX(sp) * 100) / 52) ** 2))]); } q.push([L, -48, 1]); p.shape(spline(q, true), '#fff8e6', w * 1.05); } // the skin
  for (let i = 0; i < 3; i++) { const x = markX(i) * 100, glow = i === done && !k.calm ? 1.25 + Math.sin(t * 8) * 0.15 : i === done ? 1.25 : 1; F(p, '0,-9! 3,-3! 9,-3! 4,1! 6,8! 0,4! -6,8! -4,1! -9,-3! -3,-3! z', i < done ? C.grey : i === done ? C.sun : '#fff', w * 0.6, x, -26, 0, glow); }
  if (hit > 0.3 && hit < 0.95 && k.ink) { const x = markX(sp) * 100, r = 30 + lv * 14; for (const d of [-1, 1]) ticks(k, x + d * r, -58, 2, 8 + lv * 5, 2 + Math.min(lv, 2), d > 0 ? -1.1 : -2.9, d > 0 ? -0.2 : -2.0, undefined, 0.9);
    for (let i = 0; i < lv; i++) { const nx = x - 26 + i * 26 + (i % 2) * 6, ny = -92 - hit * 44 - i * 14; p.shape(circle(nx, ny, 6, 4.8), p.ink, w * 0.3); seg(p, [nx + 5, ny, nx + 5.5, ny - 12, nx + 5, ny - 22], w * 0.8); seg(p, [nx + 5, ny - 22, nx + 13, ny - 17], w * 0.9); } }
  k.end();
}
