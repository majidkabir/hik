// 93 moon. The moon has come down to lamp height, to look. Duck under the moon.
// Size: 1.3 m across. Its lowest point is `lo` metres above the pavement (1.15 if not said, the height of a lamp's shade: duck), its top 1.3 m above that. The origin is the pavement under its near edge.
// Idle: it bobs, slowly, as something does that weighs nothing; one eye, which follows him all the way (hikDx); two small stars have come along and go round it. Tell: the pool of pale light on the pavement under it, as long as the moon is wide, and the nose that points down at him.
// duck 0..1: he goes under: it leans over to see where he went, eyebrow up, and the stars get out of the way. bonk 0..1: he did not duck: it rocks, its eye shut tight, and one star falls off (he sits down; that is the caller's).
import { type Base, type Ctx, circle, clamp, eye, F, shut, smooth, spline, start, ticks } from './kit';

export interface MoonState extends Base {
  lo?: number;   // metres from the pavement to its lowest point, 1.15
  duck?: number; // 0..1 he is under it
  bonk?: number; // 0..1 he ran into it
}
export function draw(ctx: Ctx, s: MoonState): void {
  const k = start(ctx, s, 577), { p, w, t, c } = k, lo = (s.lo ?? 1.15) * 100, duck = smooth(s.duck ?? 0), bonk = clamp(s.bonk ?? 0), T = k.calm ? 0.4 : t, bob = k.calm ? 0 : Math.sin(t * 1.1) * 5, rock = bonk > 0 ? Math.sin(bonk * 14) * 0.25 * (1 - bonk) : 0, R = 65, cx = 65, cy = -lo - R - bob, gold = '#ffe68a';
  if (k.ink) { if (!p.mono) { c.globalAlpha = 0.75; p.fill(circle(cx, -1, 66, 7), '#fff3a0'); c.globalAlpha = 1; p.line(circle(cx, -1, 66, 7), w * 0.6, '#ffb400'); } else p.line(circle(cx, -1, 66, 7), w * 0.6); } // its light on the pavement
  c.save(); c.translate(cx, cy); c.rotate(-0.25 - duck * 0.5 + rock);
  // a sickle, open to the left, with a face in profile on its inner edge
  p.shape(spline([[-18, -R, 1], [28, -R * 0.82], [R * 0.92, -18], [R * 0.9, 26], [30, R * 0.84], [-22, R, 1], [10, R * 0.48], [20, 14], [6, 2, 1], [20, -8], [14, -R * 0.5]], true), gold, w * 1.15);
  if (bonk > 0.05 && bonk < 0.9) shut(p, 30, -22, 7, w); else { eye(p, 30, -22, 8.5, w * 0.8, clamp(-0.5 - k.look * 0.5, -1, 1), 0.7 + duck * 0.3); if (k.ink) p.line({ closed: false, p: [20, -36 - duck * 4, 30, -39 - duck * 5, 40, -35] }, w * 0.8); }
  if (k.ink) { p.line({ closed: false, p: bonk > 0.05 ? [22, 26, 28, 22, 34, 26] : [20, 24, 27, 28, 35, 25] }, w * 0.8); for (const [x, y, r] of [[50, 6, 5], [42, 40, 3.4], [44, -48, 3]]) p.line(circle(x, y, r), w * 0.5, '#e0b93c'); }
  c.restore();
  for (let i = 0; i < 2; i++) { const a = T * 0.9 + i * Math.PI, fall = i === 0 && bonk > 0.2 ? (bonk - 0.2) * 150 : 0, x = cx + Math.cos(a) * (R + 22 + duck * 16), y = cy + Math.sin(a) * (R * 0.5) - duck * 30 * (i ? 1 : 0.4) + fall; F(p, '0,-9! 3,-3! 9,-3! 4,1! 6,8! 0,4! -6,8! -4,1! -9,-3! -3,-3! z', '#fff', w * 0.6, x, y, a, 0.9); }
  if (bonk > 0.05 && bonk < 0.6) ticks(k, cx - 46, cy + 30, 6, 12, 4, 2.2, 3.9, undefined, 1.1);
  k.end();
}
