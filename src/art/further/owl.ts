// 87 owl. An owl on a post. Its hoot scares the hiccups out of him for 5 s: only the thumb makes him jump.
// Size: the post is 1.7 m tall and stands on the houses' side; the owl on it is 0.5 m wide and 0.6 m tall: 2.3 m in all. Not in the way.
// Idle: it turns its head right round, slowly, as owls can, and blinks one eye after the other. Its eyes are the two biggest round things in the street. Tell: breath 0..1, for 0.45 s: it fills up to nearly twice its width, the ear tufts stand, both eyes are wide and on him.
// hoot 0..1: the beak is open, the whole owl leans at him, and three rings leave it for him to walk into (the word is the game's: `says`, written over the rings). Afterwards it is pleased with itself: eyes shut, a little bow.
import { type Base, type Ctx, C, circle, clamp, F, seg, shut, smooth, spline, start, ticks } from './kit';
import { drawText, measureText } from '../lettering';

export interface OwlState extends Base {
  breath?: number; // 0..1 it fills up
  hoot?: number;   // 0..1 through the hoot
  says?: string;   // the hoot as the game spells it
  after?: number;  // 0..1 pleased
}
export function draw(ctx: Ctx, s: OwlState): void {
  const k = start(ctx, s, 541), { p, w, t, c } = k, br = smooth(s.breath ?? 0), hoot = clamp(s.hoot ?? 0), aft = smooth(s.after ?? 0), out = hoot > 0 ? Math.sin(Math.min(1, hoot * 1.4) * Math.PI) : 0, fat = 1 + br * 0.7 * (hoot > 0 ? 1 - hoot : 1), X = 30, brown = '#a8673a';
  p.tube({ closed: false, p: [X, 0, X + 1, -90, X, -170] }, 9, C.wood, w); F(p, '-16,0! 16,0! 16,-7! -16,-7! z', C.wood, w * 0.8, X, -170);
  c.save(); c.translate(X, -177); c.rotate(-out * 0.22 + aft * 0.12); c.scale(fat, 1 + br * 0.08);
  for (const d of [-1, 1]) p.line({ closed: false, p: [d * 8, -2, d * 9, 2, d * 14, 3] }, w * 0.9, C.orange); // feet
  p.shape(spline([[-20, -4], [-24, -30], [-18, -52], [0, -58], [18, -52], [24, -30], [20, -4], [0, 0]], true), brown, w * 1.05);
  p.shape(spline([[-11, -6], [-13, -24], [0, -32], [13, -24], [11, -6], [0, -3]], true), C.cream, w * 0.7); if (k.ink) for (const [x, y] of [[-5, -20], [5, -20], [0, -12], [-6, -8], [6, -8]]) seg(p, [x - 3, y, x, y + 2.5, x + 3, y], w * 0.6, brown);
  c.restore();
  // the head: it can turn all the way
  const turn = br || hoot || aft ? 0 : k.calm ? 0 : Math.sin(t * 0.7) * 1.6, hx = X - Math.sin(clamp(turn, -1, 1)) * 2 - out * 12, hy = -230 - br * 4 + out * 6 + aft * 4, back = Math.abs(turn) > 1.25;
  c.save(); c.translate(hx, hy); c.scale(1 + br * 0.25, 1);
  for (const d of [-1, 1]) F(p, '-5,0! 0,-14! 5,0! z', brown, w * 0.8, d * 15, -13, d * (0.4 - br * 0.3));
  p.shape(circle(0, 0, 23, 19), brown, w * 1.05);
  if (!back) { const lx = turn ? clamp(turn, -1, 1) * 6 : 0, wide = br > 0.3 || (hoot > 0 && hoot < 0.8);
    for (const d of [-1, 1]) { const ex = d * 10 + lx, r = wide ? 10.5 : 9; if (aft > 0.5 || (!wide && !k.calm && Math.sin(t * 1.3 + d) > 0.96)) { p.shape(circle(ex, -1, r), C.cream, w * 0.7); shut(p, ex, 0, 5, w, aft > 0.5); } else { p.shape(circle(ex, -1, r), C.sun, w * 0.7); p.fill(circle(ex - (br || hoot ? 3 : k.look * 2.5), wide ? 1 : 0, wide ? 5.4 : 4.4), p.ink); if (k.ink) p.fill(circle(ex - 4, -3, 1.5), '#fff'); } }
    if (out > 0.2) { F(p, '-5,0! 5,0! 0,-5! z', C.orange, w * 0.6, lx, 5); F(p, '-4,2! 4,2! 0,11! z', C.orange, w * 0.6, lx, 6 + out * 3); } else F(p, '-4.5,0! 4.5,0! 0,9! z', C.orange, w * 0.6, lx, 5); }
  else if (k.ink) for (const y of [-6, 2, 9]) seg(p, [-9, y, 0, y + 3, 9, y], w * 0.7, '#5f3a22');
  c.restore();
  if (br > 0.4 && !hoot) ticks(k, hx, hy - 34, 6, 8, 3, -2.3, -0.85);
  if (hoot > 0.05 && hoot < 0.95) { for (let i = 0; i < 3; i++) { const f = hoot * 1.3 - i * 0.22; if (f < 0.05 || f > 1) continue; const x = hx - 30 - f * 150, r = 14 + f * 34; p.line({ closed: false, p: [x + 6, hy - r, x - 2, hy - r * 0.5, x - 5, hy + 2, x - 2, hy + r * 0.5, x + 6, hy + r] }, w * (1.2 - f * 0.5)); }
    if (s.says && k.ink) { const m = measureText(s.says, 34, { weight: 0.17 }); drawText(c, s.says, hx - 60 - m.width, hy - 44, 34, { weight: 0.17, color: p.mono || p.ink, seed: 5 }); } }
  k.end();
}
