// 27 letterbox. It eats his hat, and posts it to the next letterbox, which gives it back. Without the hat the cones do not know him.
// Size: 0.46 m wide, 1.2 m tall. It stands at the wall and is not in the way: it only takes the hat as he goes by.
// Idle: its eyes follow his hat, not him. Tell: it licks its slot (want 0..1). eat 0..1: the slot opens as wide as the box, the hat goes in point first, one swallow. full: it chews, the brim hangs out.
// give 0..1, the next box: its door falls open and the hat comes flying back, with a stamp on it.
import { type Base, type Ctx, C, circle, clamp, eye, F, lerp, poly, seg, shut, smooth, spline, start, ticks } from './kit';
import { drawHat } from '../hik';

export interface LetterboxState extends Base {
  want?: number;  // 0..1 he comes near with a hat on: the tongue
  eat?: number;   // 0..1 the hat goes in. We draw the hat: it comes from `from`
  from?: { x: number; y: number }; // where his hat was, metres from the origin (y up); -0.5, 1.25 if not said
  full?: boolean; // it has one inside
  give?: number;  // 0..1 the hat comes out of this one and flies to `from`
}
export function draw(ctx: Ctx, s: LetterboxState): void {
  const k = start(ctx, s, 163), { p, w, t, c } = k, want = smooth(s.want ?? 0), eat = clamp(s.eat ?? 0), give = clamp(s.give ?? 0), fx = (s.from?.x ?? -0.5) * 100, fy = -(s.from?.y ?? 1.25) * 100;
  const gape = Math.max(want * 0.25, Math.sin(clamp(eat / 0.75) * Math.PI) ** 0.6, s.full && !k.calm ? 0.12 + Math.sin(t * 9) * 0.1 : s.full ? 0.15 : 0), gulp = smooth((eat - 0.7) / 0.15) * (1 - smooth((eat - 0.85) / 0.15)), X = 23;
  const hatAt = (f: number, out: boolean): void => { const x = lerp(fx, X, f), y = lerp(fy, -84, f) - Math.sin(f * Math.PI) * (out ? 60 : 26), rot = out ? (1 - f) * 7 : f * 2.4; c.save(); c.translate(x, y); c.rotate(rot); const z = lerp(1, 0.6, f); c.scale(z, z); drawHat(p, 0, 16, 0, w / z); if (out && k.ink) { F(p, '-6,-7! 6,-7! 6,6! -6,6! z', '#fff', w * 0.5, -1, -4, 0.2); p.line(circle(4, 0, 6), w * 0.5); seg(p, [-2, -1, 4, 0, 10, -1], w * 0.4); } c.restore(); };
  if (give > 0.25 && give < 1) hatAt(1 - smooth((give - 0.25) / 0.75), true);
  // the pillar
  F(p, '0,0! 1,-12! 45,-12! 46,0! z', C.dark, w); c.save(); c.translate(X, -12); c.scale(1 + gulp * 0.12, 1 - gulp * 0.03); c.translate(-X, 12);
  p.shape(spline([[3, -12, 1], [3, -100, 1], [5, -113], [23, -121], [41, -113], [43, -100, 1], [43, -12, 1]], true), C.red, w * 1.05); F(p, '0,-100! 46,-100! 47,-94! -1,-94! z', C.red, w * 0.9);
  // a door, below: closed with a little plate, or open
  if (give > 0.05) { F(p, '10,-52! 36,-52! 36,-18! 10,-18! z', '#3a1320', w * 0.7); c.save(); c.translate(10, -18); c.rotate(0); F(p, `0,0! 26,0! ${26 + smooth(give * 4) * 8},${smooth(give * 4) * 14}! ${smooth(give * 4) * -8},${smooth(give * 4) * 14}! z`, C.red, w * 0.8); c.restore(); }
  else { p.line(poly([10, -52, 36, -52, 36, -18, 10, -18]), w * 0.6); p.shape(poly([15, -46, 31, -46, 31, -36, 15, -36]), '#fff', w * 0.5); if (k.ink) { seg(p, [18, -43, 28, -43], w * 0.4); seg(p, [18, -39.5, 25, -39.5], w * 0.4); p.fill(circle(32, -27, 1.6), p.ink); } }
  // eyes on the hat
  const ey = -102 - gape * 3, lx = -0.75, ly = -0.55;
  if (gulp > 0.3 || (give > 0.3 && give < 1)) { shut(p, 15, ey, 4, w, gulp > 0.3); shut(p, 31, ey, 4, w, gulp > 0.3); }
  else { eye(p, 15, ey, 5.4, w * 0.8, lx, ly); eye(p, 31, ey, 5.4, w * 0.8, lx, ly); if (k.ink && want > 0.3) { seg(p, [9, ey - 9, 20, ey - 6], w * 0.8); seg(p, [26, ey - 6, 37, ey - 9], w * 0.8); } }
  // the slot is a mouth
  const mh = 3.4 + gape * 22; p.shape(spline([[8, -84 - mh * 0.3, 1], [23, -86 - mh * 0.5], [38, -84 - mh * 0.3, 1], [38, -82 + mh * 0.7], [23, -80 + mh], [8, -82 + mh * 0.7]], true), '#3a1320', w * 0.8);
  if (want > 0.3 && eat === 0 && k.ink) { const l = k.calm ? 0.5 : Math.sin(t * 7) * 0.5 + 0.5; F(p, '-5,0! -6,6 -1,10 5,7 5,0! z', '#ff4b6e', w * 0.5, 14 + l * 16, -82 + mh * 0.5); }
  if (s.full && k.ink) { F(p, '-13,0 0,-3 13,0 12,4 0,6 -12,4 z', C.hat, w * 0.7, 23, -80 + mh * 0.6); } // a brim
  c.restore();
  if (eat > 0 && eat < 0.75) hatAt(smooth(eat / 0.72), false);
  if (gulp > 0.2) ticks(k, X, -124, 6, 8, 3, -2.2, -0.9);
  if (give > 0.2 && give < 0.6) ticks(k, X, -36, 22, 9, 4, -2.9, -0.2);
  k.end();
}
