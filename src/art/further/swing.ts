// 49 swing. A garden swing somebody stood on the pavement. It catches him and throws him far and flat: land on it before something long.
// Size: the frame is 1.8 m wide and 2.2 m tall; the seat hangs 0.5 m above the pavement on two ropes 1.6 m long (he lands on it: under a metre). It swings along the street.
// Idle: it swings a little by itself, and the seat (a tyre, with a face in its tread) looks at him. Tell: it swings back towards him as he comes, like an open hand.
// angle: radians, plus is forward (to the right). guest(): draw him sitting; called with the canvas at the seat, turned with it.
import { type Base, type Ctx, C, circle, eye, F, seg, shut, start, ticks } from './kit';

export interface SwingState extends Base {
  angle?: number;       // radians; swings 0.2 each way by itself if not said
  thrown?: number;      // 1..0 it has just let him go: the tyre shuts its eyes and whistles after him
  guest?: () => void;
}
const HOOK = 210, ROPE = 152;
/** The middle of the seat: metres from the origin, y up. */
export function seatAt(s: SwingState): { x: number; y: number } { const a = s.angle ?? 0; return { x: (90 + Math.sin(a) * ROPE) / 100, y: (HOOK - Math.cos(a) * ROPE) / 100 }; }
export function draw(ctx: Ctx, s: SwingState): void {
  const k = start(ctx, s, 277), { p, w, t, c } = k, a = s.angle ?? (k.calm ? -0.15 : Math.sin(t * 2.1) * 0.2), th = s.thrown ?? 0;
  seg(p, [6, 0, 50, -112, 90, -HOOK - 6], w * 1.9, C.green); seg(p, [174, 0, 130, -112, 90, -HOOK - 6], w * 1.9, C.green); seg(p, [42, -92, 90, -94, 138, -92], w * 1.2, C.green); // the frame
  c.save(); c.translate(90, -HOOK); c.rotate(-a);
  for (const d of [-1, 1]) p.tube({ closed: false, p: [d * 5, 0, d * 9, ROPE / 2, d * 14, ROPE - 12] }, 2.6, C.sun, w * 0.7);
  c.translate(0, ROPE); s.guest?.();
  p.shape(circle(0, 0, 24, 17), '#3a3550', w * 1.05); p.shape(circle(0, -1, 12, 7), '#fff8e6', w * 0.7);
  if (th > 0.2) { shut(p, -15, 7, 2.6, w, true); shut(p, 15, 7, 2.6, w, true); if (k.ink) p.line(circle(0, 11, 2.2), w * 0.6, '#fff'); } else { eye(p, -15, 7, 3.6, w * 0.6, -k.look * 0.7, -0.3); eye(p, 15, 7, 3.6, w * 0.6, -k.look * 0.7, -0.3); if (k.ink) seg(p, [-5, 11.5, 0, 13, 5, 11.5], w * 0.7, '#fff'); }
  c.restore(); p.shape(circle(90, -HOOK - 4, 6), C.dark, w * 0.7);
  if (th > 0.3) ticks(k, 90 + Math.sin(a) * ROPE + 30, -HOOK + Math.cos(a) * ROPE - 8, 6, 14, 3, -0.6, 0.3);
  void F;
  k.end();
}
