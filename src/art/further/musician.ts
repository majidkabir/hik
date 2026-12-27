// 85 musician. A street musician, a one-man band. He falls in behind him and plays along with the band, for as long as he does not fall.
// Size: 0.9 m wide with the drum on his back, 1.85 m to the cymbal on his hat. He goes to the right; the caller moves him.
// wait: he sits on his case with his hat out on the pavement, playing a little to himself. Tell that he will come along: ready 0..1 as he goes by: his head comes up, the concertina takes a long breath, one foot is already under him.
// Walking: every step is a beat (give him the band's time in `beat`, in beats; by t if not said): the stick on his elbow hits the drum on his back, the cymbals at his knees clash, the concertina goes in and out, and one note leaves him for each beat.
// glad 0..1: a hiccup on the beat: a heel goes up and the notes are two. stop 0..1: he fell: the concertina lets all its air out and hangs, the cymbal slides down over his eyes, and he stands there until asked again.
import { type Base, type Ctx, C, circle, F, seg, smooth, start, ticks } from './kit';
import { person } from './folk';

export interface MusicianState extends Base {
  wait?: boolean; // sitting on his case
  ready?: number; // 0..1 he is about to get up
  beat?: number;  // the band's time, in beats
  glad?: number;  // 0..1
  stop?: number;  // 0..1
}
export function draw(ctx: Ctx, s: MusicianState): void {
  const k = start(ctx, s, 521), { p, w, t, c } = k, ready = smooth(s.ready ?? 0), glad = smooth(s.glad ?? 0), stop = smooth(s.stop ?? 0), sit = !!s.wait, b = s.beat ?? (k.calm ? 0.3 : t * 1.43), ph = b % 1, hit = ph < 0.18 && !stop ? 1 : 0, a = b * Math.PI, X = 50, sq = stop ? 0.25 : sit ? 0.6 + ready * 0.4 + Math.sin(b * 3) * 0.12 * (1 - ready) : 0.55 + Math.cos(b * Math.PI * 2) * 0.35;
  if (sit) { F(p, '-34,0! 34,0! 34,-40! -34,-40! z', C.brown, w, X - 8, 0); if (k.ink) { seg(p, [X - 42, -22, X - 8, -21, X + 26, -22], w * 0.7); p.fill(circle(X - 8, -22, 3), C.sun); } F(p, '-15,0! 15,0! 11,-9! -11,-9! z', C.dark, w * 0.8, X + 74, 0); p.fill(circle(X + 72, -8, 2.4), C.sun); }
  c.save(); c.translate(0, sit ? 38 : 0);
  // the drum on his back
  { const x = X - 30, y = -112 - (sit ? 0 : Math.abs(Math.cos(a)) * 2.5); p.shape(circle(x, y, 22, 25), '#fff', w); p.line(circle(x, y, 16, 19), w * 0.6, C.red); F(p, '-3,-26! 6,-26! 6,26! -3,26! z', C.sky, w * 0.8, x + 20, y); seg(p, [x + 2, y - 30, x - 14 + hit * 12, y - 44 + hit * 26], w * 1.2, C.wood); p.shape(circle(x - 15 + hit * 12, y - 46 + hit * 27, 5), C.sun, w * 0.6); if (hit && !sit) ticks(k, x - 20, y - 6, 8, 8, 3, 2.4, 3.9, undefined, 0.9); }
  const g = person(k, X, { body: C.green, legs: C.plum, skin: C.tan, top: 'tall', topCol: C.dark, bust: sit, walk: sit ? undefined : a, face: 1, eyes: stop > 0.5 ? 'open' : sit && !ready ? 'shut' : 'glad', look: [0.2, 0.6], mouth: stop > 0.5 ? 'flat' : 'smile', armF: [22 + sq * 10, 104], armB: [6 - sq * 4, 110], nod: sit ? 4 * (1 - ready) : 0, lean: sit ? 0.1 * (1 - ready) : 0.04 });
  if (sit) for (const d of [0, 1]) { const fx = X + 28 + d * 10 - ready * d * 22; seg(p, [X - 4 + d * 6, -74, X + 24 + d * 8, -73, fx, -43], w * 2.2, C.plum); F(p, '-8,-6! 4,-7 11,-1 12,3! -8,3! z', C.dark, w * 0.7, fx + 2, -41); }
  // the concertina: in and out
  { const x0 = g.bx + 2, x1 = g.fx - 2, y0 = -104, y1 = -104 + stop * 30, n = 7, top: number[] = [], bot: number[] = [];
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n, pinch = i % 2 ? 5 : 0; top.push(x, y - 14 + pinch); bot.unshift(x, y + 14 - pinch); }
    p.shape({ closed: true, p: [...top, ...bot] }, '#fff', w * 0.8); if (k.ink) for (let i = 1; i < n; i++) seg(p, [top[i * 2], top[i * 2 + 1], bot[(n - i) * 2], bot[(n - i) * 2 + 1]], w * 0.5);
    for (const [x, yy] of [[x0, y0], [x1, y1]]) F(p, '-5,-16! 5,-16! 5,16! -5,16! z', C.red, w * 0.8, x, yy); }
  // the cymbal on his hat, and the two at his knees
  { const hy = g.hy - 36, sl = stop * 30; seg(p, [g.hx, hy, g.hx, hy - 8 + sl], w * 0.8); p.shape(circle(g.hx + stop * 6, hy - 9 + sl, 17, 3.6), C.sun, w * 0.8); if (hit && !sit) ticks(k, g.hx, hy - 14, 18, 7, 3, -2.4, -0.75, undefined, 0.8); }
  if (!sit) for (const d of [-1, 1]) p.shape(circle(X + 4 + d * (hit ? 2.5 : 8), -44, 3.4, 11), C.sun, w * 0.7);
  c.restore();
  if (!stop && (!sit || ready > 0.5)) for (let i = 0; i < (glad > 0.3 ? 2 : 1); i++) { const f = (ph + i * 0.4) % 1, nx = X + 44 + f * 30 + i * 10, ny = -150 - f * 44 - i * 12; if (f > 0.75) continue; p.shape(circle(nx, ny, 5.4, 4.4), p.ink, w * 0.3); seg(p, [nx + 5, ny, nx + 5.4, ny - 10, nx + 5, ny - 19], w * 0.8); if (i) seg(p, [nx + 5, ny - 19, nx + 12, ny - 15], w * 0.9); }
  if (glad > 0.3 && !sit) ticks(k, X + 16, -8, 6, 8, 3, -0.6, 0.5, undefined, 0.8);
  if (stop > 0.3 && stop < 0.9 && k.ink) for (let i = 0; i < 3; i++) seg(p, [X + 40 + i * 8, -96 + i * 6, X + 52 + i * 9, -98 + i * 7], w * 0.7);
  k.end();
}
