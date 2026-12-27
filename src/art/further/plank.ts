// 61 plank. The pavement is dug up, and one plank lies over the trench: 4 m on which any hiccup means falling off. Hold all the way across.
// Size: the trench is 4 m long (`len`) and 0.6 m deep; the plank is 0.08 m thick and lies level with the pavement, reaching 0.3 m onto it at both ends. Two heaps of earth and a spade stand behind it, out of the way.
// Idle: the plank trembles a hair, a worm in the wall of the trench looks up, earth trickles. Tell: the plank is the only light thing over a dark hole, and it is narrow.
// at, sag: where he is (metres from the origin) and how far it bends under him (0..1). wobble 0..1: he let a small one out; it swings, and the worm hides.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, spline, start } from './kit';

export interface PlankState extends Base {
  len?: number;    // metres of trench, 4
  hikX?: number;   // metres from the origin to him, if he is on it
  sag?: number;    // 0..1
  wobble?: number; // 0..1
}
export function draw(ctx: Ctx, s: PlankState): void {
  const k = start(ctx, s, 353), { p, w, t } = k, L = (s.len ?? 4) * 100, sag = clamp(s.sag ?? (s.hikX !== undefined ? 1 : 0)), hx = (s.hikX ?? 2) * 100, wob = clamp(s.wobble ?? 0), tr = k.calm ? 0 : Math.sin(t * 31) * 0.5 + wob * Math.sin(t * 13) * 5;
  for (const x of [-70, L + 20]) { p.shape(spline([[x, 0, 1], [x + 14, -24], [x + 34, -30], [x + 52, -14], [x + 60, 0, 1]], true), '#8a5a3a', w); } seg(p, [L + 58, -2, L + 66, -40, L + 70, -70], w * 1.3, C.wood); F(p, '-7,0! 7,0! 6,16! 0,20! -6,16! z', C.grey, w * 0.7, L + 59, -14, 0.15); // earth, and the spade in it
  p.shape(poly([0, 1, L, 1, L - 8, 60, 8, 60]), '#3a2a22', w); if (k.ink) { for (const [x, y] of [[40, 20], [L * 0.4, 38], [L * 0.75, 24]]) seg(p, [x, y, x + 14, y + 2], w * 0.6, '#6b4a34'); const f = k.calm ? 0.3 : (t * 0.7) % 1; p.fill(circle(L - 16, 10 + f * 40, 1.8), '#8a5a3a'); }
  if (wob < 0.3) { const wx = L * 0.62; p.tube({ closed: false, p: [wx, 34, wx + 5, 24, wx - 2, 14 + (k.calm ? 0 : Math.sin(t * 2) * 2)] }, 5, C.pink, w * 0.6); eye(p, wx - 4, 12, 2.4, w * 0.5, -0.3, -0.8); } // a worm
  const q: number[] = [], top = (x: number): number => tr * Math.sin(((x + 30) / (L + 60)) * Math.PI) + sag * 12 * Math.exp(-(((x - hx) / 110) ** 2)) * Math.sin(((x + 30) / (L + 60)) * Math.PI);
  for (let i = 0; i <= 12; i++) { const x = -30 + ((L + 60) * i) / 12; q.push(x, -4 + top(x)); } for (let i = 12; i >= 0; i--) { const x = -30 + ((L + 60) * i) / 12; q.push(x, 4 + top(x)); }
  p.shape({ closed: true, p: q }, C.straw, w * 1.05); if (k.ink) { seg(p, [-10, top(-10), L / 2, top(L / 2) + 0.6, L + 10, top(L + 10)], w * 0.45); p.fill(circle(-18, top(-18), 1.6), p.ink); p.fill(circle(L + 18, top(L + 18), 1.6), p.ink); }
  if (wob > 0.3) for (const x of [L * 0.25, L * 0.75]) { seg(p, [x, -14, x - 3, -22], w * 0.8); seg(p, [x + 8, -14, x + 11, -22], w * 0.8); }
  k.end();
}
