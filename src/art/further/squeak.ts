// 25 squeak. A parcel with his name on it, and in it one new shoe: yellow, shining, and it squeaks. For 20 s everything hears him coming.
// Size: the parcel is 0.46 m wide and 0.32 m high (he walks into it and it opens: it is a present, not a thing in the way). The shoe is 0.3 m long.
// Idle: the parcel squeaks to itself and hops, the string hums. open 0..1: the flaps go, tissue paper, the shoe stands up in it with a star on its toe.
// taken: the shoe has gone with him; the box stays behind, open (added when the rule was built: until then the shoe stood in it for ever).
// shoe(): the shoe alone, for his foot (same shape as his blue one, so it fits where the sock was). squeak 0..1 is one step: it gives, two small curved lines come out at the heel.
import { type Base, type Ctx, C, clamp, F, moved, type Pen, poly, S, seg, smooth, start } from './kit';

export interface SqueakState extends Base {
  open?: number;   // 0..1 the parcel opens and the shoe comes up
  worn?: boolean;  // draw only the shoe, heel at the origin, toe to the right: it is on his foot now
  squeak?: number; // 0..1 through one squeak (worn: one for every step)
  taken?: boolean; // the shoe is on his foot now: the parcel stays behind open, with the tissue paper in it
}
const SOLE = '-8,3! 21,3! 21,7! -8,7! z', UPPER = '-7,-7! 4,-8! 9,-2 19,0 21,4! -8,4! z';
/** The new shoe. (x, y): the middle of its sole, in the canvas as it stands; lw: the ink line. */
export function shoe(p: Pen, x: number, y: number, rot: number, lw: number, squeak = 0, k = 1): void {
  const sq = Math.sin(clamp(squeak) * Math.PI), sy = k * (1 - sq * 0.28), sx = k * (1 + sq * 0.14);
  p.shape(moved(S(UPPER), x, y - 7 * (k - sy), rot, sx, sy), C.sun, lw); p.shape(moved(S(SOLE), x, y, rot, sx, k), '#fff', lw * 0.8);
  if (p.halo > 0) return;
  p.line(moved(S('0,-5 4,-3'), x, y - 7 * (k - sy), rot, sx, sy), lw * 0.8, '#fff'); p.line(moved(S('-4,-4 -1,-1'), x, y, rot, sx, sy), lw * 0.6);
  if (sq > 0.15) for (const [a, b] of [[10, 5], [16, 9]]) p.line(moved({ closed: false, p: [-a, -b, -a - 4, 0, -a, b] }, x - 6 * k, y + 2 * k, rot, k), lw * 0.8); // squeak
}
export function draw(ctx: Ctx, s: SqueakState): void {
  const k = start(ctx, s, 151), { p, w, t, c } = k, op = smooth(s.open ?? 0), sq = clamp(s.squeak ?? 0);
  if (s.worn) { shoe(p, 0, -7, 0, w, sq); k.end(); return; }
  const self = op > 0 || k.calm ? 0 : Math.max(0, Math.sin(t * 2.6)) ** 6, hop = self * 7;
  c.save(); c.translate(23, -hop); c.scale(1 + self * 0.06, 1 - self * 0.08); c.translate(-23, 0);
  if (op > 0.05) { // inside, behind the front of the box
    p.shape(poly([2, -30, 44, -31, 40, -30 - op * 14, 6, -29 - op * 14]), '#6b4a34', w * 0.6);
    c.save(); c.translate(0, 26 * (1 - op)); F(p, '8,-30 14,-44 22,-38 30,-47 38,-34 40,-26! 6,-26! z', '#fff', w * 0.7); if (!s.taken) shoe(p, 17, -46 - op * 10, -0.5 + op * 0.2, w, sq, 1.7); c.restore();
  }
  F(p, '0,0! 1,-31! 45,-32! 46,0! z', C.straw, w * 1.05);
  if (op > 0.05) { F(p, '1,-31! -2,-33! -16,-22! -12,-18! z', C.straw, w * 0.9, 0, 0, -op * 0.5); c.save(); c.translate(45, -32); c.rotate(op * 0.6); F(p, '0,0! 3,-2! 17,10! 13,14! z', C.straw, w * 0.9); c.restore(); }
  else if (k.ink) { seg(p, [0, -17, 23, -16, 46, -17], w * 0.9, C.red); seg(p, [22, -31, 23, -16, 22, 0], w * 0.9, C.red); F(p, '0,0 -7,-7 -9,0 z', C.red, w * 0.5, 23, -33); F(p, '0,0 7,-7 9,0 z', C.red, w * 0.5, 23, -33); }
  if (k.ink) { p.shape(poly([27, -27, 41, -27, 41, -20, 27, -20]), '#fff', w * 0.5); seg(p, [29, -24.5, 39, -24.5], w * 0.4); p.shape(poly([5, -12, 16, -12, 16, -4, 5, -4]), C.pink, w * 0.5); }
  c.restore();
  if (self > 0.3 || (op > 0.9 && sq > 0.1)) for (const [a, b, d] of [[-9, 7, -1], [-15, 11, -1], [55, 7, 1], [61, 11, 1]]) seg(p, [a, -16 - b - hop, a + d * 4, -16 - hop, a, -16 + b - hop], w * 0.8);
  if (op > 0.8 && !s.taken) { const tw = k.calm ? 1 : 0.7 + Math.sin(t * 9) * 0.3, x = 50, y = -76; seg(p, [x - 8 * tw, y, x + 8 * tw, y], w * 0.8); seg(p, [x, y - 8 * tw, x, y + 8 * tw], w * 0.8); } // it shines
  k.end();
}
