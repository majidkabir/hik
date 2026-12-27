// 34 boom. The boom of a level crossing, on the pavement. It goes up and down. Duck when it is down, walk when it is up, never jump.
// Size: the post is 0.3 m wide and 1.5 m tall; the boom reaches 2.5 m from it. Down, its underside is 0.74 m above the pavement and it is 0.14 m thick: a duck. Up (up 1) it stands at 78 degrees and nothing is in the way.
// Idle: its two lamps are its eyes, and they take turns. Tell: before it comes down the bell on top shakes and both lamps flash fast (warn 0..1); a tassel on the boom's end hangs straight down whatever the boom does.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, smooth, start, ticks } from './kit';

export interface BoomState extends Base {
  up?: number;   // 0..1: 0 down across the pavement, 1 up
  warn?: number; // 0..1 it is about to come down
  len?: number;  // metres of boom, 2.5 if not said
}
/** Underside of the boom, x metres from the origin, in metres above the pavement (Infinity where there is none). */
export function under(s: BoomState, x: number): number { const a = smooth(s.up ?? 0) * 1.36, d = x - 0.15; return d < 0 || d > Math.cos(a) * (s.len ?? 2.5) ? Infinity : 0.74 + Math.tan(a) * d; }
export function draw(ctx: Ctx, s: BoomState): void {
  const k = start(ctx, s, 193), { p, w, t, c } = k, up = smooth(s.up ?? 0), warn = clamp(s.warn ?? 0), L = (s.len ?? 2.5) * 100, a = -up * 1.36, moving = up > 0.02 && up < 0.98, alt = k.calm ? true : Math.sin(t * (warn ? 16 : 3)) > 0;
  // the boom, behind the post
  c.save(); c.translate(15, -81); c.rotate(a);
  F(p, '-46,-10! -22,-10! -22,10! -46,10! z', C.dark, w * 0.9); // the weight
  p.shape(poly([-22, -7, L, -5, L, 5, -22, 7]), '#fff', w * 1.05); if (k.ink) for (let x = 6; x < L - 20; x += 46) p.fill({ closed: true, p: [x, -6.5, x + 22, -6.3, x + 14, 6, x - 8, 6.2] }, C.red);
  p.shape(circle(L, 0, 7.5), C.sun, w * 0.8);
  c.save(); c.translate(L, 6); c.rotate(-a + (moving && !k.calm ? Math.sin(t * 8) * 0.2 : 0)); seg(p, [0, 0, 0, 14], w * 0.7); F(p, '-5,13! 5,13! 6,30! 2,25! 0,31! -2,25! -6,30! z', C.red, w * 0.6); c.restore();
  c.restore();
  // the post, its two lamps, the bell
  F(p, '3,0! 4,-118! 27,-118! 28,0! z', '#fff', w * 1.05); if (k.ink) for (const y of [-22, -62]) p.fill(poly([4.5, y, 27, y - 6, 27, y - 24, 4.5, y - 18]), C.red); F(p, '-2,0! -1,-10! 32,-10! 33,0! z', C.dark, w * 0.9);
  p.shape(circle(15, -81, 8), C.dark, w * 0.8);
  F(p, '-16,-118! 46,-119! 46,-144! -16,-143! z', C.dark, w);
  const lit = warn > 0 || moving || up < 0.02;
  for (const [x, on] of [[0, alt], [30, !alt]] as [number, boolean][]) { if (lit && on) { p.shape(circle(x, -131, 9.5), C.red, w * 0.7); if (k.ink) p.fill(circle(x - 2.5, -133, 2.4), '#fff'); } else if (lit) p.shape(circle(x, -131, 9.5), '#5a2030', w * 0.7); else eye(p, x, -131, 9, w * 0.8, -k.look * 0.5, 0.2); }
  { const sh = warn && !k.calm ? Math.sin(t * 40) * 0.25 : 0; c.save(); c.translate(15, -144); c.rotate(sh); F(p, '-9,0! -7,-11 0,-15 7,-11 9,0! z', C.sun, w * 0.8); p.shape(circle(0, 1, 2.6), C.dark, w * 0.4); c.restore(); if (warn > 0.1) ticks(k, 15, -152, 14, 9, 5, -2.8, -0.35); }
  if (moving) for (const d of [-1, 1]) seg(p, [15 + Math.cos(a) * L * 0.6 + d * 6, -81 + Math.sin(a) * L * 0.6 - 22 * d - 14, 15 + Math.cos(a) * L * 0.6 + d * 10, -81 + Math.sin(a) * L * 0.6 - 22 * d - 26], w * 0.7);
  k.end();
}
