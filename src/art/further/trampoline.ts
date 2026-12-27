// 32 trampoline. Somebody's garden trampoline on the pavement. Land on it and do nothing: it throws him twice as high, over the garden shed behind it.
// Size: 1.6 m wide, the bed 0.5 m up (he lands on it). The shed (drawn only if asked for) begins 0.4 m after it, 1.7 m wide and 2.3 m tall.
// Idle: a ball somebody forgot goes up and down on it, all by itself, and the pad looks at him. Tell: the ball (that is what will happen to him).
// press 0..1: he is in it, the bed goes down to the grass. squash 1..0: it has thrown him and rings; the ball goes after him.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, pressed, ringing, seg, shut, spline, start, ticks } from './kit';

export interface TrampolineState extends Base {
  press?: number;  // 0..1 he is coming down in it
  pressX?: number; // metres from the front edge to where; the middle if not said
  squash?: number; // 1..0 after it threw him
  shed?: boolean;  // draw the shed behind it too
  shedX?: number;  // metres that it stands further on than drawn
}
export function draw(ctx: Ctx, s: TrampolineState): void {
  const k = start(ctx, s, 181), { p, w, t } = k, sq = s.squash ?? 0, u = 1 - sq, hit = sq > 0 ? 1 : 0, pr = Math.max(clamp(s.press ?? 0), hit * pressed(u) * 0.6), ring = hit * ringing(u) * (k.calm ? 0.4 : 1), px = (s.pressX ?? 0.8) * 100, dip = pr * 34 - ring * 16;
  if (s.shed) { // behind, and it has seen people fly over before
    ctx.save(); ctx.translate((s.shedX ?? 0) * 100, 0);
    F(p, '200,0! 201,-170! 368,-171! 369,0! z', C.wood, w); if (k.ink) for (const x of [234, 268, 302, 336]) seg(p, [x, -168, x + 1, -2], w * 0.6); F(p, '188,-166! 284,-232! 382,-167! z', C.dark, w * 1.05);
    p.shape(poly([222, -128, 262, -128, 262, -88, 222, -88]), '#fff3cf', w * 0.8); if (hit) { eye(p, 235, -110, 5, w * 0.7, -0.5, -0.9); eye(p, 249, -110, 5, w * 0.7, -0.5, -0.9); } else if (k.ink) { seg(p, [242, -128, 242, -88], w * 0.6); seg(p, [222, -108, 262, -108], w * 0.6); }
    F(p, '292,0! 292,-104! 340,-105! 340,0! z', C.teal, w * 0.9); if (k.ink) p.fill(circle(300, -52, 2.6), p.ink);
    ctx.restore();
  }
  // legs
  for (const x of [22, 138]) { seg(p, [x - 14, 0, x - 8, -30, x, -46], w * 1.5, C.steel); seg(p, [x + 14, 0, x + 8, -30, x, -46], w * 1.5, C.steel); }
  // springs and the bed
  const bed: number[][] = [[16, -50, 1]]; for (let i = 1; i < 8; i++) { const x = 16 + (128 * i) / 8; bed.push([x, -50 + dip * Math.exp(-(((x - px) / 40) ** 2))]); } bed.push([144, -50, 1]);
  p.line(spline(bed, false), w * 2.2, k.ink ? '#2742e8' : undefined);
  if (k.ink) for (const [a, d] of [[4, 1], [156, -1]]) seg(p, [a, -50, a + d * 3, -46, a + d * 6, -54, a + d * 9, -46, a + d * 12, -50], w * 0.7);
  // the pad round it: two thick ends, with a face on the near one
  for (const x of [-2, 146]) p.shape(spline([[x, -57], [x + 8, -60], [x + 16, -57], [x + 17, -44], [x + 8, -41], [x - 1, -44]], true), C.sky, w);
  if (hit && u < 0.5) { shut(p, 3, -51, 2.6, w, true); shut(p, 10, -51, 2.6, w, true); } else { eye(p, 3, -51, 3.3, w * 0.6, -k.look * 0.6, pr > 0.2 ? 0.8 : -0.2); eye(p, 10.5, -51, 3.3, w * 0.6, -k.look * 0.6, pr > 0.2 ? 0.8 : -0.2); }
  // the ball that shows what it does
  { const f = k.calm ? 0.3 : (t * 0.9) % 1, h = hit ? 60 + u * 260 : pr > 0.1 ? 0 : Math.sin(f * Math.PI) * 58, bx = hit ? 112 + u * 60 : 112, by = -50 - 9 - h + (pr > 0.1 ? dip * 0.3 : 0); p.shape(circle(bx, by, 9, h < 3 && !pr ? 7.5 : 9), C.sun, w * 0.8); if (k.ink) seg(p, [bx - 8, by, bx, by + 3, bx + 8, by], w * 0.7, C.red); }
  if (hit && u > 0.1 && u < 0.6) ticks(k, px, -58, 12, 16, 5, -2.6, -0.5, undefined, 1.1);
  k.end();
}
