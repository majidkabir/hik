// 77 followers. Three quiet passes and the cat walks behind him; then the duckling; then the snail. They help: the cat clears the pigeons, the duckling warns of holes. Keep them by not falling.
// This draws ONE follower (who: 'cat', 'duckling' or 'snail'), going right; the game puts them in a row behind him, about 0.6 m apart. Sizes: cat 0.65 m long, 0.45 m to the ears, 0.7 m with the tail up; duckling 0.3 by 0.26 m; snail 0.45 by 0.4 m: it rides a roller skate, or it would never keep up.
// Idle: each walks in its own time. air 0..1: he is in the air: all three heads follow him up, and the cat's tail is a question mark.
// join 0..1: it falls in behind him: one hop, three lines. help 0..1: the cat goes flat and fast, ears back (the pigeons are the caller's); the duckling stands tall, wings out, and peeps ahead: there is a hole. leave 0..1: he fell: it sits down where it is, looks at him, and waits. Nobody goes off in a huff.
import { type Base, type Ctx, C, circle, clamp, eye, F, seg, shut, smooth, spline, start, ticks, wheel } from './kit';
import { duck } from './duckling';
import { snail } from './snail';

export interface FollowersState extends Base {
  who?: 'cat' | 'duckling' | 'snail';
  air?: number;   // 0..1 he is in the air
  join?: number;  // 0..1 it falls in
  help?: number;  // 0..1 it does its bit
  leave?: number; // 0..1 it sits down and waits
}
export function draw(ctx: Ctx, s: FollowersState): void {
  const k = start(ctx, s, 463), { p, w, t, c } = k, who = s.who ?? 'cat', air = smooth(s.air ?? 0), join = clamp(s.join ?? 1), help = smooth(s.help ?? 0), sit = smooth(s.leave ?? 0), hop = join < 1 ? Math.sin(join * Math.PI) * 22 : 0, a = k.calm ? 0.9 : t * (who === 'cat' ? 10 : 15) * (1 - sit);
  c.translate(0, -hop);
  if (who === 'duckling') { const tall = help * 0.25; c.save(); c.translate(15, 0); c.scale(1, 1 + tall); c.rotate(-air * 0.3); duck(p, 0, k.calm || sit ? 0 : -Math.abs(Math.sin(a)) * 2.5, 0.72, w * 0.9, true, help, false, -1); c.restore(); if (help > 0.4) ticks(k, 32, -24, 5, 9, 3, -0.7, 0.3, undefined, 0.8); }
  else if (who === 'snail') { F(p, '-4,-7! 44,-7! 48,-12! 46,-3! -4,-3! z', C.sky, w * 0.7); wheel(k, 6, -4, 4.5, a, C.orange, '#fff', 1); wheel(k, 36, -4, 4.5, a + 1, C.orange, '#fff', 1); snail(k, 2, -9, 0.95, sit ? 1 : a * 0.3, air ? -1 : 0, 0, C.orange, false); if (!sit && k.ink) for (let i = 0; i < 2; i++) seg(p, [-10 - i * 4, -5 - i * 9, -20 - i * 4, -5.5 - i * 9, -30 - i * 6, -5 - i * 9], w * 0.6); }
  else { // the cat: black, white socks
    const run = help, lo = run * 7 + sit * 0, by = -22 + lo, hx = 52 + run * 8, hy = -31 + lo - air * 5 - sit * 6, fur = '#3a3550';
    { const q = air > 0.4 ? [[6, by - 4], [-4, by - 22], [2, by - 40], [12, by - 44], [14, by - 34]] : sit > 0.5 ? [[6, -8], [-8, -4], [-16, -10], [-12, -18]] : [[6, by - 4], [-2, by - 20 + run * 16], [-4 - run * 14, by - 36 + run * 30 + Math.sin(a * 0.5) * 3], [2 - run * 20, by - 46 + run * 42]]; p.tube(spline(q, false), 4.5, fur, w * 0.7); }
    if (sit > 0.5) { p.shape(spline([[4, 0, 1], [2, -18], [12, -30], [30, -34], [40, -20], [42, 0, 1]], true), fur, w); for (const x of [30, 38]) F(p, '-3,0! -3,-16 3,-16 3,0! z', '#fff', w * 0.6, x, 0); }
    else { for (const [x, ph] of [[10, 0], [16, 2.2], [40, 3.1], [46, 0.9]]) { const f = Math.sin(a + ph) * (6 + run * 8), l = Math.max(0, Math.cos(a + ph)) * 4; seg(p, [x, by + 4, x + f * 0.5, by + 12, x + f, -3 - l], w * 1.9, fur); p.shape(circle(x + f + 1, -2.5 - l, 3.4, 2.6), '#fff', w * 0.5); }
      p.shape(spline([[4, by - 4], [14, by - 13 + run * 4], [38, by - 13 + run * 4], [50, by - 6], [48, by + 6], [28, by + 9], [8, by + 7]], true), fur, w); }
    c.save(); c.translate(hx, hy); c.rotate(-air * 0.5); p.shape(circle(0, 0, 10.5, 9.5), fur, w); for (const d of [-1, 1]) F(p, '-4,0! 0,-9! 4,0! z', fur, w * 0.7, d * 6, -7, d * 0.25 - run * 0.9 * d);
    if (sit > 0.5 && !air) { shut(p, -3, -1, 2.6, w); shut(p, 5, -1, 2.6, w); } else { eye(p, -3, -1, 3.3, w * 0.5, air ? 0 : 0.6, air ? -0.9 : 0); eye(p, 5.5, -1, 3.1, w * 0.5, air ? 0 : 0.6, air ? -0.9 : 0); } p.fill(circle(2, 4, 1.5), C.pink);
    if (k.ink) for (const d of [-1, 1]) { seg(p, [2 + d * 4, 5, 2 + d * 14, 3], w * 0.4, '#fff'); seg(p, [2 + d * 4, 6, 2 + d * 13, 8], w * 0.4, '#fff'); } c.restore();
    if (run > 0.4 && k.ink) for (let i = 0; i < 3; i++) seg(p, [-12, -8 - i * 9, -24, -8.5 - i * 9, -36 - (i % 2) * 8, -8 - i * 9], w * 0.7);
  }
  if (join > 0.1 && join < 0.9) ticks(k, 20, -4, 16, 7, 3, -2.9, -0.25, undefined, 0.8);
  if (sit > 0.6 && k.ink && who !== 'cat') seg(p, [who === 'snail' ? 46 : 26, who === 'snail' ? -44 : -36, who === 'snail' ? 48 : 28, who === 'snail' ? -52 : -44], w * 0.7);
  k.end();
}
