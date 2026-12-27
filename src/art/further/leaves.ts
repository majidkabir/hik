// 28 leaves. A wheelbarrow heaped with autumn leaves. Landing in it throws them over the whole screen for a second.
// Size: 1.45 m long with the handles, the heap 0.8 m high: jump it clean.
// Idle: a leaf comes loose and sails down, two eyes look out of the heap and blink (a hedgehog, and it stays where it is, unhurt, whatever happens). Tell: the heap is higher than the barrow is deep, and it rustles (it shivers).
// burst 1..0: the heap goes up, the barrow jumps on its wheel, the hedgehog sits in the empty barrow with one leaf on its head.
// leavesOver(): the second he cannot see, for the game to lay over the whole picture.
import { type Base, type Ctx, C, circle, clamp, eye, F, hash, moved, Pen, S, seg, shut, smooth, spline, start, wheel } from './kit';

export interface LeavesState extends Base {
  burst?: number; // 1..0 after he came down in it
  empty?: boolean; // the leaves are gone for good (after the burst)
}
const LEAF = '0,-9 5,-5 7,1 4,6 0,10 -4,6 -7,1 -5,-5 z', COL = [C.orange, C.sun, '#e0551b', '#c98a5a', '#ffb400'];
const leaf = (p: Pen, x: number, y: number, rot: number, z: number, i: number, w: number, vein = true): void => { p.shape(moved(S(LEAF), x, y, rot, z), COL[i % 5], w * 0.6); if (vein && p.halo <= 0) p.line(moved(S('0,-7 0,8'), x, y, rot, z), w * 0.4); };
export function draw(ctx: Ctx, s: LeavesState): void {
  const k = start(ctx, s, 167), { p, w, t, c } = k, b = clamp(s.burst ?? 0), u = 1 - b, gone = b > 0 || !!s.empty, jump = b > 0 ? Math.abs(Math.sin(u * 14)) * 7 * b : 0, shiv = gone || k.calm ? 0 : Math.sin(t * 23) * (Math.sin(t * 1.9) > 0.6 ? 1 : 0);
  // a rake leans in it
  seg(p, [112, -30, 124, -84, 130, -112], w * 1.3, C.wood); if (!gone || b > 0.5) { seg(p, [121, -116, 130, -113, 140, -108], w * 1.2); for (const d of [-8, 0, 8]) seg(p, [130 + d, -113 + d * 0.4, 132 + d, -104 + d * 0.4], w * 0.8); }
  c.save(); c.translate(18, -16); c.rotate(-jump * 0.004); c.translate(-18, 16 - jump);
  // legs, handles
  seg(p, [92, -24, 96, -12, 97, 0], w * 1.4); seg(p, [98, -40, 124, -46, 146, -50], w * 1.5); p.tube({ closed: false, p: [132, -47.5, 140, -49, 147, -50] }, 5, C.dark, w * 0.6);
  // the heap, behind the rim
  if (!gone) {
    p.shape(spline([[24, -50, 1], [30, -66 + shiv], [50, -78 - shiv], [72, -80 + shiv], [92, -70 - shiv], [104, -50, 1]], true), C.orange, w);
    for (let i = 0; i < 8; i++) leaf(p, 32 + (i * 61) % 66, -55 - ((i * 37) % 21) - (i % 3) * 2 + shiv * (i % 2 ? 1 : -1), i * 1.9, 1.1, i, w, i % 2 === 0);
    if (!k.calm && Math.sin(t * 1.4) > 0.97) { shut(p, 58, -63, 3.2, w); shut(p, 68, -63, 3.2, w); } else { eye(p, 58, -63, 4, w * 0.7, -k.look * 0.7, 0.2); eye(p, 68, -63, 4, w * 0.7, -k.look * 0.7, 0.2); }
  } else { // the hedgehog, in what is left
    p.shape(spline([[44, -50, 1], [46, -62], [56, -68], [68, -67], [76, -60], [80, -50, 1]], true), '#8a5a3a', w * 0.9); if (k.ink) for (let i = 0; i < 6; i++) seg(p, [50 + i * 5, -66 - (i % 2) * 2, 51 + i * 5.4, -73 - (i % 2) * 2], w * 0.6);
    F(p, '0,0 -9,-5 -12,2 -6,7 2,6 z', C.pale, w * 0.7, 46, -56); p.fill(circle(34.5, -54, 1.8), p.ink); eye(p, 43, -58, 3, w * 0.6, -0.6, -0.4); leaf(p, 60, -72, 0.6, 0.9, 1, w);
  }
  // the barrow
  F(p, '14,-54! 112,-54! 98,-22! 36,-22! z', C.teal, w * 1.05); if (k.ink) seg(p, [22, -46, 62, -45, 104, -46], w * 0.6, '#fff');
  seg(p, [36, -22, 26, -18, 18, -16], w * 1.4); wheel(k, 18, -16, 15.5, t * 0, C.dark, '#fff', 2);
  c.restore();
  // one leaf lets go
  if (!gone && !k.calm) { const f = (t * 0.35) % 1; if (f < 0.8) leaf(p, 26 - f * 30 + Math.sin(f * 12) * 9, -70 + f * 84, f * 7, 0.9, 2, w); }
  if (b > 0) for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.08 + 0.84 * hash(i, 3)), v = 90 + hash(i, 4) * 150, g = smooth(u * 1.25), x = 64 + Math.cos(a) * v * g, y = -66 + Math.sin(a) * v * g + g * g * 70; c.globalAlpha = k.ink ? clamp(b * 4) : 1; if (k.ink || b > 0.25) leaf(p, x, y, i + u * (5 + i % 4), 1.1 + hash(i, 6) * 0.5, i, w, i % 3 === 0); } c.globalAlpha = 1;
  k.end();
}
let over: Pen | undefined;
/** Leaves over the whole picture. ctx in pixels, the picture is w by h. k 0..1: 0 they are all there, 1 the last ones have slid off (give it a second). Nothing else is drawn, so the game is still there behind them. */
export function leavesOver(ctx: Ctx, w: number, h: number, k: number, t: number, calm = false): void {
  const p = over ??= new Pen(ctx); p.ctx = ctx; p.halo = 0; p.mono = ''; p.amp = calm ? 0 : 0.6; p.begin(3); const z = w / 62, lw = w / 130, n = 34;
  for (let i = 0; i < n; i++) { const late = hash(i, 1) * 0.55, f = clamp((k - late) / 0.45), x = hash(i, 2) * w + Math.sin(t * 2 + i) * (calm ? 0 : 5), y = hash(i, 3) * h * 0.86 + f * f * h * 1.2; if (f >= 1) continue; leaf(p, x, y, i * 2.3 + f * 3 + (calm ? 0 : Math.sin(t * 3 + i) * 0.12), z * (0.8 + hash(i, 5) * 0.9), i, lw); }
}
