// 63 fountain. A fountain let into the pavement: three stone frogs in a row, and each spits a jet straight up, one after another. Land between the jets.
// Size: 3.2 m long; the basin's rim is 0.12 m high, the frogs 0.3 m, 1 m apart from 0.6 m. A jet is 0.3 m wide and goes up to 1.7 m.
// Idle: water laps in the basin, the frogs blink. Tell: before its turn a frog fills its cheeks (jets[i] to 0.2), and then lets go (0.2..1 is the height of the jet).
import { type Base, type Ctx, C, circle, clamp, eye, F, hash, poly, seg, shut, spline, start } from './kit';

export interface FountainState extends Base {
  jets?: [number, number, number]; // each 0..1: to 0.2 the cheeks, above it the jet; by t in turn if not said
}
/** Middle of frog i, metres from the origin. */
export const jetX = (i: number): number => 0.6 + i;
/** What three jets do when they take turns: one every `every` seconds. */
export const jetsAt = (t: number, every = 0.9): [number, number, number] => [0, 1, 2].map((i) => { const u = (((t / every - i) % 3) + 3) % 3; return u < 0.35 ? (u / 0.35) * 0.2 : u < 1 ? 0.2 + 0.8 * Math.sin(((u - 0.35) / 0.65) * Math.PI) : 0; }) as [number, number, number];
export function draw(ctx: Ctx, s: FountainState): void {
  const k = start(ctx, s, 367), { p, w, t, c } = k, jets = s.jets ?? jetsAt(k.calm ? 0.5 : t);
  p.shape(poly([0, -12, 320, -12, 320, 8, 0, 8]), '#e9e6ef', w * 1.05); p.shape(poly([8, -9, 312, -9, 312, 3, 8, 3]), C.sky, w * 0.7); if (k.ink) for (const x of [40, 160, 250]) seg(p, [x + (k.calm ? 0 : Math.sin(t * 2 + x) * 4), -4, x + 16, -3], w * 0.8, '#fff');
  jets.forEach((j, i) => {
    const x = jetX(i) * 100, ch = clamp(j / 0.2), up = clamp((j - 0.2) / 0.8), h = up * 140;
    if (up > 0.02) { c.globalAlpha = k.ink ? 0.95 : 1; p.shape(spline([[x - 9, -34, 1], [x - 12, -34 - h * 0.5], [x - 16, -34 - h], [x, -46 - h], [x + 16, -34 - h], [x + 12, -34 - h * 0.5], [x + 9, -34, 1]], true), '#dff4ff', w * 0.8); c.globalAlpha = 1; if (k.ink) { seg(p, [x - 3, -40, x - 4, -34 - h * 0.6, x - 2, -30 - h], w * 0.7, C.sky); for (let d = 0; d < 4; d++) { const f = ((k.calm ? 0.4 : t * 1.6) + hash(i, d)) % 1, dx = (d % 2 ? 1 : -1) * (14 + f * 22); p.shape(circle(x + dx, -40 - h + f * f * (h + 20), 2.2, 3.2), C.sky, w * 0.4); } } }
    F(p, '-17,-12 -18,-24 -10,-33 10,-33 18,-24 17,-12 z', C.green, w, x, 0); for (const d of [-1, 1]) { p.shape(circle(x + d * 8, -34, 5.5), C.green, w * 0.8); if (up > 0.3 || (!k.calm && Math.sin(t * 1.3 + i * 2) > 0.95)) shut(p, x + d * 8, -34, 3, w * 0.8); else eye(p, x + d * 8, -35, 3.6, w * 0.6, -k.look * 0.5, -0.4); if (ch > 0.1 && up < 0.05) p.shape(circle(x + d * 17, -20, 6 * ch, 7 * ch), C.green, w * 0.8); }
    if (up > 0.02) p.shape(circle(x, -27, 6, 4.5), '#3a1320', w * 0.6); else if (k.ink) seg(p, [x - 8, -22, x, -20 - ch, x + 8, -22], w * 0.8);
  });
  k.end();
}
