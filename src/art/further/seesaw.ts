// 20 seesaw. A plank on a post. Whatever stands on the far end (a bin, a cone) is thrown ahead when he comes down on the near end.
// Size: 2.6 m long, the middle 0.42 m up; an end is on the ground or 0.84 m up. He lands on the near end while it is up (0.84 m: under a metre).
// Idle: the post looks along the plank at whatever is sitting on it, and blinks; the plank creaks a hair. Tell: which end is up.
// seatOf() says where a thing on an end stands, so the game can put the bin there and take it off again.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, shut, start, ticks } from './kit';

export interface SeesawState extends Base {
  w?: number;     // metres long, 2.6 if not said
  tilt?: number;  // -1..1: +1 the far (right) end is on the ground and the near end is up, where it waits; -1 the near end is down, he has landed
  fling?: number; // 0..1: it has just gone over: the post's eyes go up after what it threw
}
const UP = 42, MAX = 0.33;
/** Where a thing stands on an end: metres from the origin, y up, and the slope in radians (canvas turn). */
export function seatOf(s: SeesawState, end: 'near' | 'far'): { x: number; y: number; rot: number } {
  const W = (s.w ?? 2.6) * 100, a = clamp(s.tilt ?? 1, -1, 1) * MAX, d = (end === 'far' ? 1 : -1) * (W / 2 - 34);
  return { x: (W / 2 + Math.cos(a) * d + Math.sin(a) * 6) / 100, y: (UP - Math.sin(a) * d + Math.cos(a) * 6) / 100, rot: a };
}
export function draw(ctx: Ctx, s: SeesawState): void {
  const k = start(ctx, s, 127), { p, w, t, c } = k, W = (s.w ?? 2.6) * 100, tilt = clamp(s.tilt ?? 1, -1, 1), a = tilt * MAX + (k.calm ? 0 : Math.sin(t * 1.3) * 0.006), fl = clamp(s.fling ?? 0), H = W / 2;
  // the post
  F(p, '-21,0! -9,-44! 9,-44! 21,0! z', C.teal, w * 1.05, H, 0); p.shape(circle(H, -UP, 6), C.dark, w * 0.7);
  if (fl > 0.1) { eye(p, H - 6, -22, 5, w * 0.8, 0.6, -0.9); eye(p, H + 6, -22, 5, w * 0.8, 0.6, -0.9); p.shape(circle(H, -10, 3.2, 3.8), '#5c0a2c', w * 0.5); }
  else if (!k.calm && Math.sin(t * 1.7) > 0.96) { shut(p, H - 6, -22, 3.6, w); shut(p, H + 6, -22, 3.6, w); }
  else { eye(p, H - 6, -22, 4.6, w * 0.8, tilt > 0 ? 0.8 : -0.8, tilt > 0 ? 0.3 : 0.3); eye(p, H + 6, -22, 4.6, w * 0.8, tilt > 0 ? 0.8 : -0.8, 0.3); if (k.ink) seg(p, [H - 5, -11, H + 5, -11], w * 0.7); }
  // the plank, two seats, two handles
  c.save(); c.translate(H, -UP); c.rotate(a);
  for (const d of [-1, 1]) { seg(p, [d * (H - 62), -5, d * (H - 62), -22], w * 1.3); p.tube({ closed: false, p: [d * (H - 70), -23, d * (H - 62), -24, d * (H - 54), -23] }, 4.4, C.red, w * 0.6); }
  p.shape(poly([-H, -6, H, -6, H, 3, -H, 3]), C.sun, w * 1.05);
  for (const d of [-1, 1]) F(p, '-22,-10! 22,-10! 22,-5! -22,-5! z', C.red, w * 0.8, d * (H - 30), 0);
  if (k.ink) { seg(p, [-H + 60, -1, -40, -2], w * 0.5, '#e07b00'); seg(p, [30, -1, H - 70, -1.5], w * 0.5, '#e07b00'); }
  c.restore();
  if (fl > 0.1 && fl < 0.9) { const d = tilt < 0 ? 1 : -1; ticks(k, H + d * (H - 20), -UP - Math.sin(-a * d) * 0 - 60, 6, 12, 3, -2.1, -1.0); ticks(k, H - d * (H - 12), -4, 5, 9, 3, d > 0 ? -3.0 : -1.0, d > 0 ? -2.1 : -0.1, undefined, 0.8); }
  k.end();
}
