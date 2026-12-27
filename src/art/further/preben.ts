// 98 preben. Preben is awake. He walks beside him for 100 m, carrying both trees, and the hammock is still tied between them. Duck when Preben turns round.
// He is the Preben of ../swap.ts (the one who walks in his sleep on the garden wall), a little bigger, eyes open, on the houses' side of the way. He carries a tree in each fist as one carries two full buckets: upright, the roots a hand above the ground, soil still dropping off them. The trees lean apart; the hammock hangs between them across his chest, from 1.05 to 1.6 m, as high as it always hung.
// Size: 2.6 m wide across the two crowns, 3.5 m tall; Preben 1.9 m with the cap; the trunks 0.45 m either side of him. The origin is the pavement under him: he is in the middle of his own picture.
// Idle: he walks (walk, radians; by t if not said), the trees dip in turn, the hammock swings, earth falls from the roots, and a bird that was asleep in the left tree is still asleep in it.
// Tell: hm 0..1: he has heard something behind him: he stops, his eyes go back, a question mark. Then turn 0..1: he turns right round, trees and all, and the hammock comes across the way at head height (at 0.5 it is over the pavement: duck). After it he walks on, facing the other way, and is not angry.
// Cheap: about 45 shapes. The two crowns are the dear part (a scribble each): they can be one small picture, used twice.
import { type Base, type Ctx, C, circle, clamp, F, seg, smooth, spline, start, ticks, zzz } from './kit';
import { preben } from '../swap';

export interface PrebenState extends Base {
  walk?: number; // radians of his walk
  hm?: number;   // 0..1 he has heard something
  turn?: number; // 0..1 he turns right round
}
/** How far the hammock is over the pavement, 0..1: it is in the way above 0.5. */
export const sweepOf = (s: PrebenState): number => Math.sin(clamp(s.turn ?? 0) * Math.PI);
export function draw(ctx: Ctx, s: PrebenState): void {
  const k = start(ctx, s, 607), { p, w, t, c } = k, hm = smooth(s.hm ?? 0), turn = clamp(s.turn ?? 0), cs = Math.cos(turn * Math.PI), sweep = Math.sin(turn * Math.PI), a = hm || (turn > 0 && turn < 1) ? 0.4 : s.walk ?? (k.calm ? 0.9 : t * 5), T = k.calm ? 0.4 : t, bob = Math.sin(a);
  const tree = (d: number): void => { const dip = bob * d * 4, x = d * 45 * cs; c.save(); c.translate(x, -62 + dip); c.rotate(d * 0.17 * cs);
    F(p, '-10,26! -7,-110 -9,-200 9,-200 8,-110 12,26! z', C.wood, w); if (k.ink) { seg(p, [-3, -40, -1, -70], w * 0.7); seg(p, [3, -120, 2, -150], w * 0.7); }
    p.shape(spline([[-58, -188], [-66, -238], [-22, -284], [30, -278], [64, -234], [50, -184], [0, -170]], true), C.leaf, w * 1.05); if (k.ink) p.scrib({ closed: true, p: [d * 10, -268, 48, -238, 40, -194, -6, -188] }, '#006b3c', w, 11, -1, 6);
    p.shape(spline([[-18, 24], [-22, 40], [-6, 52], [14, 48], [22, 34], [14, 22]], true), C.brown, w * 0.9); if (k.ink) { for (const [rx, ry] of [[-14, 62], [0, 68], [14, 60]]) seg(p, [rx * 0.4, 46, rx * 0.8, 54, rx, ry], w * 0.7, '#5f3a22'); for (let i = 0; i < 2; i++) { const f = (T * 1.3 + i * 0.5 + (d > 0 ? 0.3 : 0)) % 1; p.fill(circle(-6 + i * 12, 56 + f * 20, 2.2), C.brown); } }
    if (d < 0) { p.shape(circle(-30, -226, 9, 7), C.straw, w * 0.6); p.shape(circle(-30, -231, 5.5), C.sun, w * 0.5); if (k.ink) seg(p, [-33, -231, -30, -229.5, -27, -231], w * 0.5); }
    c.restore(); };
  // the trees keep their size as he turns; only their places change, and at the half turn one is in front of the other
  if (turn < 0.5) { tree(-1); tree(1); } else { tree(1); tree(-1); }
  const pf = (Math.abs(cs) < 0.34 ? 0.34 : Math.abs(cs)) * (cs < 0 ? -1 : 1);
  c.save(); c.scale(1.25 * pf, 1.25); preben(p, w / 1.25, { walk: a, arms: 0, awake: true, look: hm > 0.3 ? -1 : 0.6, face: 1 }); c.restore();
  for (const d of [-1, 1]) p.shape(circle(d * 37 * cs, -56 + bob * d * 4, 7.5), '#c98a5a', w * 0.75); // his fists stay round the trunks
  // the hammock, tied where it always was. At the half turn it comes round on our side of him: lower, wider, nearer
  { const sw = k.calm ? 0 : Math.sin(T * 2.2) * 4, hw = (62 * Math.abs(cs) + 52 * sweep) / 62, sag = 44 + sweep * 34, th = 15 + sweep * 16, y0 = -160, X = (x: number): number => x * hw + sw * (1 - sweep);
    p.shape(spline([[X(-62), y0 + bob * -4, 1], [X(-30), y0 + sag * 0.72], [X(0), y0 + sag], [X(30), y0 + sag * 0.72], [X(62), y0 + bob * 4, 1], [X(34), y0 + sag * 0.72 + th], [X(0), y0 + sag + th + 3], [X(-34), y0 + sag * 0.72 + th]], true), C.red, w * (1 + sweep * 0.2));
    if (k.ink) for (let i = 0; i < 5; i++) { const x = X(-34 + i * 17), yy = y0 + sag * (1 - Math.abs(i - 2) * 0.16); seg(p, [x, yy + 3, x + 1, yy + th - 1], w * 1.1, '#fff'); } }
  zzz(k, -84 * cs, -300, 0.6, -1);
  if (hm > 0.4 && turn <= 0) { const x = 34, y = -196; seg(p, [x - 6, y - 12, x - 2, y - 19, x + 5, y - 17, x + 6, y - 10, x, y - 5, x, y], w * 0.9); p.shape(circle(x, y + 7, 2.2), p.ink, w * 0.3); }
  if (sweep > 0.4) { ticks(k, -30, -105, 62, 12, 3, 2.6, 3.7, undefined, 1.1); ticks(k, 30, -105, 62, 12, 3, -0.55, 0.55, undefined, 1.1); }
  k.end();
}
