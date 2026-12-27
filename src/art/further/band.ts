// 57 band. A marching band crosses, in a row, towards him: the tuba is high and the flute is low. A sentence of high and low hops.
// This draws ONE player (who: 'tuba', 'drum' or 'flute'); the game sends the row.
// Size: tuba 0.8 m wide and 1.5 m to the rim of the horn (a full hiccup); drum 0.7 m and 1.1 m; flute 0.45 m and 0.8 m (she is the smallest, a small hop). They march to the left.
// Idle: knees up in step (give them all the same t), plumes bob, a note leaves each instrument on the beat: big and round from the tuba, small and quick from the flute. Tell: you see the height of each long before it is there, and the tuba's bell is yellow against any sky.
// awe 0..1: he went over; the player looks up after him and the note goes wrong (it has a kink in it).
import { type Base, type Ctx, C, circle, clamp, eye, F, limb, seg, spline, start } from './kit';

export interface BandState extends Base {
  who?: 'tuba' | 'drum' | 'flute';
  awe?: number;
}
export function draw(ctx: Ctx, s: BandState): void {
  const k = start(ctx, s, 331), { p, w, t, c } = k, who = s.who ?? 'tuba', z = who === 'flute' ? 0.62 : who === 'drum' ? 0.86 : 1, a = k.calm ? 0.8 : t * 9, awe = clamp(s.awe ?? 0), W = w / z, X = 34;
  c.save(); c.scale(z, z); c.translate(0, -Math.abs(Math.sin(a)) * 2);
  for (const d of [0, Math.PI]) { const up = Math.max(0, Math.sin(a + d)); limb(p, X, -54, X - 6 - up * 12, -6 - up * 16, -8 - up * 6, 8, '#fff', W); F(p, '-10,-6! 5,-6 7,0! -10,0! z', C.dark, W * 0.7, X - 8 - up * 12, -1 - up * 16, -up * 0.3); }
  p.shape(spline([[X - 14, -102, 1], [X + 14, -102, 1], [X + 16, -76], [X + 15, -50, 1], [X - 15, -50, 1], [X - 16, -76]], true), C.red, W); if (k.ink) { seg(p, [X - 10, -96, X, -70, X + 10, -96], W * 0.9, C.sun); for (const y of [-88, -76, -64]) p.fill(circle(X, y, 1.8), C.sun); }
  const hy = -116; p.shape(circle(X, hy, 12.5), who === 'drum' ? C.tan : C.pale, W); F(p, '-12,0! -11,-20! 11,-20! 12,0! z', C.blue, W * 0.9, X, hy - 9); F(p, '-14,0! 6,0! 6,4! -17,5! z', C.dark, W * 0.6, X, hy - 9); p.shape(circle(X, hy - 34 + Math.sin(a * 2) * 1.5, 5, 7), C.sun, W * 0.7);
  if (awe > 0.3) eye(p, X - 6, hy + 1, 3.8, W * 0.7, -0.2, -0.9); else eye(p, X - 6, hy + 1, 3.4, W * 0.7, -0.8, 0);
  const beat = k.calm ? 0.4 : (t * 1.43) % 1, note = (x: number, y: number, r: number): void => { p.shape(circle(x, y, r, r * 0.8), p.ink, W * 0.3); seg(p, awe > 0.3 ? [x + r, y, x + r + 4, y - r * 2, x + r - 3, y - r * 3.4] : [x + r, y, x + r, y - r * 2, x + r, y - r * 3.6], W * 0.8); };
  if (who === 'tuba') { p.tube(spline([[X - 6, -66], [X + 18, -60], [X + 28, -84], [X + 24, -112], [X + 24, -134]], false), 9, C.sun, W * 0.8); p.shape(spline([[X, -152, 1], [X + 48, -148, 1], [X + 32, -132], [X + 18, -132]], true), C.sun, W * 1.05); p.shape(circle(X + 24, -150, 22, 5.5), '#e07b00', W * 0.8); limb(p, X - 10, -94, X - 6, -70, 8, 6.5, C.red, W); p.shape(circle(X - 6, -68, 4.6), C.pale, W * 0.6); if (beat < 0.6) note(X + 14 - beat * 30, -166 - beat * 40, 6.5); }
  else if (who === 'drum') { p.shape(circle(X - 22, -68, 13, 19), '#fff', W); p.shape({ closed: true, p: [X - 22, -87, X - 4, -85, X - 4, -51, X - 22, -49] }, C.blue, W * 0.9); const hit = beat < 0.2 ? 1 : 0; for (const d of [-1, 1]) { limb(p, X + d * 10, -94, X - 20 + d * 6, -90 + hit * 6 * (d > 0 ? 1 : 0) - (d < 0 ? 10 : 0), d * 6, 6, C.red, W); seg(p, [X - 20 + d * 6, -92 - (d < 0 ? 10 : 0) + hit * 6, X - 30 + d * 4, -86 + (d < 0 ? -12 : 0) + hit * 8], W * 0.9, C.wood); } if (hit) { seg(p, [X - 44, -78, X - 52, -82], W * 0.8); seg(p, [X - 45, -66, X - 54, -66], W * 0.8); } }
  else { seg(p, [X - 34, hy + 9, X - 8, hy + 8, X + 12, hy + 7], W * 1.4, C.steel); for (const d of [0, 1]) { limb(p, X + (d ? 10 : -10), -96, X - 24 + d * 22, hy + 10, d ? -6 : 6, 5.5, C.red, W); p.shape(circle(X - 24 + d * 22, hy + 9, 3.8), C.pale, W * 0.6); } for (const f of [beat, (beat + 0.5) % 1]) if (f < 0.7) note(X - 40 - f * 26, hy + 2 - f * 34 + Math.sin(f * 20) * 3, 3.4); }
  c.restore();
  k.end();
}
