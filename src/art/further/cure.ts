// 30 cure. The neighbour who knows a cure for hiccups, a different one every time, and gives it unasked. Do what he says, once, or the next hiccup is double.
// Size: 0.7 m wide, 1.8 m tall; with the finger up, 2.1 m. He stands at his gate and is not in the way.
// Idle: he rocks on his heels with a book under his arm, and his glasses follow him along. Tell: the finger goes up and he clears his throat (talk 0..0.3); then the bubble, with the cure in it as a picture (talk 0.3..1).
// The cures: 'breath' (hold it: cheeks out, a peg on the nose), 'water' (a glass, drunk from the far side), 'fright' (somebody in a sheet), 'sugar' (a spoonful), 'headstand'. Words, if the game wants them under the picture, come in `says`.
// Afterwards: 'did' a nod and a thumb, 'didnt' arms folded, and he writes it in the book.
import { type Base, type Ctx, bubble, C, circle, clamp, eye, F, limb, seg, shut, smooth, spline, start, ticks } from './kit';
import { drawText, measureText } from '../lettering';

export type Advice = 'breath' | 'water' | 'fright' | 'sugar' | 'headstand';
export interface CureState extends Base {
  advice?: Advice;           // what it is today
  talk?: number;             // 0..1 finger, then bubble
  says?: string;             // a few words for under the picture, in the language of the game
  verdict?: 'did' | 'didnt'; // what he thinks of it afterwards
}
/** The cure as a picture, about 50 cm wide, its middle at (x, y). */
export function cure(k: ReturnType<typeof start>, a: Advice, x: number, y: number): void {
  const { p, w, c } = k; c.save(); c.translate(x, y);
  if (a === 'breath') { p.shape(circle(0, 0, 15, 14), C.pink, w * 0.9); p.shape(circle(-15, 5, 7.5), C.pink, w * 0.8); p.shape(circle(15, 5, 7.5), C.pink, w * 0.8); eye(p, -5, -5, 3.6, w * 0.7, 0.6, 0.6); eye(p, 5, -5, 3.6, w * 0.7, -0.6, 0.6); if (k.ink) seg(p, [-4, 8, 0, 7, 4, 8], w * 0.9); F(p, '-3,-3! 3,-3! 4,12! -4,12! z', C.sun, w * 0.6, 0, 0, 0.1); }
  else if (a === 'water') { c.rotate(-0.5); F(p, '-11,-16! 11,-16! 8,15! -8,15! z', '#f0fbff', w * 0.9); if (k.ink) { p.fill({ closed: true, p: [-10, -6, 10, -6, 8, 14, -8, 14] }, C.sky); seg(p, [-10, -6, 0, -4, 10, -6], w * 0.6); } c.rotate(0.5); seg(p, [16, -14, 24, -2, 20, 12], w * 0.8); seg(p, [15, 6, 20, 13, 26, 7], w * 0.8); }
  else if (a === 'fright') { p.shape(spline([[-14, -8], [-10, -18], [0, -21], [10, -18], [14, -8], [16, 16, 1], [9, 11], [3, 17], [-4, 11], [-10, 17], [-16, 14, 1]], true), '#fff', w * 0.9); if (k.ink) { p.fill(circle(-5, -6, 2.6, 4), p.ink); p.fill(circle(5, -6, 2.6, 4), p.ink); p.fill(circle(0, 4, 3, 3.6), p.ink); } }
  else if (a === 'sugar') { c.rotate(-0.35); seg(p, [-22, 4, -4, 2, 6, 1], w * 1.4, C.steel); p.shape(circle(14, 0, 10, 6.5), C.grey, w * 0.8); p.shape(spline([[5, -2, 1], [9, -10], [14, -13], [19, -9], [23, -2, 1]], true), '#fff', w * 0.7); c.rotate(0.35); if (k.ink) for (const [dx, dy] of [[-2, -20], [8, -24], [16, -18]]) p.fill(circle(dx, dy, 1.5), p.ink); }
  else { p.shape(circle(0, 12, 7), C.pink, w * 0.8); limb(p, 0, 6, 0, -8, 0, 8, C.pink, w); seg(p, [-2, -8, -5, -20], w * 1.3, C.pink); seg(p, [2, -8, 6, -19], w * 1.3, C.pink); seg(p, [-3, 3, -12, 12], w * 1.2, C.pink); seg(p, [3, 3, 12, 12], w * 1.2, C.pink); F(p, '-7,0! 0,9! 7,0! z', C.hat, w * 0.5, 0, 18); seg(p, [-18, 22, 0, 21, 18, 22], w * 0.7); }
  c.restore();
}
export function draw(ctx: Ctx, s: CureState): void {
  const k = start(ctx, s, 179), { p, w, t, c } = k, talk = clamp(s.talk ?? 0), up = smooth(talk / 0.25), did = s.verdict === 'did', no = s.verdict === 'didnt', rockA = k.calm || talk ? 0 : Math.sin(t * 1.5) * 0.035, X = 34;
  c.save(); c.translate(X, 0); c.rotate(rockA); c.translate(-X, 0);
  // legs, shoes
  for (const d of [-1, 1]) { limb(p, X + d * 7, -80, X + d * 9, -6, d * 2, 9, '#8a5a3a', w); F(p, '-9,-7! 6,-7 13,-1 13,2! -9,2! z', C.dark, w * 0.8, X + d * 9 - (d < 0 ? 4 : 0), -2 - (no && d > 0 && !k.calm ? Math.max(0, Math.sin(t * 11)) * 4 : 0), no && d > 0 && !k.calm ? -Math.max(0, Math.sin(t * 11)) * 0.2 : 0); }
  // the book, under the far arm
  if (!no) { F(p, '-9,-13! 9,-13! 9,13! -9,13! z', C.violet, w * 0.8, X + 22, -104, 0.12); if (k.ink) { seg(p, [X + 19, -110, X + 26, -109], w * 0.9, '#fff'); seg(p, [X + 22.5, -114, X + 22, -105], w * 0.9, '#fff'); } }
  // cardigan, shirt, bow tie
  p.shape(spline([[X - 17, -136, 1], [X + 17, -136, 1], [X + 21, -106], [X + 19, -74, 1], [X - 19, -74, 1], [X - 21, -106]], true), C.sun, w); p.shape({ closed: true, p: [X - 6, -136, X + 6, -136, X + 1, -108, X - 1, -108] }, '#fff', w * 0.6);
  if (k.ink) { seg(p, [X, -108, X, -76], w * 0.6); for (const y of [-100, -90, -80]) p.fill(circle(X + 4, y, 1.7), p.ink); } F(p, '0,0! -8,-5! -8,5! z', C.red, w * 0.6, X, -131); F(p, '0,0! 8,-5! 8,5! z', C.red, w * 0.6, X, -131);
  // head: bald, two tufts, glasses, a chin that is held high
  const hx = X - 1, hy = -155 - up * 2, nod = did && !k.calm ? Math.sin(t * 9) * 2.5 : 0;
  for (const d of [-1, 1]) p.shape(circle(hx + d * 14, hy - 1, 5, 7), '#e9e6ef', w * 0.7);
  p.shape(circle(hx, hy + nod, 14.5, 16), C.pale, w);
  const ey = hy - 2 + nod, lx = talk || s.verdict ? -0.7 : -k.look * 0.8;
  if (did) { shut(p, hx - 7, ey, 3.4, w, true); shut(p, hx + 5, ey, 3.4, w, true); } else { p.fill(circle(hx - 7 + lx * 2, ey, 2.3), p.ink); p.fill(circle(hx + 5 + lx * 2, ey, 2.3), p.ink); }
  if (k.ink) { p.line(circle(hx - 7, ey, 6), w * 0.7); p.line(circle(hx + 5, ey, 6), w * 0.7); seg(p, [hx - 1, ey - 1, hx - 0.5, ey - 2, hx, ey - 1], w * 0.6); seg(p, [hx - 13, ey - 9 - (no ? 3 : 0), hx - 3, ey - 9], w * 0.7); seg(p, [hx + 1, ey - 9, hx + 11, ey - 10], w * 0.7); }
  if (talk > 0.25 && talk < 0.95) p.shape(circle(hx - 3, hy + 10 + nod, 3.4, 2.4 + (k.calm ? 1.4 : Math.abs(Math.sin(t * 14)) * 2.4)), '#5c0a2c', w * 0.5); else if (k.ink) { if (did) seg(p, [hx - 8, hy + 9 + nod, hx - 2, hy + 12 + nod, hx + 4, hy + 9 + nod], w * 0.8); else seg(p, [hx - 7, hy + 10.5, hx + 2, hy + (no ? 11.5 : 9.5)], w * 0.8); }
  // arms
  if (no) { limb(p, X - 15, -130, X + 10, -108, 12, 7.5, C.sun, w); limb(p, X + 15, -130, X - 10, -104, -12, 7.5, C.sun, w); p.shape(circle(X + 12, -108, 5), C.pale, w * 0.7); p.shape(circle(X - 12, -104, 5), C.pale, w * 0.7); }
  else {
    limb(p, X + 15, -130, X + 20, -98, -9, 7.5, C.sun, w); p.shape(circle(X + 19, -95, 5), C.pale, w * 0.7);
    const ax = X - 22 - up * 4, ay = did ? -122 : -96 - up * 82 + (talk > 0.3 && !k.calm ? Math.sin(t * 12) * 3 : 0); limb(p, X - 15, -130, ax, ay, did ? -8 : 7 - up * 3, 7.5, C.sun, w); p.shape(circle(ax, ay - 2, 5.6), C.pale, w * 0.7);
    if (did) seg(p, [ax, ay - 6, ax + 1, ay - 13, ax + 0.5, ay - 18], w * 1.6, C.pale); else if (up > 0.5) { p.tube({ closed: false, p: [ax, ay - 6, ax, ay - 14, ax + 0.5, ay - 21] }, 3.6, C.pale, w * 0.6); } // a thumb, or the finger
  }
  c.restore();
  if (up > 0.5 && talk < 0.3) ticks(k, X - 26, -204, 8, 9, 3, -2.3, -0.9);
  if (did) ticks(k, X - 24, -144, 10, 7, 3, -2.9, -1.6, undefined, 0.8);
  if (talk > 0.3 && talk < 0.97 && s.advice) {
    const tw = s.says ? measureText(s.says, 21, { weight: 0.15 }).width : 0, bw = Math.max(78, tw + 24), bh = s.says ? 82 : 60, x0 = hx - 30 - bw, y0 = hy - 22 - bh, pop = smooth((talk - 0.3) / 0.1);
    c.save(); c.translate(hx - 18, hy + 6); c.scale(pop, pop); c.translate(-(hx - 18), -(hy + 6));
    bubble(k, x0, y0, bw, bh, hx - 19, hy + 7); if (k.ink) { cure(k, s.advice, x0 + bw / 2, y0 + 30); if (s.says) drawText(c, s.says, x0 + (bw - tw) / 2, y0 + bh - 9, 21, { weight: 0.15, color: p.mono || p.ink, seed: 3 }); }
    c.restore();
  }
  k.end();
}
