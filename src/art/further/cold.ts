// 88 cold. A cold corner of the street. No hiccup of his own for 3 s, and then two at once. Use the calm, be ready for the double.
// Two pictures. 'corner': 1.4 m of the houses' side where it is winter: a drainpipe 2.7 m tall and a gutter with a row of icicles, a drift of snow against the wall, a frozen puddle at its foot with a face that shivers, a snowman as tall as a bin with a scarf (0.75 m), and the north wind's breath coming out of the pipe in blue curls. Nothing in the way. Tell: the blue, in a street that has none, and the curls that reach for him (reach 0..1).
// 'breath': his breath in the cold. Origin at his mouth; it goes up and ahead of him. n: which of his three breaths (1, 2, 3: one a second), k 0..1 through it. The clouds count for him: the first is one puff, the second two, and the third is big and has TWO small shapes shut in it that knock from inside: the double that is coming. burst 0..1: the third cloud opens and they are out.
import { type Base, type Ctx, C, circle, clamp, eye, F, seg, smooth, spline, start, ticks } from './kit';

export interface ColdState extends Base {
  mode?: 'corner' | 'breath';
  reach?: number;    // 'corner': 0..1 the cold has him
  n?: 1 | 2 | 3;     // 'breath': which breath
  k?: number;        // 'breath': 0..1 through it
  burst?: number;    // 'breath': 0..1 the two are let out
}
const ICE = '#bfe6ff', BLUE = '#35b6ff';
export function draw(ctx: Ctx, s: ColdState): void {
  const k = start(ctx, s, 547), { p, w, t, c } = k, T = k.calm ? 0.4 : t;
  if (s.mode === 'breath') {
    const n = s.n ?? 1, f = clamp(s.k ?? 0.5), burst = smooth(s.burst ?? 0), z = (0.5 + n * 0.28) * (0.5 + smooth(f * 2) * 0.5), x = 14 + f * 26, y = -10 - f * 34;
    c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha = k.ink ? 1 - clamp((f - 0.75) / 0.25) * 0.7 : 1; const W = w / Math.max(z, 0.6);
    if (burst < 0.6) { const q: number[][] = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, r = i % 2 ? 26 : 20; q.push([Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.9]); } p.shape(spline(q, true), '#fff', W * 0.8); p.shape(circle(-32, 16, 6), '#fff', W * 0.6); }
    else ticks(k, 0, 0, 22, 12, 7, -3.4, 0.3, undefined, 0.9);
    c.globalAlpha = 1;
    if (n === 2 && k.ink) for (const d of [-1, 1]) p.line(circle(d * 9, 0, 5), W * 0.7, C.steel);
    if (n === 3) for (const d of [-1, 1]) { const kn = k.calm ? 0 : Math.sin(T * 26 + d) * 2.5, bx = d * (11 + burst * 34) + kn, by = -burst * 30 * (d > 0 ? 1 : 0.4); F(p, '-9,-6 0,-9 9,-6 9,5 0,8 -9,5 z', C.pink, W * 0.7, bx, by, d * 0.2); if (k.ink) { p.fill(circle(bx - 3, by - 1, 1.6), p.ink); p.fill(circle(bx + 3, by - 1, 1.6), p.ink); seg(p, [bx - 3, by + 2.5, bx, by + 4.5, bx + 3, by + 2.5], W * 0.5); } }
    c.restore(); k.end(); return;
  }
  const reach = clamp(s.reach ?? 0), sh = k.calm ? 0 : Math.sin(t * 40) * 0.8;
  // the pipe, its elbow, its icicles
  p.shape(spline([[-24, 0, 1], [-8, -14], [30, -24], [80, -20], [120, -30], [150, -12], [158, 0, 1]], true), '#fff', w); // a drift against the wall
  p.tube({ closed: false, p: [96, 0, 97, -120, 96, -232, 108, -256, 140, -262] }, 15, C.grey, w); p.tube({ closed: false, p: [-30, -266, 50, -265, 132, -266] }, 10, C.grey, w * 0.9);
  for (let i = 0; i < 7; i++) F(p, `-6,0! 6,0! 0,${22 + ((i * 37) % 34)}! z`, ICE, w * 0.7, -22 + i * 21, -258); // the gutter has teeth for (const y of [-60, -150]) F(p, '-10,-4! 10,-4! 10,4! -10,4! z', C.steel, w * 0.6, 96, y);
  p.shape(spline([[88, -244, 1], [96, -262], [116, -272], [142, -272, 1], [140, -262], [112, -258, 1], [100, -246, 1]], true), '#fff', w * 0.8);
  for (const [x, y, l] of [[90, -150, 30], [102, -150, 18], [88, -60, 24], [101, -60, 36], [124, -254, 26], [136, -256, 16]]) F(p, `-4,0! 4,0! 0,${l}! z`, ICE, w * 0.6, x, y + 4);
  // the wind in the pipe: blue curls out of its mouth, towards him
  for (let i = 0; i < 4; i++) { const f = (T * 0.5 + i / 4) % 1, len = 60 + (80 + reach * 110) * f, y = -22 - i * 24 - f * 22, x0 = 90, q: number[][] = [[x0, y + 6], [x0 - len * 0.5, y - 2], [x0 - len + 12, y]]; for (let j = 0; j <= 6; j++) { const a = -Math.PI / 2 - (j / 6) * Math.PI * 1.7, r = 10 + i * 2; q.push([x0 - len + Math.cos(a) * r, y - r - Math.sin(a) * r]); } p.line(spline(q, false), w * 1.5, BLUE, 0.3); }
  // a frozen puddle, with a face
  p.shape(spline([[10, 6], [30, 1], [62, 2], [76, 8], [60, 14], [24, 14]], true), ICE, w * 0.8); eye(p, 34 + sh, 7, 3, w * 0.5, -0.6, -0.4); eye(p, 46 + sh, 7, 3, w * 0.5, -0.6, -0.4); if (k.ink) { seg(p, [36 + sh, 12, 39 + sh, 11, 42 + sh, 12.5, 45 + sh, 11], w * 0.5); seg(p, [14, 4, 22, 7], w * 0.6, '#fff'); }
  // a snowman, bin high
  { const x = 40; p.shape(circle(x, -22, 22, 21), '#fff', w); p.shape(circle(x + sh, -54, 15), '#fff', w); F(p, '-16,0! 16,0! 18,7! 6,6! 8,22! -2,22! -3,7! -16,6! z', BLUE, w * 0.7, x + sh, -44); F(p, '0,-3! -16,1! 0,3! z', C.orange, w * 0.5, x - 4 + sh, -54);
    if (k.ink) { p.fill(circle(x - 7 + sh, -59, 1.8), p.ink); p.fill(circle(x + 3 + sh, -59, 1.8), p.ink); for (const y of [-28, -18]) p.fill(circle(x - 4, y, 1.8), p.ink); seg(p, [x + 18, -30, x + 34, -44], w * 0.8, C.brown); seg(p, [x - 18, -30, x - 34, -40], w * 0.8, C.brown); } F(p, '-9,0! 9,0! 7,-12! -7,-12! z', C.dark, w * 0.7, x + sh, -67); }
  if (k.ink) for (let i = 0; i < 5; i++) { const f = (T * 0.3 + i * 0.21) % 1, x = 10 + i * 30 + Math.sin(f * 9 + i) * 8, y = -250 + f * 240; seg(p, [x - 3, y, x + 3, y], w * 0.6, '#fff'); seg(p, [x, y - 3, x, y + 3], w * 0.6, '#fff'); } // a little snow
  if (reach > 0.5) ticks(k, -30 - reach * 60, -40, 4, 8, 3, 2.5, 3.8, BLUE, 0.9);
  k.end();
}
