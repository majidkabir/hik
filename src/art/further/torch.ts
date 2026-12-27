// 71 torch. A neighbour in his dressing gown, out with a torch because he heard something. The beam sweeps the pavement. In the light he must look sober: hold while it is on him.
// Size: the neighbour stands at his gate, on the houses' side, 0.7 m wide and 1.85 m tall with the nightcap; the torch is at 1.25 m. The beam falls on the pavement `spot` metres from the origin (minus is to the left, where he comes from) in a pool 1.3 m wide. sweepOf() is his sweep if the game wants it: out to -4.6 m and back in 2.6 s.
// Idle: he sweeps slowly and his head goes with the light; moths in the beam. Tell: the pool of light on the pavement, seen coming for more than a second.
// on 0..1: he has him in the light: the pool goes narrow and bright, eyebrows down, chin out. ok 0..1: he looked sober: a nod, and the light moves on. not 0..1: a hiccup in the light: the torch shakes and so does his head, slowly, and he writes it down in his mind.
import { type Base, type Ctx, C, circle, clamp, F, poly, seg, smooth, start, ticks } from './kit';
import { person } from './folk';

export interface TorchState extends Base {
  spot?: number; // metres from the origin to the middle of the pool; sweepOf(t) if not said
  on?: number;   // 0..1 he has him
  ok?: number;   // 0..1 he looked sober
  not?: number;  // 0..1 he did not
}
/** Where the light is by itself, t seconds on: metres from the origin. */
export const sweepOf = (t: number): number => -2.6 - 2 * Math.sin(t * 2.4);
export function draw(ctx: Ctx, s: TorchState): void {
  const k = start(ctx, s, 433), { p, w, t, c } = k, on = smooth(s.on ?? 0), ok = smooth(s.ok ?? 0), no = smooth(s.not ?? 0), sx = (s.spot ?? sweepOf(k.calm ? 0.2 : t)) * 100, X = 44, half = 65 - on * 22, shake = no && !k.calm ? Math.sin(t * 30) * 4 * no : 0;
  const tx = X - 30, ty = -122, dx = sx - tx, dy = -3 - ty, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, ex = tx + ux * 24, ey = ty + uy * 24 + shake;
  if (k.ink) { // the light: scribbled, as the lamps' is
    const cone = poly([ex, ey - 4, sx - half, -3, sx + half, -3, ex, ey + 5]);
    if (!p.mono) { c.globalAlpha = 0.2 + on * 0.16; p.fill(cone, '#ffe14d'); c.globalAlpha = 0.55 + on * 0.3; p.scrib(cone, '#ffe14d', 5, 13, Math.atan2(uy, ux) + 1.4, 8); c.globalAlpha = 0.9; p.fill(circle(sx, -1, half, 7), '#fff3a0'); c.globalAlpha = 1; p.line(circle(sx, -1, half, 7), w * 0.6, '#ffb400'); }
    else { seg(p, [ex, ey - 4, (ex + sx - half) / 2, (ey - 7) / 2, sx - half, -3], w * 0.5); seg(p, [ex, ey + 5, (ex + sx + half) / 2, (ey + 2) / 2, sx + half, -3], w * 0.5); p.line(circle(sx, -1, half, 7), w * 0.7); }
    if (!k.calm) for (let i = 0; i < 3; i++) { const f = 0.3 + i * 0.22, mx = ex + (sx - ex) * f + Math.sin(t * 9 + i * 2) * 12, my = ey + (-3 - ey) * f + Math.cos(t * 11 + i) * 10; seg(p, [mx - 4, my - 3, mx, my, mx + 4, my - 3], w * 0.6); } // moths
    if (on > 0.5) ticks(k, sx, -8, half + 6, 8, 2, -0.5, -0.2, '#ffb400', 0.8);
  }
  const turn = clamp((sx + 260) / 250, -1, 1), g = person(k, X, { body: C.plum, long: true, legs: C.pale, shoe: '#b9773c', skin: C.pale, face: -1, top: 'bald', eyes: on > 0.5 || no > 0.3 ? 'open' : 'wide', look: [0.9 - (1 - turn) * 0.25, on > 0.3 ? 0.5 : 0.7], mouth: ok > 0.5 ? 'flat' : no > 0.3 ? 'frown' : 'flat', armF: [30, 122 - shake], armB: [8, 100], nod: ok && !k.calm ? Math.abs(Math.sin(t * 8)) * 3 * ok : 0, lean: 0.05 + on * 0.08 });
  if (k.ink) { seg(p, [X - 13, -118, X - 2, -108, X + 13, -116], w * 1.2, C.sun); seg(p, [g.hx - 12, g.hy - 7 + on * 2.5, g.hx - 4, g.hy - 8 + on * 4], w * 0.8); if (no > 0.3) { const a = k.calm ? 0.2 : Math.sin(t * 5) * 0.5; seg(p, [g.hx - 26 + a * 8, g.hy - 2, g.hx - 20 + a * 8, g.hy], w * 0.7); seg(p, [g.hx + 20 + a * 8, g.hy - 2, g.hx + 26 + a * 8, g.hy], w * 0.7); } }
  { const sw = k.calm ? 0 : Math.sin(t * 2.4) * 3; F(p, `-13,2! -9,-10 2,-16 12,-12 ${22 + sw},-6 ${30 + sw},10! ${20 + sw},2 10,-2 0,0 z`, C.sky, w * 0.8, g.hx + 1, g.hy - 9); p.shape(circle(g.hx + 31 + sw, g.hy + 4, 4.6), '#fff', w * 0.6); if (k.ink) for (const d of [0, 8]) seg(p, [g.hx - 6 + d, g.hy - 20 + d * 0.3, g.hx - 3 + d, g.hy - 11 + d * 0.3], w * 1.1, '#fff'); } // his nightcap, striped
  c.save(); c.translate(tx, ty + shake); c.rotate(Math.atan2(uy, ux)); F(p, '-8,-5! 16,-5! 24,-9! 26,9! 16,5! -8,5! z', C.grey, w * 0.8); p.shape(circle(25, 0, 2.6, 8.5), C.sun, w * 0.6); c.restore(); p.shape(circle(tx - 2, ty + 2 + shake, 5.4), C.pale, w * 0.7);
  if (ok > 0.5) ticks(k, g.hx - 16, g.hy - 26, 5, 7, 2, -2.6, -1.9, undefined, 0.8);
  k.end();
}
