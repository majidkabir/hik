// 84 neon. A neon sign over a shop: HIK, in three letters. It lets go of them one by one, in a beat. Walk between the letters.
// Size: the board is 3.6 m long and hangs from 2.4 to 3.3 m above the pavement, on the houses' side. The letters are 0.7 m tall and 0.5 m wide (the I 0.2 m) with their middles at 0.7, 1.8 and 2.9 m; they fall straight down on to the pavement and stay there, 0.7 m tall, buzzing.
// drop[i] 0..1 for each letter: 0 it hangs, 1 it stands on the pavement (it falls faster and faster: letterY()). Tell: flick[i] 0..1, for 0.45 s before it lets go: the letter flickers, out in every second picture, one of its two wires is already off and it hangs crooked.
// Idle: the tubes hum (a thin second outline that comes and goes) and a moth goes round the K. Landed: it bounces once, leans a little, and sparks jump from its foot.
import { type Base, type Ctx, C, circle, clamp, type Kit, poly, seg, start, ticks } from './kit';

export interface NeonState extends Base {
  drop?: [number, number, number];  // 0..1 each: H, I, K
  flick?: [number, number, number]; // 0..1 each: it is about to go
}
export const LETTER_X = [0.7, 1.8, 2.9];
/** Metres from the pavement to the foot of a letter that has dropped so far (0..1). */
export const letterY = (drop: number): number => 2.5 * (1 - clamp(drop) ** 2);
const TUBE = [[[-20, 0, -20, -35, -20, -70], [20, 0, 20, -35, 20, -70], [-20, -36, 0, -36, 20, -36]], [[0, 0, 0, -35, 0, -70]], [[-18, 0, -18, -35, -18, -70], [-18, -30, 2, -50, 20, -70], [-8, -40, 8, -20, 22, 0]]], GLOW = [C.pink, C.sun, C.sky];
function letter(k: Kit, i: number, x: number, y: number, rot: number, lit: boolean, hum: boolean): void {
  const { p, w, c } = k; c.save(); c.translate(x, y); c.rotate(rot);
  for (const q of TUBE[i]) { p.tube({ closed: false, p: q }, 8.5, lit ? GLOW[i] : '#8d93a6', w * 0.8); if (lit && hum && k.ink) p.line({ closed: false, p: q }, w * 0.5, '#fff'); }
  c.restore();
}
export function draw(ctx: Ctx, s: NeonState): void {
  const k = start(ctx, s, 509), { p, w, t, c } = k, drop = s.drop ?? [0, 0, 0], flick = s.flick ?? [0, 0, 0], step = k.calm ? 0 : Math.floor(t * 12);
  p.shape(poly([18, -244, 342, -244, 342, -330, 18, -330]), '#3a3550', w * 1.05); for (const x of [60, 300]) seg(p, [x, -330, x, -350], w * 1.2, C.steel);
  if (k.ink) { for (let i = 0; i < 12; i++) { const on = (i + step) % 3 === 0, x = 30 + i * 27.3; p.fill(circle(x, -324, 3), on ? C.sun : '#8d93a6'); p.fill(circle(x, -250, 3), on ? '#8d93a6' : C.sun); } }
  for (let i = 0; i < 3; i++) {
    const x = LETTER_X[i] * 100, d = clamp(drop[i]), f = clamp(flick[i]), hang = d <= 0, y = hang ? -252 : -letterY(d) * 100, landed = d >= 1, since = landed ? 1 : 0;
    if (!hang && k.ink) { c.globalAlpha = 0.5; for (const q of TUBE[i]) p.line({ closed: false, p: q.map((v, j) => (j % 2 ? v - 252 : v + x)) }, w * 0.8, '#8d93a6'); c.globalAlpha = 1; } // where it was
    if (hang) { const cr = f > 0 ? 0.16 + (k.calm ? 0 : Math.sin(t * 20) * 0.04) : 0, lit = f <= 0 || step % 2 === 0; if (k.ink) { seg(p, [x - 14, -330, x - 14, -324], w * 0.6, C.grey); if (f <= 0) seg(p, [x + 14, -330, x + 14, -324], w * 0.6, C.grey); else seg(p, [x + 14, -330, x + 19, -318], w * 0.6, C.grey); }
      c.save(); c.translate(x - 14, -322); c.rotate(cr); c.translate(-(x - 14), 322); letter(k, i, x, y, 0, lit, !k.calm && step % 3 === 0); c.restore(); if (f > 0.3) ticks(k, x + 26, -262, 3, 8, 2, -0.3, 0.6, undefined, 0.8); }
    else { const lean = landed ? (i - 1) * 0.07 + 0.05 : (i - 1) * 0.3 * d; letter(k, i, x, y, lean, !landed || step % 5 !== 0, !k.calm && step % 3 === 0); if (!landed && k.ink) for (const dx of [-12, 0, 12]) seg(p, [x + dx, y - 84, x + dx, y - 100 - d * 30], w * 0.7); if (since && !k.calm && step % 4 === 0) ticks(k, x + (i === 1 ? 6 : 24), -3, 2, 7, 3, -1.2, 0.1, C.orange, 0.8); }
  }
  if (!k.calm && k.ink && clamp(drop[2]) <= 0) { const a = t * 5, mx = 290 + Math.cos(a) * 34, my = -288 + Math.sin(a * 1.3) * 24; seg(p, [mx - 4, my - 3, mx, my, mx + 4, my - 3], w * 0.6, '#fff'); }
  k.end();
}
