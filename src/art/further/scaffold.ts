// 37 scaffold. A scaffold along the houses: an upper pavement for a stretch, with its own things on it. The high road or the low road.
// Size: `len` metres long (8 if not said). The deck is 1.5 m above the pavement and 0.1 m thick, so under it there is 1.5 m of air for the low road. A plank leans up to it over the first 1.6 m and down again over the last 1.6 m.
// Draw it in two goes: draw() for poles, braces and the far rail (behind him), and front() for the edge of the deck and the near poles' feet if the game wants him behind those.
// Idle: a sheet of tarpaulin flaps at the far end, a bucket swings on its rope, a pigeon walks the rail and looks down at whoever takes the low road. Tell: the plank that leads up, with an arrow chalked on it.
import { type Base, type Ctx, C, circle, F, poly, seg, spline, start } from './kit';

export interface ScaffoldState extends Base {
  len?: number;  // metres, 8 if not said
  h?: number;    // metres up to the top of the deck, 1.5 if not said
  bounce?: number; // 1..0 he has just landed on the deck at `landX`: the planks give
  landX?: number; // metres from the origin to where he landed
}
/** The top of what he can walk on, x metres from the origin: the plank up, the deck, the plank down. Metres; 0 outside. */
export function deckAt(s: ScaffoldState, x: number): number { const L = s.len ?? 8, h = s.h ?? 1.5; return x < 0 || x > L ? 0 : x < 1.6 ? (h * x) / 1.6 : x > L - 1.6 ? (h * (L - x)) / 1.6 : h; }
export function draw(ctx: Ctx, s: ScaffoldState): void {
  const k = start(ctx, s, 223), { p, w, t, c } = k, L = (s.len ?? 8) * 100, h = (s.h ?? 1.5) * 100, steel = '#aeb3c4', bo = (s.bounce ?? 0) > 0 && !k.calm ? Math.sin((1 - (s.bounce ?? 0)) * 20) * 5 * (s.bounce ?? 0) : 0, at = (s.landX ?? 3) * 100;
  for (let x = 160, i = 0; x <= L - 160 + 1; x += (L - 320) / Math.max(1, Math.round((L - 320) / 220)), i++) { // poles, and a brace between each two
    if (x + 1 < L - 160 && k.ink) { const nx = x + (L - 320) / Math.max(1, Math.round((L - 320) / 220)); seg(p, [x, -h, nx, -8], w * 0.8, steel); seg(p, [x, -8, nx, -h], w * 0.8, steel); }
    p.tube({ closed: false, p: [x, 0, x, -h, x + 1, -h - 108] }, 5, steel, w * 0.8); F(p, '-9,0! 9,0! 8,-5! -8,-5! z', C.wood, w * 0.7, x, 0); p.shape(circle(x, -h + 9, 4.4), C.orange, w * 0.5); p.shape(circle(x, -h - 96, 4.4), C.orange, w * 0.5);
  }
  p.tube({ closed: false, p: [160, -h - 98, L / 2, -h - 97, L - 160, -h - 98] }, 4, steel, w * 0.7); // the rail
  { const x = L - 330, f = k.calm ? 0.3 : Math.sin(t * 3.1); p.shape(spline([[x, -h - 96, 1], [x + 150, -h - 96, 1], [x + 154 + f * 8, -h - 50], [x + 146 + f * 16, -h - 6, 1], [x + 70 + f * 9, -h - 12], [x + 2 + f * 3, -h - 5, 1]], true), C.sky, w * 0.9); if (k.ink) for (const d of [50, 100]) seg(p, [x + d, -h - 94, x + d + f * 7, -h - 10], w * 0.5, '#fff'); } // tarpaulin
  { const x = 300, a = k.calm ? 0.1 : Math.sin(t * 2) * 0.16; c.save(); c.translate(x, -h - 96); c.rotate(a); seg(p, [0, 0, 0, 30, 0, 58], w * 0.6); F(p, '-11,58! 11,58! 8,82! -8,82! z', C.grey, w * 0.8); if (k.ink) seg(p, [-10, 59, 0, 52, 10, 59], w * 0.6); c.restore(); } // a bucket
  { const x = 200 + (k.calm ? 40 : ((t * 22) % (L - 420))), y = -h - 101, st = k.calm ? 0 : Math.abs(Math.sin(t * 12)) * 2; p.shape(spline([[x - 13, y - 6], [x - 2, y - 15 - st], [x + 9, y - 13 - st], [x + 12, y - 6], [x + 2, y - 1]], true), '#b8b3d6', w * 0.7); p.shape(circle(x + 12, y - 16 - st, 5), '#b8b3d6', w * 0.6); F(p, '0,-2! 6,0! 0,2! z', C.orange, w * 0.4, x + 16, y - 15 - st); if (k.ink) p.fill(circle(x + 13, y - 17 - st, 1.3), p.ink); } // a pigeon
  // the planks: up, along, down
  const dk = (x: number): number => -h + (bo ? bo * Math.exp(-(((x - at) / 90) ** 2)) : 0), q: number[] = []; for (let x = 150; x <= L - 150; x += (L - 300) / 12) q.push(x, dk(x) + 0.5); for (let x = L - 150; x >= 150; x -= (L - 300) / 12) q.push(x, dk(x) + 10);
  p.shape(poly([0, 0, 164, -h, 164, -h + 10, 14, 0]), C.straw, w); p.shape(poly([L, 0, L - 164, -h, L - 164, -h + 10, L - 14, 0]), C.straw, w); p.shape({ closed: true, p: q }, C.straw, w * 1.05);
  if (k.ink) { for (let x = 150 + 110; x < L - 160; x += 110) seg(p, [x, dk(x) + 1, x, dk(x) + 9], w * 0.5); seg(p, [52, -34, 80, -64, 104, -90], w * 0.9, '#fff'); seg(p, [90, -90, 106, -92, 104, -76], w * 0.9, '#fff'); for (const f of [0.3, 0.6]) seg(p, [164 * f - 4, -h * f + 2, 164 * f + 6, -h * f - 6], w * 0.8); }
  k.end();
}
