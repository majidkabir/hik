// 86 gum. Chewing gum on the pavement. He treads in it, and his next hiccup starts 0.2 s late, on a string: let go earlier, once.
// Two pictures. 'spot': the gum, 0.3 m across and 0.07 m high. Idle and tell in one: it blows a bubble as big as a fist, slowly, and lets it down again; it is the only shiny thing on a dry pavement, and it is pink where nothing else on the ground is.
// 'string': origin at the spot. From it to his shoe at `foot` (metres from the spot, y up) goes the string, in three strands that get thinner the longer it is. tight 0..1: the moment it holds him back: one straight wire, the spot is pulled up into a tent, two lines shiver beside it. snap 0..1: it lets go: the string flies after him in a curl and the spot claps flat and trembles.
import { type Base, type Ctx, C, circle, clamp, seg, smooth, spline, start, ticks } from './kit';

export interface GumState extends Base {
  mode?: 'spot' | 'string';
  foot?: { x: number; y: number }; // 'string': where his shoe is, metres from the spot
  tight?: number;                  // 0..1 it holds him
  snap?: number;                   // 0..1 it lets go
}
export function draw(ctx: Ctx, s: GumState): void {
  const k = start(ctx, s, 523), { p, w, t } = k, X = 15;
  if (s.mode === 'string') {
    const fx = (s.foot?.x ?? 0.5) * 100 + X, fy = -(s.foot?.y ?? 0.3) * 100, tight = smooth(s.tight ?? 0), snap = clamp(s.snap ?? 0), len = Math.hypot(fx - X, fy), thin = clamp(1 - len / 220, 0.25, 1), tent = tight * 12;
    p.shape(spline([[X - 15, 0, 1], [X - 9, -4 - tent * 0.3], [X + (fx - X) * 0.06, -7 - tent], [X + 10, -4 - tent * 0.3], [X + 15, 0, 1]], true), C.pink, w * 0.9);
    if (snap > 0) { const f = snap, cx = fx - (fx - X) * (1 - f) * 0.6, cy = fy * (0.4 + f * 0.6); p.tube(spline([[fx, fy], [cx, cy - 10], [cx - 14 * (1 - f), cy + 8], [cx - 4, cy - 4 + f * 6]], false), 2.6 * thin + 1.2, C.pink, w * 0.5); if (snap < 0.6) ticks(k, X, -8, 6, 7, 3, -2.4, -0.7, undefined, 0.8); }
    else { const sag = (1 - tight) * Math.min(30, len * 0.18); for (const d of [-1, 1, 0]) { if (tight > 0.7 && d) continue; const q = spline([[X + d * 4, -6 - tent], [(X + fx) / 2 + d * 5, (fy - 6) / 2 + sag + d * 3], [fx + d * 2, fy]], false); if (d) p.line(q, w * 0.9 * thin + 0.6, C.pink, 0.4); else p.tube(q, 3.4 * thin + 1.4, C.pink, w * 0.5); }
      if (tight > 0.5 && k.ink) { const mx = (X + fx) / 2, my = fy / 2, sh = k.calm ? 0 : Math.sin(t * 60) * 2; seg(p, [mx - 14, my - 12 + sh, mx - 6, my - 18 + sh], w * 0.7); seg(p, [mx + 8, my + 14 - sh, mx + 16, my + 8 - sh], w * 0.7); } }
    k.end(); return;
  }
  const b = k.calm ? 0.8 : Math.max(0, Math.sin(t * 1.6)) ** 0.6, r = 2 + b * 11;
  p.shape(spline([[X - 15, 0, 1], [X - 13, -5], [X - 2, -7], [X + 11, -5], [X + 15, 0, 1]], true), C.pink, w * 0.9);
  p.shape(circle(X + 2, -6 - r * 0.8, r, r * 0.92), '#ffc2d8', w * 0.7); if (k.ink) { seg(p, [X - r * 0.4, -6 - r * 1.3, X - r * 0.1, -6 - r * 1.55], w * 0.7, '#fff'); if (!k.calm && b < 0.06) ticks(k, X + 2, -10, 5, 6, 3, -2.4, -0.7, undefined, 0.7); }
  k.end();
}
