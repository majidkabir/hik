// 36 bags. A neighbour hands him her two shopping bags, and his hiccups are half as high until her door, 30 m on.
// Size: she is 0.7 m wide and 1.6 m tall and stands beside the way. A bag is 0.3 m wide and 0.45 m tall with what sticks out of it.
// Three pictures. 'offer': she holds both out at arm's length, beaming (the tell: nobody says no to her). 'door': at her own door 30 m on, arms open to take them back, then (thanks 0..1) she has them and blows a kiss.
// 'carried': only the two bags, hanging from his hands; origin between his feet, give the two hands in metres. They swing against his walk and stretch when he hiccups (heavy 0..1).
import { type Base, type Ctx, C, circle, clamp, F, limb, type Pen, seg, shut, smooth, spline, start, ticks } from './kit';

export interface BagsState extends Base {
  mode?: 'offer' | 'door' | 'carried';
  thanks?: number; // 'door': 0..1 she has them back
  hands?: [{ x: number; y: number }, { x: number; y: number }]; // 'carried': his two hands, metres from the origin; (-0.2, 0.52) and (0.2, 0.5) if not said
  heavy?: number;  // 'carried': 0..1 they pull him down
}
/** One bag hanging from (x, y), swung by `a` radians, pulled long by `pull`. kind 0 has a leek, 1 a loaf. */
export function bag(p: Pen, x: number, y: number, a: number, pull: number, kind: number, w: number): void {
  const c = p.ctx; c.save(); c.translate(x, y); c.rotate(a); c.scale(1 - pull * 0.08, 1 + pull * 0.16);
  if (kind) p.tube({ closed: false, p: [4, 16, 9, 2, 15, -9] }, 6, '#e8b05a', w * 0.6); else { p.tube({ closed: false, p: [-5, 16, -8, 4, -9, -6] }, 4, '#fff', w * 0.6); F(p, '-9,-6! -17,-18 -11,-14 -9,-22 -6,-13 -1,-17 -6,-5! z', C.leaf, w * 0.6); }
  F(p, '-14,10! 14,10! 12,42! -12,42! z', C.straw, w * 0.9); if (p.halo <= 0) { p.line({ closed: false, p: [-8, 10, -4, 2, 0, 0, 4, 2, 8, 10] }, w * 0.8); p.line({ closed: false, p: [-10, 22, 0, 23, 10, 22] }, w * 0.5); }
  c.restore();
}
export function draw(ctx: Ctx, s: BagsState): void {
  const k = start(ctx, s, 211), { p, w, t } = k, mode = s.mode ?? 'offer', sw = k.calm ? 0.1 : Math.sin(t * 7) * 0.22;
  if (mode === 'carried') { const h = s.hands ?? [{ x: -0.2, y: 0.52 }, { x: 0.2, y: 0.5 }], pull = clamp(s.heavy ?? 0); h.forEach((q, i) => bag(p, q.x * 100, -q.y * 100, (i ? -1 : 1) * sw, pull, i, w)); k.end(); return; }
  const th = smooth(s.thanks ?? 0), has = mode === 'offer' || th > 0.5, X = 36, bob = k.calm ? 0 : Math.sin(t * 5) * 1.5;
  for (const d of [-1, 1]) { limb(p, X + d * 8, -60, X + d * 10, -6, 0, 8, C.pale, w); F(p, '-9,-6! 6,-6 10,0! -9,0! z', C.dark, w * 0.7, X + d * 10 - 3, 0); }
  p.shape(spline([[X - 16, -124, 1], [X + 16, -124, 1], [X + 24, -90], [X + 26, -50, 1], [X - 26, -50, 1], [X - 24, -90]], true), C.teal, w); if (k.ink) for (const y of [-110, -92, -74]) p.fill(circle(X, y, 2.2), C.sun);
  const hy = -140 + bob; p.shape(circle(X, hy - 2, 17, 16), C.pink, w * 0.9); p.shape(circle(X - 2, hy + 1, 12.5, 12), C.pale, w * 0.9); F(p, '-4,0! -11,9! 3,6! z', C.pink, w * 0.6, X + 4, hy + 14); // a headscarf, tied under the chin
  shut(p, X - 8, hy - 1, 3, w, true); shut(p, X + 1, hy - 1, 3, w, true); if (k.ink) { seg(p, [X - 9, hy + 5, X - 3, hy + 8, X + 3, hy + 5], w * 0.8); for (const d of [-13, 5]) p.fill(circle(X + d, hy + 4, 2.6, 2), '#ff8a9c'); }
  // arms: out with the bags, or open for them
  const out = mode === 'offer' ? 1 : 0, hx = X - 34 - out * 6, hy2 = -92 + (has ? 6 : -10);
  for (const i of [0, 1]) { const ax = mode === 'offer' ? hx - i * 26 : th > 0.5 ? X + (i ? 30 : -30) : X + (i ? 40 : -40), ay = mode === 'offer' ? hy2 + i * 3 : th > 0.5 ? -72 : -112 + bob * 2; limb(p, X + (i && mode !== 'offer' ? 14 : -14), -116, ax, ay, mode === 'offer' ? 8 : i ? -6 : 6, 7, C.teal, w); p.shape(circle(ax, ay, 4.6), C.pale, w * 0.7); if (has) bag(p, ax, ay, sw * (i ? -0.6 : 0.6), 0, i, w); }
  if (mode === 'offer') ticks(k, hx - 14, hy2 - 22, 8, 9, 3, -2.2, -0.9); else if (th > 0.5 && k.ink) { const f = k.calm ? 0.5 : (t * 0.9) % 1; F(p, '0,4 -7,-3 -3,-7 0,-4 3,-7 7,-3 z', C.red, w * 0.5, X - 30 - f * 50, -150 - f * 20, 0, 0.9 + f * 0.4); } // a kiss, sent after him
  k.end();
}
