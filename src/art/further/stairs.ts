// 42 stairs. Six steps up and six down, in the middle of the pavement. Each needs one small hiccup: tap in a rhythm.
// Size: each step is 0.3 m deep and 0.18 m higher than the last, so the whole thing is 3.6 m long and 1.08 m at the top (he never jumps more than one step).
// They are painted like the bars of a glockenspiel, one colour a step, the same going down: so it reads at once as something to play. Idle: a note hangs over the next step to take. Tell: the bars.
// lit: the step he has just landed on (0 to 11) gives a little and throws up a note; `since` 0..1 is how long ago.
import { type Base, type Ctx, C, circle, clamp, poly, seg, start } from './kit';
import { unturn } from '../lettering';

export interface StairsState extends Base {
  lit?: number;   // which step he is on, 0 to 11; none if not said
  since?: number; // 0..1 since he landed on it
  n?: number;     // steps each way, 6 if not said
}
const COL = [C.red, C.orange, C.sun, C.green, C.sky, C.violet];
/** Top of the stairs, x metres from the origin, in metres. */
export function stepAt(s: StairsState, x: number): number { const n = s.n ?? 6, i = Math.floor(x / 0.3); return i < 0 || i >= n * 2 ? 0 : 0.18 * (i < n ? i + 1 : n * 2 - i); }
export function draw(ctx: Ctx, s: StairsState): void {
  const k = start(ctx, s, 241), { p, w, t } = k, n = s.n ?? 6, lit = s.lit ?? -1, sn = clamp(s.since ?? 0);
  const note = (x: number, y: number, z: number): void => unturn(p.ctx, x - 4 * z, x + 11 * z, () => { p.shape(circle(x, y, 4.4 * z, 3.4 * z), p.ink, w * 0.3); seg(p, [x + 3.6 * z, y, x + 4 * z, y - 9 * z, x + 4 * z, y - 17 * z], w * 0.8); seg(p, [x + 4 * z, y - 17 * z, x + 9 * z, y - 14 * z, x + 11 * z, y - 9 * z], w * 0.8); });
  for (let i = 0; i < n * 2; i++) { const lv = i < n ? i + 1 : n * 2 - i, x = i * 30, on = i === lit, dip = on ? Math.sin(sn * Math.PI) * 4 * (1 - sn) : 0, y = -lv * 18 + dip;
    p.shape(poly([x, 0, x + 30, 0, x + 30, y + 7, x, y + 7]), '#e9e6ef', w * 0.8); p.shape(poly([x - 1, y, x + 31, y, x + 31, y + 8, x - 1, y + 8]), COL[lv - 1], w); if (k.ink) { p.fill(circle(x + 5, y + 4, 1.6), p.ink); p.fill(circle(x + 25, y + 4, 1.6), p.ink); if (on && sn < 0.5) seg(p, [x + 6, y + 2, x + 24, y + 2], w * 1.2, '#fff'); }
    if (on && sn < 0.9) note(x + 12 + sn * 8, y - 16 - sn * 40, 1.1);
  }
  { const nx = lit + 1; if (nx < n * 2 && !k.calm) { const lv = nx < n ? nx + 1 : n * 2 - nx, bob = Math.sin(t * 6) * 3; if (k.ink) { ctx.globalAlpha = 0.45; note(nx * 30 + 12, -lv * 18 - 20 + bob, 0.9); ctx.globalAlpha = 1; } } } // the next one
  k.end();
}
