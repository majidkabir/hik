// 83 zebra. A zebra crossing. With a zebra on it. It kicks if he hiccups behind it: hiccup before it, never behind.
// Size: 2.8 m of crossing, five white bars across the pavement. The zebra stands on it from 0.6 to 2.3 m, facing away from him (to the right): 1.2 m at the rump, 1.6 m to the ears. What he meets first is its hind legs.
// Idle: it waits for the green man. A hoof taps, the tail swishes, one ear turns back towards him and forward again; its black stripes stand on the black of the road and its white on the bars. Tell: wary 0..1, for 0.45 s: both ears flat back, the tail stops dead, an eye rolls back at him: not now.
// kick 0..1: both hind legs out behind it, 0.9 m back and 1.1 m up. It kicks the air (and his hat, which is the caller's): nobody is hit. After it the zebra looks round, mildly, as if somebody had coughed.
import { type Base, type Ctx, clamp, eye, F, poly, seg, smooth, spline, start, ticks } from './kit';

export interface ZebraState extends Base {
  wary?: number; // 0..1 it has heard him behind it
  kick?: number; // 0..1 through the kick
}
export function draw(ctx: Ctx, s: ZebraState): void {
  const k = start(ctx, s, 503), { p, w, t, c } = k, wary = smooth(s.wary ?? 0), kick = clamp(s.kick ?? 0), kk = Math.sin(Math.min(1, kick * 1.6) * Math.PI), after = kick > 0.7 ? (kick - 0.7) / 0.3 : 0, T = k.calm ? 0.5 : t, black = '#3a3550';
  for (let i = 0; i < 5; i++) { const x = 14 + i * 56; p.shape(poly([x, 4, x + 34, 4, x + 26, 40, x - 8, 40]), '#fff', w * 0.8); } // the bars
  c.save(); c.translate(196, 0); c.rotate(kk * 0.3); c.translate(-196, 0);
  { const sw = wary || kick ? 0 : k.calm ? 0.2 : Math.sin(T * 5) * 0.5; c.save(); c.translate(72, -106); c.rotate(0.5 + sw - kk * 1.4); seg(p, [0, 0, -4, 22, -6, 40], w * 1.3); F(p, '-6,0 0,-4 6,0 4,16 -4,16 z', black, w * 0.6, -6, 42); c.restore(); } // tail
  const leg = (x: number, y: number, fx: number, fy: number, b: number): void => { p.tube({ closed: false, p: [x, y, (x + fx) / 2 + b, (y + fy) / 2, fx, fy] }, 9, '#fff', w * 0.8); if (k.ink) for (const f of [0.3, 0.55, 0.8]) seg(p, [x + (fx - x) * f - 5 + b * 0.8, y + (fy - y) * f, x + (fx - x) * f + 5 + b * 0.8, y + (fy - y) * f - 1], w * 1.3, black); F(p, '-6,-7! 6,-7! 7,0! -7,0! z', black, w * 0.6, fx, fy + 4, Math.atan2(fx - x, -(fy - y)) * 0.6); };
  const tap = !k.calm && !wary && !kick && Math.sin(T * 7) > 0.6 ? 6 : 0;
  leg(92, -70, 96 - kk * 86, -4 - kk * 108, -6 * (1 - kk)); leg(176, -70, 184, -4, 3);
  p.shape(spline([[70, -108], [96, -122], [160, -120], [196, -128], [206, -100], [196, -66], [140, -58], [88, -62], [68, -80]], true), '#fff', w * 1.05);
  if (k.ink) for (let i = 0; i < 6; i++) { const x = 84 + i * 19; p.line({ closed: false, p: [x - 3, -119 - (i > 3 ? 3 : 0), x + 2, -98, x - 2, -78, x + 1, -64] }, w * 1.9, black, 0.3, 0, i % 2 ? 0.75 : 1); }
  leg(80, -72, 78 - kk * 90, -4 - kk * 96, -5 * (1 - kk)); leg(190, -72, 196, -4 - tap, 3);
  // neck and head
  const look = after ? -1 : 1; p.shape(spline([[176, -116, 1], [196, -156], [214, -162], [226, -150, 1], [212, -128], [204, -98, 1]], true), '#fff', w); if (k.ink) { for (const [x, y] of [[190, -132], [198, -146], [206, -156]]) seg(p, [x - 7, y + 5, x + 9, y - 3], w * 1.7, black); p.line(spline([[180, -122], [192, -152], [208, -166]], false), w * 2.2, black, 0.7); }
  c.save(); c.translate(216, -152); c.scale(look, 1); if (after) c.translate(-14, 2);
  p.shape(spline([[-10, -10], [6, -14], [34, -2], [40, 10], [32, 18], [8, 12], [-8, 6]], true), '#fff', w); p.shape(spline([[28, 0], [40, 6], [40, 14], [30, 18], [26, 10]], true), black, w * 0.7);
  for (const d of [0, 1]) { const back = wary ? 1.5 : !k.calm && d === 0 && Math.sin(T * 1.9) > 0.5 ? 1.2 : 0; F(p, '-4,0! 0,-15! 4,0! z', '#fff', w * 0.7, -6 + d * 7, -11, -0.2 - back + kk * 0.5); }
  eye(p, 8, -3, 4.4, w * 0.6, wary && !after ? -0.9 : 0.5, wary ? 0.3 : 0); if (k.ink) { seg(p, [-2, -6, 6, 6], w * 1.3, black); seg(p, [14, -8, 18, 6], w * 1.3, black); }
  c.restore(); c.restore();
  if (wary > 0.4 && !kick) ticks(k, 62, -128, 6, 9, 3, -2.9, -1.6);
  if (kk > 0.5) ticks(k, 4, -100, 6, 12, 4, 2.4, 3.9, undefined, 1.1);
  k.end();
}
