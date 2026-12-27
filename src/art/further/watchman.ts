// 24 watchman. A night watchman asleep behind his barrier, a striped pole lying in two forks. A hiccup wakes him, and he lifts it for the gentleman: as high as he can. He is not tall.
// Size: the pole is 2.0 m long. Down it lies at 0.45 to 0.55 m (hop the lot). Lifted (lift 1) its underside is at 0.75 m: duck under.
// Idle: he sleeps with his chin on the pole and his cap over his eyes, z's; the lantern at his feet burns. Tell: wake 0..1, the cap jumps and two eyes are there; then lift 0..1, a weightlifter with a moustache, trembling, very proud.
import { type Base, type Ctx, C, circle, eye, F, lerp, limb, seg, shut, smooth, start, ticks, zzz } from './kit';

export interface WatchmanState extends Base {
  w?: number;    // metres of pole, 2.0 if not said
  wake?: number; // 0..1 he starts awake (the tell that it worked)
  lift?: number; // 0..1 the pole goes up from 0.5 m to 0.8 m (its middle)
}
export function draw(ctx: Ctx, s: WatchmanState): void {
  const k = start(ctx, s, 149), { p, w, t, c } = k, W = (s.w ?? 2) * 100, wk = smooth(s.wake ?? 0), li = smooth(s.lift ?? 0), awake = Math.max(wk, li), sh = li > 0.6 && !k.calm ? Math.sin(t * 43) * 1 : 0, py = lerp(-50, -80, li) + sh, X = W / 2;
  // two forks for the pole
  for (const x of [12, W - 12]) { seg(p, [x, 0, x, -22, x, -40], w * 1.5, C.wood); seg(p, [x - 8, -52, x - 5, -42, x, -40, x + 5, -42, x + 8, -52], w * 1.3, C.wood); }
  // lantern
  F(p, '-7,0! -8,-16! 8,-16! 7,0! z', C.sun, w * 0.8, X + 44, 0); F(p, '-9,-16! -4,-23! 4,-23! 9,-16! z', C.dark, w * 0.7, X + 44, 0); if (k.ink) { p.line(circle(X + 44, -27, 4), w * 0.6); if (!k.calm) ticks(k, X + 44, -9, 12, 3 + Math.sin(t * 5) * 1.5, 4, -2.6, -0.5, '#ffb400', 0.7); }
  // the man. Sitting on his box he is 0.62 m; standing, 0.7 m and his arms
  const hip = lerp(-20, -30, li), neck = lerp(-46, -58, li) + sh * 0.4, hy = lerp(-52, -68, li) + sh * 0.5 + (awake ? 0 : k.calm ? 0 : Math.sin(t * 1.6) * 1), br = k.calm || awake ? 0 : Math.sin(t * 1.6) * 1.5;
  if (li < 0.5) F(p, '-17,0! -16,-19! 16,-19! 17,0! z', C.straw, w * 0.9, X + 2, 0); // the box he sits on
  for (const d of [-1, 1]) { const fx = X + d * lerp(12, 17, li); limb(p, X + d * 7, hip, fx, -5, d * lerp(-10, 3, li), 7.5, C.dark, w); F(p, '-8,-6! 5,-6 9,0! -8,0! z', '#17131f', w * 0.6, fx - 2, 0); }
  p.shape({ closed: true, p: [X - 15, neck, X + 15, neck, X + 17 + br, (neck + hip) / 2, X + 15, hip + 5, X - 15, hip + 5, X - 17 - br, (neck + hip) / 2] }, C.teal, w); if (k.ink) for (const y of [0.35, 0.7]) p.fill(circle(X, lerp(neck, hip, y), 1.8), C.sun);
  // the pole, in front of him and behind his hands
  const pole = (): void => { p.tube({ closed: false, p: [0, py, W / 2, py + (li ? -1 : 1), W, py] }, 8.5, '#fff', w * 0.9); if (k.ink) for (let x = 14; x < W - 8; x += 34) seg(p, [x, py - 3.4, x + 15, py + 3.4], w * 2, C.red); for (const x of [0, W]) p.shape(circle(x, py, 6.4), C.dark, w * 0.7); };
  if (li > 0.3) { for (const d of [-1, 1]) limb(p, X + d * 13, neck + 5, X + d * 27, py + 2, d * -5, 6.5, C.teal, w); pole(); for (const d of [-1, 1]) p.shape(circle(X + d * 27, py, 5.6), C.pale, w * 0.7); }
  else { pole(); for (const d of [-1, 1]) { limb(p, X + d * 13, neck + 6, X + d * 21, py + 9 + wk * 4, d * 7, 6.5, C.teal, w); p.shape(circle(X + d * 21, py + 11 + wk * 4, 5), C.pale, w * 0.7); } } // asleep: arms over it, chin on it
  // head, moustache, a cap that is too big
  p.shape(circle(X, hy, 14.5, 13.5), C.pale, w);
  const capUp = wk * (1 - li) * 14 * (k.calm ? 1 : 1), capY = hy - lerp(4, 9, awake) - capUp;
  if (li > 0.6) { shut(p, X - 6, hy - 1, 3.6, w); shut(p, X + 6, hy - 1, 3.6, w); for (const d of [-1, 1]) p.shape(circle(X + d * 11, hy + 4, 3.6, 3), '#ff8a9c', w * 0.3); }
  else if (awake > 0.3) { eye(p, X - 6, hy - 1, 5, w * 0.8, -k.look * 0.8, 0); eye(p, X + 6, hy - 1, 5, w * 0.8, -k.look * 0.8, 0); }
  if (k.ink) { seg(p, [X - 12, hy + 6, X - 5, hy + 4, X, hy + 6, X + 5, hy + 4, X + 12, hy + 6], w * 1.5, '#fff'); seg(p, [X - 12, hy + 7.5, X, hy + 8, X + 12, hy + 7.5], w * 0.5); }
  F(p, '-17,0! -15,-10 0,-14 15,-10 17,0! z', C.blue, w * 0.9, X, capY, awake ? 0 : -0.08); F(p, '-19,0! 19,0! 22,5! -22,5! z', C.dark, w * 0.7, X, capY, awake ? 0 : -0.08); p.shape(circle(X, capY - 6, 2.8), C.sun, w * 0.4);
  if (!awake) zzz(k, X + 18, hy - 22, 0.8, 1);
  if (wk > 0.2 && li < 0.2) ticks(k, X, hy - 12, 26, 9, 5, -2.6, -0.55);
  if (li > 0.8 && !k.calm) for (const d of [-1, 1]) p.shape(circle(X + d * 20, hy - 6 + ((t * 26) % 14), 1.8, 2.8), C.sky, w * 0.4);
  void c;
  k.end();
}
