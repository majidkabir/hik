// 52 otherhik. Another Hik comes the other way: the same man in other colours, as surprised as he is. When they meet, both hiccup together.
// He is the Hik of ../hik.ts (drawHik with a pose of our own), turned round and tinted, so that he is never taken for ours: blue where ours is pink, and his hands are empty.
// Size: Hik's own, 1.0 m to the shoulders, 1.35 m with the hat. He walks to the left; the caller moves him and lifts him (origin between his feet).
// Idle: his walk, a beat behind ours. Tell: he sees ours and stops dead, one hand half up (meet 0..1): two people who are about to say "after you". hic 0..1: the hiccup they share: cheeks out, eyes popping, off the ground.
import { type Base, type Ctx, clamp, smooth, start, ticks } from './kit';
import { drawHik, stand } from '../hik';

export interface OtherHikState extends Base {
  stride?: number; // his walk, in the same count as HikView.stride; by t if not said
  meet?: number;   // 0..1 he has seen him
  hic?: number;    // 0..1 through the hiccup they share
}
export function draw(ctx: Ctx, s: OtherHikState): void {
  const k = start(ctx, s, 293), { p, w, t } = k, meet = smooth(s.meet ?? 0), hic = clamp(s.hic ?? 0), a = (s.stride ?? (k.calm ? 1 : t * 8)) * (1 - meet), o = stand();
  o.tint = '#7fb0ff'; o.footL = [-12 + Math.sin(a) * 13, Math.max(0, Math.cos(a)) * 7, 0]; o.footR = [12 - Math.sin(a) * 13, Math.max(0, -Math.cos(a)) * 7, 0]; o.dy = Math.abs(Math.sin(a)) * 2.5; o.lean = 0.05 - meet * 0.12; o.noMug = true; o.handR = [18, 20];
  if (meet > 0.3) { o.eyes = 'wide'; o.mouth = 'flat'; o.handL = [-24, 44]; }
  if (hic > 0) { const up = Math.sin(hic * Math.PI); o.eyes = 'pop'; o.mouth = 'hic'; o.cheekL = o.cheekR = 9 * up; o.dy = up * 34; o.hat = [0, up * 16, 0.2 - up * 0.5]; }
  ctx.scale(-1, 1); const was = p.mono; drawHik(p, o, w); p.mono = was; ctx.scale(-1, 1);
  if (meet > 0.3 && hic === 0) ticks(k, -4, -150, 8, 10, 3, -2.3, -0.9);
  if (hic > 0.1 && hic < 0.7) ticks(k, -30, -70 - Math.sin(hic * Math.PI) * 34, 10, 12, 3, 2.6, 3.7);
  k.end();
}
