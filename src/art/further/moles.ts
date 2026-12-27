// 73 moles. Molehills come up one after another under his feet, and each pop lifts him. Ride the pops over a long thing.
// This draws ONE hill; the game sends the row. Size: 0.7 m wide. The heap is 0.3 m high and stays; the mole that comes out of it carries him on its helmet at 0.6 m (pop 1). The helmet is flat on top: that is where he stands.
// Tell: crack 0..1, for 0.45 s before: the pavement bulges, cracks run out to both sides, crumbs hop. pop 0..1: the heap is thrown up and the mole comes out: miner's helmet with a lamp, round glasses, spade hands. load 0..1: he is on the helmet: it pushes with both hands, shuts its eyes, and is proud of it.
// Idle, afterwards: lamp on, it looks after him and waves a hand, then goes down (pop back to 0). The heap keeps a tuft of grass.
import { type Base, type Ctx, C, circle, clamp, F, hash, seg, shut, smooth, spline, start, ticks } from './kit';

export interface MolesState extends Base {
  crack?: number; // 0..1 it is coming
  pop?: number;   // 0..1 heap and mole are out
  load?: number;  // 0..1 he stands on it
}
/** How high he stands on it, metres: the helmet's top. */
export const liftOf = (s: MolesState): number => 0.3 + 0.3 * smooth(clamp(s.pop ?? 0) * 1.6 - 0.6);
export function draw(ctx: Ctx, s: MolesState): void {
  const k = start(ctx, s, 443), { p, w, t } = k, cr = clamp(s.crack ?? 0), pop = clamp(s.pop ?? 0), ld = smooth(s.load ?? 0), heap = smooth(pop * 2.5), out = smooth(pop * 1.6 - 0.6), X = 35, earth = '#8a5a3a';
  if (cr > 0 && heap < 1) { const b = 4 + cr * 13, sh = k.calm ? 0 : Math.sin(t * 34) * cr * 1.5; p.shape(spline([[X - 30, 0, 1], [X - 14 + sh, -b], [X + 14 + sh, -b], [X + 30, 0, 1]], true), '#c9a27a', w);
    if (k.ink) { seg(p, [X - 8 + sh, -b - 1, X - 2, -b * 0.45, X - 7, 0], w * 0.9); seg(p, [X + 6 + sh, -b - 1, X + 11, -b * 0.5, X + 5, 0], w * 0.9); for (const d of [-1, 1]) seg(p, [X + d * 30, -1, X + d * (40 + cr * 12), -5, X + d * (50 + cr * 22), -1], w * 0.8); for (let i = 0; i < 5; i++) { const f = k.calm ? 0.5 : (t * 5 + i / 5) % 1; p.fill(circle(X - 28 + i * 14, -b * 0.6 - Math.sin(f * Math.PI) * 22 * cr, 2.8), earth); } if (cr > 0.6) ticks(k, X, -b - 4, 4, 7, 3, -2.3, -0.85, undefined, 0.8); } }
  if (out > 0.02) { // the mole, behind its heap
    const top = -26 - out * 34 + ld * 4, sh = !k.calm && ld > 0.5 ? Math.sin(t * 30) * 0.8 : 0;
    p.shape(spline([[X - 17, 0, 1], [X - 18, top + 30], [X - 14 + sh, top + 8], [X + 14 + sh, top + 8], [X + 18, top + 30], [X + 17, 0, 1]], true), '#3a3550', w);
    for (const d of [-1, 1]) { const up = ld > 0.3 ? 1 : !k.calm && d > 0 && pop >= 1 && Math.sin(t * 9) > 0 ? 0.7 : 0; F(p, '-7,0 -8,-9 -3,-14 3,-14 8,-9 7,0 z', C.pink, w * 0.7, X + d * 22, top + 30 - up * 22, d * (0.5 - up * 0.3)); }
    if (ld > 0.5) { shut(p, X - 6 + sh, top + 17, 3.6, w, true); shut(p, X + 6 + sh, top + 17, 3.6, w, true); } else for (const d of [-1, 1]) { p.shape(circle(X + d * 6.5, top + 17, 5.4), '#fff', w * 0.6); p.fill(circle(X + d * 6.5 + (ld ? 0 : 1.4), top + 17 - (pop >= 1 ? 1 : 0), 1.5), '#17131f'); }
    p.shape(circle(X + sh, top + 25, 4.2, 3.4), C.pink, w * 0.6); if (k.ink) seg(p, [X - 4, top + 31, X, top + 33, X + 4, top + 31], w * 0.6, '#fff');
    F(p, '-18,8! -15,-1 15,-1 18,8! z', C.sun, w, X + sh, top); F(p, '-22,8! 22,8! 22,11! -22,11! z', C.sun, w * 0.7, X + sh, top); p.shape(circle(X + sh, top + 4, 4.4), '#fff', w * 0.6); if (out > 0.8) ticks(k, X + sh, top + 4, 7, 5, 3, -0.6, 0.6, C.orange, 0.7);
    if (ld > 0.3 && ld < 0.95) for (const d of [-1, 1]) ticks(k, X + d * 30, top + 6, 2, 7, 2, d > 0 ? -0.7 : 3.0, d > 0 ? 0.1 : 3.8, undefined, 0.8);
  }
  if (heap > 0.02) { const h = 30 * heap, q: number[][] = [[X - 36, 0, 1]]; for (let i = 0; i <= 6; i++) q.push([X - 30 + i * 10, -h * Math.sin(((i + 0.5) / 7) * Math.PI) * (out > 0.02 ? 0.62 : 1) - hash(i, 7) * 4 * heap]); q.push([X + 36, 0, 1]); p.shape(spline(q, true), earth, w * 1.05);
    if (k.ink) { for (const [x, y] of [[-16, -7], [4, -5], [18, -9]]) seg(p, [X + x, y * heap, X + x + 5, y * heap - 1], w * 0.6, '#5f3a22'); seg(p, [X - 27, -8 * heap, X - 30, -19 * heap], w * 0.8, C.leaf); seg(p, [X - 25, -8 * heap, X - 22, -17 * heap], w * 0.8, C.leaf); }
    if (pop > 0.05 && pop < 0.6 && k.ink) for (let i = 0; i < 5; i++) { const a = -2.7 + i * 0.57, r = 30 + pop * 50; p.fill(circle(X + Math.cos(a) * r, -10 + Math.sin(a) * r, 2.6), earth); } }
  k.end();
}
