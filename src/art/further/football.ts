// 7 football. A child stands on the garden wall with a ball and kicks it at him. If he heads it, it flies back and the child cheers.
// Size: the ball is 0.22 m across and flies at 1.0 to 1.5 m, head height in a jump. The child is 1 m tall and stands ON the wall (0.95 m), so nothing of it is in the way.
// Idle: it rolls the ball under its foot, tongue out. Tell: the leg goes far back, arms out (wind 0..1, give it 0.45 s). Missing costs nothing: a shrug and a grin.
import { type Base, type Ctx, C, circle, eye, F, limb, moved, type Pen, poly, seg, shut, smooth, start, ticks } from './kit';

export interface FootballState extends Base {
  ball?: { x: number; y: number }; // middle of the ball in metres from the origin (the front end of the wall piece); x minus is towards him, y up from the pavement. Not given: it lies on the wall at the child's foot
  spin?: number;                   // radians the ball has turned
  back?: boolean;                  // it is flying back to the garden (the lines are on the other side)
  wind?: number;                   // 0..1 the leg goes back (the tell); -1..0 the leg is through, the ball is gone
  mood?: 'play' | 'cheer' | 'aw';  // cheer: he headed it. aw: it went past, a shrug
}
export function ball(p: Pen, x: number, y: number, r: number, spin: number, w: number): void {
  p.shape(circle(x, y, r), '#fff', w * 0.9);
  if (p.halo > 0) return; const q: number[] = [];
  for (let i = 0; i < 5; i++) { const a = spin + (i / 5) * Math.PI * 2; q.push(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42); }
  p.fill(poly(q), p.ink);
  for (let i = 0; i < 5; i++) { const a = spin + (i / 5) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); p.line({ closed: false, p: [x + c * r * 0.42, y + n * r * 0.42, x + c * r * 0.7, y + n * r * 0.7, x + c * r * 0.95, y + n * r * 0.95] }, w * 0.5); }
}
export function draw(ctx: Ctx, s: FootballState): void {
  const k = start(ctx, s, 67), { p, w, t, c } = k, mood = s.mood ?? 'play', wind = s.wind ?? 0, back = smooth(Math.max(0, wind)), thru = smooth(Math.max(0, -wind));
  const hop = mood === 'cheer' && !k.calm ? Math.abs(Math.sin(t * 9)) * 9 : 0, roll = !s.ball && !k.calm && wind === 0 ? Math.sin(t * 3) : 0;
  F(p, '-14,-95! 96,-96! 97,-88! -14,-87! z', '#fff8e6', w * 0.9); // the top of the wall it stands on
  const bx = s.ball ? s.ball.x * 100 : 12 + roll * 5, by = s.ball ? -s.ball.y * 100 : -106.5, K = 1.3;
  c.save(); c.translate(46, -95 - hop); c.scale(K, K); c.translate(-46, 95);
  const lean = back * 0.22 - thru * 0.2, hipX = 46, hipY = -126, nx = hipX + Math.sin(lean) * 24, ny = hipY - Math.cos(lean) * 24, hx = nx + Math.sin(lean) * 12, hy = ny - Math.cos(lean) * 12;
  // legs: one stands, one kicks
  limb(p, hipX + 3, hipY, 52, -100, -2, 5.5, C.tan, w); F(p, '-8,-5! 3,-6 5,1! -9,1! z', C.blue, w * 0.7, 52, -96);
  const fx = hipX - 14 + back * 34 - thru * 30 + roll * 4, fy = -103 - back * 20 - thru * 22 - (wind === 0 && !s.ball ? 8 : 0);
  limb(p, hipX - 3, hipY, fx, fy, 6 - back * 14 + thru * 4, 5.5, C.tan, w); F(p, '-8,-5! 3,-6 5,1! -9,1! z', C.blue, w * 0.7, fx - 1, fy + 4, back * 0.9 - thru * 0.7);
  // shorts and a shirt with a stripe
  p.shape(moved(poly([-10, 0, 10, 0, 11, 11, 1, 12, 0, 6, -1, 12, -11, 11]), hipX, hipY - 4, lean * 0.4), '#fff', w * 0.8);
  p.shape(moved(poly([-10, -26, 10, -26, 11, 0, -11, 0]), hipX, hipY - 3, lean), C.green, w * 0.9);
  if (k.ink) p.line(moved(poly([-10, -14, 10, -14], false), hipX, hipY - 3, lean), w * 1.5, '#fff');
  // arms
  const sx = nx, sy = ny + 4, up = mood === 'cheer', aw = mood === 'aw';
  const hands: [number, number][] = up ? [[sx - 18, sy - 30], [sx + 18, sy - 31]] : aw ? [[sx - 23, sy - 2], [sx + 23, sy - 3]] : [[sx - 20 - back * 6, sy + 6 - back * 14], [sx + 20 + back * 4, sy + 8 - back * 16]];
  hands.forEach(([x, y], i) => { limb(p, sx + (i ? 8 : -8), sy, x, y, (i ? -1 : 1) * (aw ? -7 : 4), 4.6, C.tan, w); p.shape(circle(x, y, 3.6), C.tan, w * 0.6); });
  // head: two bunches of hair, and it never looks anywhere but at the ball
  for (const d of [-1, 1]) p.shape(circle(hx + d * 12.5, hy - 5, 5.4, 6), '#2b1b14', w * 0.7);
  p.shape(circle(hx, hy, 12, 12.6), C.tan, w); F(p, '-12,-3 -8,-12 0,-14 8,-12 12,-3 4,-7 -5,-7 z', '#2b1b14', w * 0.6, hx, hy);
  const lx = Math.max(-1, Math.min(1, (bx - hx) / 60)), ly = Math.max(-1, Math.min(1, (by + 95 - (hy + 95) * K) / 60));
  if (up) { shut(p, hx - 5, hy, 3.2, w, true); shut(p, hx + 5, hy, 3.2, w, true); p.shape(circle(hx, hy + 6.5, 4.4, 3.6), '#5c0a2c', w * 0.5); }
  else { eye(p, hx - 5, hy - 0.5, 3.7, w * 0.8, lx, ly); eye(p, hx + 5, hy - 0.5, 3.7, w * 0.8, lx, ly); if (k.ink) { if (aw) seg(p, [hx - 4, hy + 7, hx, hy + 8.5, hx + 5, hy + 6], w * 0.7); else { seg(p, [hx - 3, hy + 7, hx + 3, hy + 7], w * 0.7); p.fill(circle(hx - 2.5, hy + 8.6, 2.2, 1.8), '#ff4b6e'); } } }
  c.restore();
  if (up) ticks(k, 46 + (hx - 46) * K, -95 + (hy + 95) * K - hop - 4, 26, 10, 5, -2.6, -0.5);
  if (back > 0.2) ticks(k, 46 + (fx - 46) * K + 14, -95 + (fy + 95) * K, 6, 10 * back, 3, -0.5, 0.5, undefined, 0.8); // the leg is on its way
  // the ball, and the air behind it
  if (s.ball) { const d = s.back ? -1 : 1; for (const [dy, l] of [[-7, 26], [0, 36], [7, 24]]) seg(p, [bx + d * 15, by + dy, bx + d * (15 + l * 0.5), by + dy - 1, bx + d * (15 + l), by + dy - 1], w * 0.8); }
  ball(p, bx, by, 11, (s.spin ?? 0) + roll * 0.6, w);
  k.end();
}
