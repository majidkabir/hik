// 69 drawbridge. The street crosses a canal on a bridge of two halves, and it opens for a boat. The gap grows and shrinks. Jump when it is narrow.
// Size: the canal is 4.6 m wide (origin on its left bank) and the water is 0.6 m below the pavement. Each half is 2.3 m long. `gap` is the open water between the two tips in metres: 0 shut, 2.4 at most. The halves are drawn back on their chains and tip up a little as they go, 0.12 m of height for a metre of gap (0.29 m at most), so that a half stays something to walk on: tipsOf() says where the tips are. Two halves that only swung up would be a wall long before the gap was worth a jump.
// Idle: the water laps, each tower has a keeper's lamp, the chains swing slack when it is shut. Tell: both lamps flash and a bell rings (warn 0..1) for 0.45 s before the halves move, and the chains go tight.
// boat 0..1: its way through, from behind the street to in front of it: a red tug, funnel puffing, mast and flag up through the gap. The captain looks up at whoever is in the air above him and lifts his cap.
// Cheap: about 55 shapes. Towers, banks and water can be one picture.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, spline, start, ticks } from './kit';

export interface DrawbridgeState extends Base {
  gap?: number;  // metres of open water between the tips, 0..2.4
  warn?: number; // 0..1 it is about to move
  boat?: number; // 0..1 through; not said: no boat
}
/** The two tips: x metres from the origin, y metres above the pavement. */
export function tipsOf(s: DrawbridgeState): { l: { x: number; y: number }; r: { x: number; y: number } } { const g = clamp(s.gap ?? 0, 0, 2.4); return { l: { x: 2.3 - g / 2, y: g * 0.12 }, r: { x: 2.3 + g / 2, y: g * 0.12 } }; }
export function draw(ctx: Ctx, s: DrawbridgeState): void {
  const k = start(ctx, s, 421), { p, w, t, c } = k, gap = clamp(s.gap ?? 0, 0, 2.4) * 100, rise = gap * 0.12, warn = clamp(s.warn ?? 0), T = k.calm ? 0.4 : t, on = warn > 0 && (k.calm || Math.sin(t * 22) > 0), stone = '#e9e6ef';
  // water between the banks
  p.shape(poly([0, 12, 460, 12, 460, 64, 0, 64]), C.sky, w * 0.01); if (k.ink) for (let i = 0; i < 4; i++) { const x = 40 + i * 112 + Math.sin(T * 1.3 + i) * 10, y = 30 + (i % 2) * 16; seg(p, [x, y, x + 14, y - 4, x + 28, y, x + 42, y - 4], w * 0.7, '#fff'); }
  const boat = (): void => { if (s.boat === undefined) return; const b = clamp(s.boat), z = 0.72 + b * 0.42, bob = k.calm ? 0 : Math.sin(t * 2.6) * 2; c.save(); c.translate(230, 22 + b * 30 + bob); c.scale(z, z); const W = w / z;
    seg(p, [-6, -40, -6, -150, -6, -246], W * 1.2, C.wood); { const f = k.calm ? 0.4 : Math.sin(t * 7); F(p, `0,0! 30,${6 + f * 4}! 0,16! z`, C.red, W * 0.7, -6, -246); }
    F(p, '34,-40! 36,-76! 54,-76! 56,-40! z', C.dark, W * 0.9); for (let i = 0; i < 2; i++) { const f = (T * 0.6 + i / 2) % 1; p.shape(circle(45 + f * 22, -88 - f * 44, 6 + f * 8), '#fff', W * 0.5); }
    F(p, '-40,-8! -38,-46! 26,-46! 28,-8! z', '#fff', W); p.shape(poly([-30, -38, -4, -38, -4, -16, -30, -16]), '#bfe6ff', W * 0.7);
    { const hx = -17, hy = -27; p.shape(circle(hx, hy, 9), C.tan, W * 0.7); eye(p, hx - 3, hy - 1, 2.8, W * 0.6, 0, -0.9); eye(p, hx + 4, hy - 1, 2.8, W * 0.6, 0, -0.9); F(p, '-10,0! -7,-8 7,-8 10,0! 15,1! -10,2! z', C.blue, W * 0.6, hx, hy - 7 - (b > 0.3 && b < 0.7 ? 9 : 0), b > 0.3 && b < 0.7 ? -0.3 : 0); }
    p.shape(spline([[-86, -14, 1], [86, -14, 1], [70, 8], [50, 14, 1], [-66, 14, 1], [-80, 6]], true), C.red, W * 1.05); if (k.ink) seg(p, [-80, -4, 0, -2, 80, -4], W * 1.3, '#fff'); p.shape(circle(-52, 0, 8), C.sun, W * 0.7);
    c.restore(); };
  if ((s.boat ?? 1) < 0.5) boat();
  // banks and towers
  for (const [x, d] of [[0, -1], [460, 1]]) { p.shape(poly([x, 0, x + d * 60, 0, x + d * 60, 64, x, 64]), stone, w); if (k.ink) for (const y of [20, 42]) seg(p, [x + d * 4, y, x + d * 56, y + 1], w * 0.5, C.steel);
    const tx = x + d * 44; F(p, '-15,0! -13,-236! 13,-236! 15,0! z', stone, w * 1.05, tx, 0); F(p, '-20,-236! 0,-268! 20,-236! z', C.red, w * 1.05, tx, 0); p.shape(poly([tx - 7, -196, tx + 7, -196, tx + 7, -172, tx - 7, -172]), '#31466e', w * 0.7);
    p.shape(circle(tx - d * 2, -218, 6.5), on ? C.orange : '#fff3cf', w * 0.7); if (on) ticks(k, tx - d * 2, -218, 10, 8, 4, d > 0 ? -3.6 : -1.9, d > 0 ? -1.2 : 0.5, C.orange, 0.8); }
  // the two halves, on their chains
  for (const d of [-1, 1]) { const tip = 230 + d * gap / 2, back = tip + d * 236, y = -rise, hx = d < 0 ? -44 : 504, slack = gap < 4 && !warn ? 26 + (k.calm ? 0 : Math.sin(t * 2 + d) * 3) : 0;
    p.line(spline([[hx, -226], [(hx + tip) / 2, (-226 + y) / 2 + slack + 16], [tip + d * 10, y - 8]], false), w * 0.9, C.steel);
    p.shape(poly([tip, y - 12, back, -12, back, 0, tip + d * 6, y + 2]), C.straw, w * 1.05); if (k.ink) { for (let i = 1; i < 5; i++) { const f = i / 5, x = tip + d * 236 * f; seg(p, [x, y * (1 - f) - 11, x, y * (1 - f) + 1], w * 0.5); } p.fill(poly([tip, y - 12, tip + d * 14, y - 12 + rise * 0.06, tip + d * 14, y - 5, tip, y - 5]), C.red); }
    p.shape(circle(tip + d * 10, y - 9, 3.6), C.steel, w * 0.5); }
  if ((s.boat ?? 0) >= 0.5) boat();
  if (warn > 0.3 && gap < 4) ticks(k, 230, -22, 8, 9, 3, -2.3, -0.9);
  k.end();
}
