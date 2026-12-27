// 97 everything. Everything he ever knocked over stands in one long row. The longest sentence in the game.
// The things are the old ones of ../things.ts and the game stands them. This draws only what makes a row of them a collection. Three pictures (what):
// 'banner': over the start of the row, a strip of paper on a string between two poles, 3.4 m wide and from 2.45 to 3.0 m up, clear of his hat and of anything he throws himself over. On it: his whole count in tally marks, five and five (count; from 41 on they run off the end and a "+" stands there), and the number itself in the corner.
// 'tag': a luggage label on a string, for each thing in the row: origin where the string is tied on (the game picks the place: a lid's knob, a cone's tip), n the thing's number. It swings; when he comes down on the thing (hit 0..1) it flies up and over.
// 'rope': 1.5 m of museum rope on two brass posts, 0.55 m high, to stand behind the row on the houses' side, end to end.
// Idle: the banner's ends flap and one of its pegs is coming off; the tags swing out of step.
import { type Base, type Ctx, C, circle, clamp, F, seg, spline, start } from './kit';
import { drawText, measureText } from '../lettering';

export interface EverythingState extends Base {
  what?: 'banner' | 'tag' | 'rope';
  count?: number; // 'banner': how many he has knocked over, ever
  n?: number;     // 'tag': its number
  hit?: number;   // 'tag': 0..1
}
export function draw(ctx: Ctx, s: EverythingState): void {
  const k = start(ctx, s, 601), { p, w, t, c } = k, what = s.what ?? 'banner', T = k.calm ? 0.4 : t;
  if (what === 'rope') { for (const x of [6, 144]) { seg(p, [x, 0, x, -30, x, -50], w * 1.5, C.sun); p.shape(circle(x, -54, 5), C.sun, w * 0.7); F(p, '-8,0! 8,0! 6,-5! -6,-5! z', C.sun, w * 0.7, x, 0); } p.line(spline([[6, -48], [75, -30 + Math.sin(T * 1.4) * 1.5], [144, -48]], false), w * 1.8, C.red); k.end(); return; }
  if (what === 'tag') { const hit = clamp(s.hit ?? 0), a = hit > 0 ? -2.6 * Math.sin(hit * Math.PI) : Math.sin(T * 2.3 + (s.n ?? 1)) * 0.22; c.save(); c.rotate(a); seg(p, [0, 0, 1, 9, 0, 18], w * 0.5); F(p, '-11,24! -5,17! 5,17! 11,24! 11,46! -11,46! z', C.cream, w * 0.7); p.shape(circle(0, 23, 2), '#fff', w * 0.4);
    if (k.ink) { const tx = String(s.n ?? 1), m = measureText(tx, 15, { weight: 0.16 }); drawText(c, tx, -m.width / 2, 42, 15, { weight: 0.16, color: p.mono || p.ink, seed: 2, drunk: 0 }); } c.restore(); k.end(); return; }
  const n = Math.max(0, Math.round(s.count ?? 23)), fl = k.calm ? 0.3 : Math.sin(T * 3);
  for (const x of [8, 332]) seg(p, [x, 0, x + 1, -150, x, -306], w * 1.3, C.wood);
  p.line(spline([[8, -300], [170, -292], [332, -300]], false), w * 0.7);
  p.shape(spline([[20, -296, 1], [170, -290], [320, -296, 1], [322 + fl * 3, -272], [320 + fl * 5, -246, 1], [170, -242], [20, -246 + fl * 2, 1], [18, -272]], true), '#fff', w * 1.05);
  for (const [x, r] of [[40, 0.1], [170, -0.05], [300, 0.5 + fl * 0.2]]) F(p, '-3,-9! 3,-9! 3,7! -3,7! z', C.wood, w * 0.5, x, -294, r); // pegs; the last is coming off
  if (k.ink) { const groups = Math.min(8, Math.ceil(n / 5)), col = p.mono || p.ink; for (let g = 0; g < groups; g++) { const x0 = 34 + g * 29, m = Math.min(5, n - g * 5); for (let i = 0; i < Math.min(4, m); i++) seg(p, [x0 + i * 5, -284 + (i % 2), x0 + i * 5 + 1, -272, x0 + i * 5 - 0.5, -256], w * 0.8, col); if (m === 5) seg(p, [x0 - 4, -260, x0 + 8, -270, x0 + 20, -281], w * 0.8, col); }
    if (n > 40) { seg(p, [270, -270, 282, -270], w, col); seg(p, [276, -276, 276, -264], w, col); }
    const tx = String(n), m = measureText(tx, 22, { weight: 0.17 }); drawText(c, tx, 312 - m.width, -252, 22, { weight: 0.17, color: col, seed: 3, drunk: 0 }); }
  k.end();
}
