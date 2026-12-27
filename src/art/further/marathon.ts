// 81 marathon. The marathon comes through: thirty runners from the front, in a stream with gaps. Find the gaps, hop the rest.
// This draws ONE runner (n: which of the thirty); the game sends the stream. They run to the left. Sizes: 0.5 m wide; 1.25 m to the top of the head, as the jogger is; every fifth is small (1.05 m); number 13 runs dressed as a bin (1.3 m with the lid, which is his hat) and number 30, the last, walks, with a balloon tied to him.
// Idle: the run, each in his own way (elbows out, head back, or looking at his watch), a headband or a cap, and a bib with his number on it. Tell: they are seen from far off, all the same height, and the first of each bunch has the bigger number card.
// tired 0..1: later in the stream they are redder, lower and slower. awe 0..1: he went over: the runner looks up after him and misses a step.
import { type Base, type Ctx, C, circle, clamp, F, poly, seg, smooth, start } from './kit';
import { person } from './folk';
import { drawText, measureText } from '../lettering';

export interface MarathonState extends Base {
  n?: number;     // 1..30, which runner
  tired?: number; // 0..1
  awe?: number;   // 0..1 he looks up after him
}
const SHIRT = [C.sky, C.sun, C.green, C.violet, C.orange, '#fff'], SKIN = [C.pale, C.brown, C.tan];
export function draw(ctx: Ctx, s: MarathonState): void {
  const k = start(ctx, s, 491), { p, w, t, c } = k, n = Math.round(s.n ?? 1), tired = clamp(s.tired ?? 0), awe = smooth(s.awe ?? 0), small = n % 5 === 0, bin = n === 13, last = n === 30, h = small ? 105 : 125 - tired * 6, z = h / 170, a = k.calm ? 0.9 + n : t * (last ? 6 : 12 - tired * 3) + n * 1.7, sw = Math.sin(a), style = n % 3, X = 26;
  const g = person(k, X, { h, body: SHIRT[n % 6], legs: SKIN[n % 3], skin: SKIN[n % 3], shoe: n % 2 ? '#fff' : C.orange, face: -1, walk: a, run: !last, fat: 1.15, lean: last ? 0.02 : 0.26 + tired * 0.12 - awe * 0.25, top: bin ? 'bald' : n % 4 === 0 ? 'cap' : n % 4 === 1 ? 'band' : n % 4 === 2 ? 'bun' : 'hair', topCol: [C.pink, C.blue, C.red][n % 3], eyes: awe > 0.3 ? 'wide' : tired > 0.6 || style === 1 ? 'shut' : 'open', look: awe > 0.3 ? [-0.6, -0.9] : [0.8, tired * 0.6], mouth: awe > 0.3 || tired > 0.4 ? 'o' : 'flat', nod: tired * 3,
    armF: style === 2 && !last ? [22, 118] : [14 + sw * 20, 104 + sw * 12 + (style === 0 ? 8 : 0)], armB: [-8 - sw * 20, 100 - sw * 12] });
  c.save(); c.translate(X, 0); c.scale(-z, z); const W = w / Math.max(z, 0.62), up = Math.abs(Math.cos(a)) * 4;
  if (bin) { F(p, '-19,-128! 19,-128! 16,-62! -16,-62! z', '#12a5a0', W, 0, -up); F(p, '-22,-10! -20,-17 0,-22 20,-17 22,-10! z', '#0b7f86', W * 0.9, 1, -160 - up); if (k.ink) { seg(p, [-8, -122 - up, -7, -68 - up], W * 0.7, '#0b6f76'); seg(p, [8, -122 - up, 7, -68 - up], W * 0.7, '#0b6f76'); } }
  p.shape(poly([-9, -118 - up, 10, -118 - up, 10, -98 - up, -9, -98 - up]), '#fff', W * 0.6); // the bib
  c.restore();
  if (k.ink) { const tx = String(n), size = 15 * z + 4, m = measureText(tx, size, { weight: 0.17 }); drawText(c, tx, X - 0.5 * z - m.width / 2, (-99.5 - up) * z, size, { weight: 0.17, color: p.mono || p.ink, seed: n, drunk: 0 }); }
  if (tired > 0.3 || last) for (const d of [-1, 1]) p.shape(circle(g.hx + d * 15 * z, g.hy - 4 + (k.calm ? 4 : (t * 40 + d * 9) % 16), 2, 3), C.sky, w * 0.4); // sweat
  if (last) { const bx = X + 26 + (k.calm ? 0 : Math.sin(t * 2) * 5); seg(p, [X + 6, -70, X + 18, -110, bx, -150], w * 0.5); p.shape(circle(bx, -166, 13, 16), C.pink, w * 0.8); }
  if (style === 2 && !last && !bin) p.shape(circle(g.fx, g.fy + 4, 3.4), C.sun, w * 0.5); // his watch
  if (awe > 0.3 && awe < 0.95 && k.ink) { seg(p, [g.hx - 4, g.hy - 24, g.hx - 6, g.hy - 34], w * 0.8); seg(p, [g.hx + 6, g.hy - 23, g.hx + 10, g.hy - 32], w * 0.8); }
  k.end();
}
