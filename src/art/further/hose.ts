// 11 hose. A garden hose lies across the pavement, from the tap to a peg and up over the wall, where somebody is gardening. It lies flat, it twitches, then she pulls and it is tight at shin height.
// Size: 2.2 m from tap to peg. Flat it is nothing (0.07 m). Tight it is a line 0.26 to 0.34 m above the pavement: a small hop.
// Idle: the tap drips, her straw hat goes along behind the wall. Tell: twitch 0..1, a wave runs through it from her end, the tap opens its eyes, she looks down at it (give it 0.45 s or more). Tight: both hands, eyes shut, the tap holds on.
import { type Base, type Ctx, C, circle, clamp, eye, F, lerp, seg, shut, smooth, spline, start, ticks } from './kit';

export interface HoseState extends Base {
  w?: number;      // metres from the tap to the peg, 2.2 if not said
  twitch?: number; // 0..1 the tell
  tight?: number;  // 0..1 pulled tight; at 1 it is a straight line at 0.3 m
}
export function draw(ctx: Ctx, s: HoseState): void {
  const k = start(ctx, s, 83), { p, w, t, c } = k, W = (s.w ?? 2.2) * 100, tw = clamp(s.twitch ?? 0), ti = smooth(s.tight ?? 0), busy = Math.max(tw, ti), sh = k.calm ? 0 : Math.sin(t * 34) * 1.2 * ti;
  // her: a straw hat behind the wall. She comes up to see what is holding it
  const gx = W + 34, up = smooth(busy * 1.6) * 34, gy = -86 - up + (busy ? 0 : k.calm ? 0 : Math.sin(t * 2.1) * 3), lean = ti * 0.28;
  c.save(); c.beginPath(); c.rect(W - 60, -400, 220, 305); c.clip(); c.translate(gx, -95); c.rotate(lean); c.translate(-gx, 95);
  if (up > 6) { p.shape(spline([[gx - 17, -92, 1], [gx - 15, gy + 22], [gx, gy + 14], [gx + 15, gy + 22], [gx + 18, -92, 1]], true), C.green, w); p.shape(circle(gx, gy + 6, 13, 13.6), C.pale, w); if (ti > 0.5) { shut(p, gx - 8, gy + 5, 3.4, w); shut(p, gx + 1, gy + 5, 3.4, w); if (k.ink) seg(p, [gx - 8, gy + 13, gx - 3, gy + 11.5, gx + 2, gy + 13], w * 0.8); } else { eye(p, gx - 8, gy + 5, 3.8, w * 0.8, -0.6, 0.8); eye(p, gx + 1, gy + 5, 3.8, w * 0.8, -0.6, 0.8); if (k.ink) p.fill(circle(gx - 4, gy + 13, 1.8), p.ink); } }
  F(p, '-25,2 -22,-3 -12,-5 -9,-15 0,-19 9,-15 12,-5 22,-3 25,2 0,5 z', C.straw, w * 0.9, gx, gy - 4); if (k.ink) seg(p, [gx - 11, gy - 9, gx, gy - 7.5, gx + 11, gy - 9], w * 1.3, C.red);
  c.restore();
  // the hose itself
  const n = 22, q: number[][] = [], flat = (f: number): number => -4 - 3.5 * Math.sin(f * 21) ** 2, loop = (f: number): number => Math.exp(-(((f - 0.36) / 0.07) ** 2));
  q.push([9, -27 + sh, 1]);
  for (let i = 1; i < n; i++) { const f = i / n, x = lerp(10, W - 6, f) + (1 - ti) * loop(f) * Math.sin((f - 0.36) * 60) * 13, wave = tw * (1 - ti) * Math.max(0, Math.sin(f * 11 - (k.calm ? 1 : t * 15))) * -24 * (0.3 + f * 0.7); q.push([x, lerp(Math.min(-3.5, flat(f) - loop(f) * 15 * (0.5 + 0.5 * Math.cos((f - 0.36) * 60)) + wave), -30 + Math.sin(f * Math.PI) * 2 * (1 - ti), ti) + sh * Math.sin(f * 9)]); }
  q.push([W - 6, -30 + sh * 0.4], [W + 8, lerp(-64, -70, ti)], [W + 16 + lean * 30, -99 - ti * 6]);
  // the peg it runs over
  F(p, '-4,0! -4,-27! 5,-27! 5,0! z', C.wood, w * 0.9, W - 6, 0); p.shape(circle(W - 6, -30, 5.4), C.steel, w * 0.7);
  p.tube(spline(q, false), 7.6, C.green, w * 0.85); if (k.ink) { const st = spline(q, false).p; for (let i = 8; i < st.length - 8; i += 14) seg(p, [st[i] - 1.5, st[i + 1] - 2.6, st[i] + 1.5, st[i + 1] + 2.6], w * 0.9, C.sun); }
  if (busy > 0.15) { const hx = W + 16 + lean * 30, hy = -99 - ti * 6; p.shape(circle(hx - 2, hy + 2, 6.6), C.sun, w * 0.8); if (ti > 0.3) p.shape(circle(hx + 6, hy - 8, 6.6), C.sun, w * 0.8); } // her gloves
  // the tap, on its pipe. It has seen this before
  seg(p, [0, 0, 0, -16, 0, -33], w * 2.4, C.steel); if (k.ink) seg(p, [0, 0, 0, -33], w * 0.6, '#fff');
  F(p, '-9,-40! 7,-41! 12,-34 12,-24! 5,-23! 4,-28 -9,-27! z', C.sun, w * 0.9, 0, sh); F(p, '-12,-47! 10,-48! 10,-43! -12,-42! z', C.red, w * 0.8, 0, sh);
  if (busy > 0.2) { eye(p, -4, -34 + sh, 3.3 + ti, w * 0.7, 0.7, 0.3); eye(p, 4, -34 + sh, 3.3 + ti, w * 0.7, 0.7, 0.3); } else { shut(p, -4, -34, 2.8, w * 0.9); shut(p, 4, -34, 2.8, w * 0.9); }
  if (k.ink) { if (ti > 0.4) for (let i = 0; i < 3; i++) { const f = ((k.calm ? 0.4 : t * 3) + i / 3) % 1; p.fill(circle(12 + f * 14 + i * 2, -27 + f * f * 22 - f * 8, 2.2), C.sky); } else { const f = k.calm ? 0.5 : (t * 0.7) % 1; if (f > 0.25) p.shape(circle(8.5, -19 + (f - 0.25) * 21, 2, 2.8), C.sky, w * 0.4); } } // a drop, or all of them
  if (tw > 0.3 && ti < 0.3) { ticks(k, W * 0.5, -34, 6, 11, 3, -2.2, -0.9); ticks(k, W - 24, -52, 5, 9, 2, -2.9, -2.2, undefined, 0.8); }
  if (ti > 0.6) { ticks(k, 16, -44, 4, 8, 2, -1.2, -0.3, undefined, 0.8); ticks(k, W - 16, -42, 4, 8, 2, -2.8, -1.9, undefined, 0.8); }
  k.end();
}
