// 56 bubble. A soap bubble as big as a man, resting on the pavement beside the pot it was blown from. A hiccup inside it floats him slowly upwards until he taps: tap to pop at the height he wants.
// Size: 1.5 m across. `y` is how high its underside is; the origin is the pavement under its middle. The pot and its wand stand 0.9 m to the left of it and are 0.3 m high.
// Idle: it wobbles like a jelly, two colours run round its rim, a small bubble leaves the wand now and then. Tell: it is see-through and empty, and exactly his size.
// inside(): draw him in it (called before the skin). pop 0..1: the skin is gone at once; a ring of drops flies out, and the word is his.
import { type Base, type Ctx, C, circle, clamp, F, seg, spline, start } from './kit';

export interface BubbleState extends Base {
  y?: number;          // metres from the pavement to its underside
  pop?: number;        // 0..1
  pot?: boolean;       // draw the pot of suds and the wand too (only where it starts)
  inside?: () => void;
}
export function draw(ctx: Ctx, s: BubbleState): void {
  const k = start(ctx, s, 317), { p, w, t, c } = k, Y = -(s.y ?? 0) * 100 - 75, pop = clamp(s.pop ?? 0), wb = k.calm ? 0 : Math.sin(t * 3.3) * 3, R = 75;
  if (s.pot) { F(p, '-108,0! -110,-22! -74,-22! -76,0! z', C.sky, w); seg(p, [-84, -20, -70, -44, -64, -58], w); p.line(circle(-60, -68, 9, 11), w, C.sun); if (k.ink && !k.calm) { const f = (t * 0.5) % 1; p.line(circle(-52 + f * 30, -72 - f * 50, 4 + f * 5), w * 0.6); } }
  s.inside?.();
  if (pop > 0) { if (pop < 1) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = R + pop * 60; p.shape(circle(Math.cos(a) * r, Y + Math.sin(a) * r, 4 * (1 - pop) + 1.5, 5 * (1 - pop) + 1.5), '#dff4ff', w * 0.5); } k.end(); return; }
  const q: number[][] = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; q.push([Math.cos(a) * (R + wb * Math.cos(a * 2)), Y + Math.sin(a) * (R - wb * Math.cos(a * 2))]); }
  if (k.ink) { c.globalAlpha = 0.22; p.fill(spline(q, true), '#bfe6ff'); c.globalAlpha = 1; const sp = spline(q, true); p.line(sp, w * 1.6, C.pink, 0.5, 0.05, 0.3); p.line(sp, w * 1.6, C.sky, 0.5, 0.55, 0.8); }
  p.line(spline(q, true), w * 0.9);
  if (k.ink) { seg(p, [-48, Y - 34, -36, Y - 50, -20, Y - 58], w * 2, '#fff'); seg(p, [-54, Y - 14, -52, Y - 22], w * 1.6, '#fff'); seg(p, [40, Y + 44, 50, Y + 32], w * 1.2, '#fff'); }
  k.end();
}
