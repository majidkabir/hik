// 23 lead. The jogger has a dog on a lead, and the dog is in front. The lead is a low line between the two.
// This file draws the dog and the lead; the jogger is the jogger of ../things.ts and is drawn by the game at `gap` metres behind the dog.
// Size: the dog is 0.75 m long and 0.42 m high (a hop). The lead runs from its collar at 0.3 m to her hand at 0.72 m, `gap` metres on (1.6): one long hiccup over all of it, or one short one for the dog and one for her.
// Idle: a sausage dog at full speed, which is not fast: ears and tongue fly. The lead swings slack. Tell: the lead is yellow with a black edge and has a bow on it; tug 0..1 pulls it into one straight line.
import { type Base, type Ctx, C, circle, eye, F, lerp, limb, seg, shut, smooth, spline, start } from './kit';

export interface LeadState extends Base {
  gap?: number;                    // metres from the dog's nose to the jogger's front edge, 1.6 if not said
  hand?: { x: number; y: number }; // her hand, metres from the origin; gap + 0.1, 0.72 if not said
  tug?: number;                    // 0..1 the dog has seen him and pulls: the lead is tight
  glad?: number;                   // 0..1 he went over: the dog looks up after him, and jumps
}
export function draw(ctx: Ctx, s: LeadState): void {
  const k = start(ctx, s, 139), { p, w, t, c } = k, gap = (s.gap ?? 1.6) * 100, hx = s.hand ? s.hand.x * 100 : gap + 10, hy = s.hand ? -s.hand.y * 100 : -72, tug = smooth(s.tug ?? 0), glad = smooth(s.glad ?? 0), a = k.calm ? 1 : t * 16, up = k.calm ? 0 : Math.abs(Math.sin(a)) * 3 + glad * Math.abs(Math.sin(t * 9)) * 14;
  // the lead: slack it swings, tight it is a line
  { const sagK = (1 - tug) * (16 + (k.calm ? 0 : Math.sin(t * 8) * 5)), cx = 21, cy = -34 - up, q: number[][] = []; for (let i = 0; i <= 8; i++) { const f = i / 8; q.push([lerp(cx, hx, f), lerp(cy, hy, f) + Math.sin(f * Math.PI) * sagK]); } p.tube(spline(q, false), 3.6, C.sun, w * 0.75); const m = q[4]; F(p, '0,0! -8,-6! -8,6! z', C.red, w * 0.6, m[0], m[1]); F(p, '0,0! 8,-6! 8,6! z', C.red, w * 0.6, m[0], m[1]); p.line(circle(hx + 4, hy + 2, 6), w, C.sun); }
  c.save(); c.translate(0, -up);
  // legs: short, and many
  for (const [x, d] of [[22, 0], [30, 2.2], [60, 3.6], [68, 1.2]]) { const f = Math.sin(a + d); limb(p, x, -17, x + f * 9, -2 + Math.max(0, Math.cos(a + d)) * -5, 2, 5, d > 2 ? '#8a5a3a' : '#7a4a2c', w); }
  // tail, body, head
  { const wag = k.calm ? 0.3 : Math.sin(t * 22) * 0.5; seg(p, [72, -30, 80 + wag * 4, -40, 84 + wag * 9, -50], w * 1.4, '#8a5a3a'); }
  p.shape(spline([[16, -30], [30, -37], [58, -36], [74, -32], [77, -22], [64, -14], [30, -13], [16, -19]], true), '#8a5a3a', w);
  F(p, '14,-33! 22,-35! 22,-20! 14,-19! z', C.red, w * 0.7); // collar
  const look = glad > 0.3 ? -0.5 : 0, hX = 9, hY = -34;
  c.save(); c.translate(hX + 6, hY + 4); c.rotate(look - tug * 0.15); c.translate(-hX - 6, -hY - 4);
  p.shape(spline([[hX + 10, hY - 9], [hX - 2, hY - 10], [hX - 15, hY - 2], [hX - 16, hY + 5], [hX - 4, hY + 8], [hX + 10, hY + 7]], true), '#8a5a3a', w); p.shape(circle(hX - 16, hY + 1, 3), p.ink, w * 0.3);
  if (glad > 0.3) shut(p, hX - 1, hY - 3, 3, w, true); else eye(p, hX - 1, hY - 3, 3.6, w * 0.7, -0.7, glad ? -0.6 : 0);
  if (k.ink) { const tl = k.calm ? 6 : 5 + Math.abs(Math.sin(t * 13)) * 3; F(p, `0,0! -3,${tl} 2,${tl + 2} 5,${tl - 1} 4,0! z`, '#ff4b6e', w * 0.5, hX - 10, hY + 7); }
  { const fl = k.calm ? 0.5 : Math.sin(a) * 0.5 + 0.5; p.shape(spline([[hX + 6, hY - 9, 1], [hX + 16 + fl * 6, hY - 8 - fl * 8], [hX + 22 + fl * 5, hY + 2 - fl * 12], [hX + 14, hY + 6 - fl * 6], [hX + 8, hY - 1, 1]], true), '#5a3a22', w * 0.8); } // an ear, flying
  c.restore(); c.restore();
  if (tug > 0.5 && k.ink) { seg(p, [-12, -44, -20, -48], w * 0.7); seg(p, [-13, -34, -23, -34], w * 0.7); }
  k.end();
}
