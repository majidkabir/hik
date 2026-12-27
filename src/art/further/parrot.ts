// 12 parrot. It sits in an open window above the pavement and says "Morning!" exactly as the jogger does. Nobody comes.
// Size: the window is 0.9 m wide, its sill 1.9 m up (over his hat: it is never in the way). The bird is 0.45 m, its tail hangs over the sill.
// Idle: it bobs, blinks, the tail swings, and it looks down at him. Tell that it is NOT the jogger: the word comes out of a beak, up here, in a bubble with a feather on it. Afterwards one eye shuts: it knows what it did.
import { type Base, type Ctx, bubble, C, circle, clamp, F, seg, shut, smooth, spline, start } from './kit';
import { drawText, measureText } from '../lettering';

export interface ParrotState extends Base {
  says?: string;  // the jogger's word in the language of the game. Nothing: no bubble
  speak?: number; // 0..1 through saying it: beak open and the bubble until 0.75, then it is pleased with itself
  h?: number;     // metres from the pavement to the sill, 1.9 if not said
}
export function draw(ctx: Ctx, s: ParrotState): void {
  const k = start(ctx, s, 89), { p, w, t, c } = k, Y = -(s.h ?? 1.9) * 100, sp = clamp(s.speak ?? 0), talk = sp > 0 && sp < 0.75 ? 1 : 0, proud = smooth((sp - 0.75) / 0.1);
  // the window: dark inside, white frame, one shutter
  F(p, '0,0! 90,-1! 89,-84! 1,-85! z', '#3a3550', w, 0, Y); if (k.ink) { seg(p, [45, Y - 84, 45, Y - 2], w * 0.9, '#fff'); seg(p, [3, Y - 46, 88, Y - 47], w * 0.9, '#fff'); }
  F(p, '-9,0! 99,-1! 100,8! -10,9! z', '#fff', w, 0, Y); F(p, '90,-1! 118,-5! 117,-80! 89,-84! z', C.teal, w * 0.9, 0, Y); if (k.ink) for (const y of [-64, -46, -28]) seg(p, [95, Y + y, 113, Y + y + 1], w * 0.7);
  const bob = k.calm ? 0 : Math.abs(Math.sin(t * 3.2)) * 3 * (1 - talk) + talk * Math.sin(t * 30) * 1.5, sw = k.calm ? 0 : Math.sin(t * 1.8) * 5, bx = 30, by = Y - 4 - bob;
  // tail over the sill
  p.shape(spline([[bx + 2, by - 6, 1], [bx + 13, by - 6, 1], [bx + 16 + sw, by + 30], [bx + 12 + sw * 1.3, by + 46, 1], [bx + 5 + sw, by + 30]], true), C.blue, w * 0.8); p.shape(spline([[bx - 3, by - 6, 1], [bx + 6, by - 6, 1], [bx + 5 + sw * 0.7, by + 26], [bx + sw, by + 38, 1], [bx - 3 + sw * 0.5, by + 22]], true), C.red, w * 0.8);
  // body, wing, head
  p.shape(spline([[bx - 12, by - 2], [bx - 14, by - 26], [bx - 6, by - 44], [bx + 10, by - 44], [bx + 18, by - 24], [bx + 14, by - 2]], true), C.green, w); p.shape(spline([[bx + 2, by - 32], [bx + 15, by - 30], [bx + 19, by - 12], [bx + 12, by - 3, 1], [bx + 4, by - 14]], true), C.blue, w * 0.8);
  if (k.ink) { seg(p, [bx - 8, by, bx - 9, by + 4], w, C.orange); seg(p, [bx - 1, by, bx - 1, by + 4], w, C.orange); }
  const hx = bx - 6, hy = by - 50 - proud * 3;
  p.shape(circle(hx, hy, 13.5, 13), C.sun, w); F(p, '-2,-12 6,-21 4,-12 12,-17 8,-8 z', C.red, w * 0.6, hx, hy - 2);
  const gape = talk * (0.55 + (k.calm ? 0.3 : Math.abs(Math.sin(t * 16)) * 0.45));
  c.save(); c.translate(hx - 10, hy + 1); F(p, '2,1! -8,3 -15,9 -11,14 -2,9! z', '#2b1b14', w * 0.6, 0, 0, gape * 0.9); F(p, '3,-6! -8,-8 -18,-2 -17,8 -9,2 2,3! z', C.orange, w * 0.8, 0, 0, -gape * 0.35); c.restore();
  if (proud > 0.5) { shut(p, hx + 1, hy - 3, 4, w, true); } else { p.shape(circle(hx + 1, hy - 3, 6), '#fff', w * 0.6); p.fill(circle(hx - 0.5 - k.look, hy - 1.5, 2.6), p.ink); if (!k.calm && Math.sin(t * 2.3) > 0.97) { p.fill(circle(hx + 1, hy - 3, 6), C.sun); shut(p, hx + 1, hy - 3, 4, w); } }
  // what it says
  if (s.says && talk && k.ink) { const size = 30, m = measureText(s.says, size, { weight: 0.16 }), bw = m.width + 26, x0 = hx - 34 - bw, y0 = hy - 54; bubble(k, x0, y0, bw, 46, hx - 22, hy + 4); drawText(c, s.says, x0 + 13, y0 + 34, size, { weight: 0.16, color: p.mono || p.ink, seed: 5 }); F(p, '0,0 9,-10 16,-12 12,-3 z', C.green, w * 0.5, x0 + bw - 12, y0 + 3); }
  if (proud > 0.5) { seg(p, [hx + 16, hy - 16, hx + 22, hy - 22], w * 0.7); seg(p, [hx + 19, hy - 9, hx + 27, hy - 11], w * 0.7); }
  k.end();
}
