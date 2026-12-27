// 16 gate. An iron gate across the pavement, shut, and far too tall. It listens: only a big hiccup within 6 m opens it.
// Size: 1.2 m wide, 2.4 m tall (nobody jumps that).
// Idle: the ear trumpet on its post turns slowly, looking for something worth hearing; the post blinks. Tell that it listens: the trumpet, which points at him.
// hear 0..1: his hiccup goes into the horn (rings). Too small (deaf): the horn drops, one eyebrow goes up. Big enough: open 0..1, both wings swing away and the post shuts its eyes, satisfied.
import { type Base, type Ctx, C, circle, clamp, eye, F, lerp, poly, seg, shut, smooth, spline, start } from './kit';

export interface GateState extends Base {
  h?: number;    // metres tall, 2.4 if not said
  open?: number; // 0..1 the wings swing away from us
  hear?: number; // 0..1 a hiccup is arriving in the horn
  deaf?: number; // 0..1 that was nothing: it waits for a real one
}
export function draw(ctx: Ctx, s: GateState): void {
  const k = start(ctx, s, 103), { p, w, t, c } = k, H = (s.h ?? 2.4) * 100, op = smooth(s.open ?? 0), hear = clamp(s.hear ?? 0), deaf = smooth(s.deaf ?? 0), stone = '#e9e6ef';
  // far post
  F(p, `98,0! 99,${-H + 30}! 121,${-H + 30}! 120,0! z`, stone, w); p.shape(circle(110, -H + 19, 13), stone, w);
  // two wings of iron. Open, they stand away from us and we see them from the side
  for (const side of [0, 1]) {
    const x0 = side ? 98 : 22, dir = side ? -1 : 1, wd = lerp(38, 6, op), top = -H + 42, lift = op * 10, X = (f: number): number => x0 + dir * wd * f, q: number[][] = [[X(0), -6, 1], [X(1), -6 - lift, 1], [X(1), top - 30 - lift, 1], [X(0.5), top - 14 - lift * 0.5], [X(0), top, 1]];
    if (k.ink) { for (const f of [0.25, 0.5, 0.75, 1]) seg(p, [X(f), -6 - lift * f, X(f), lerp(top, top - 30, f * f) - lift * f], w * (op > 0.5 ? 0.5 : 0.95)); seg(p, [X(0), -40, X(1), -40 - lift], w * 1.1); seg(p, [X(0), top + 34, X(1), top + 22 - lift], w * 1.1); for (const f of [0.25, 0.75]) F(p, '-3.4,0! 0,-11! 3.4,0! z', p.ink, w * 0.4, X(f), lerp(top, top - 30, f * f) - lift * f); }
    p.line(spline(q, true), w * 1.2);
  }
  if (op < 0.4) { p.shape(poly([53, -130, 67, -130, 67, -104, 53, -104]), C.sun, w * 0.8); if (k.ink) { p.fill(circle(60, -120, 2.8), p.ink); seg(p, [60, -120, 60, -110], w * 0.8); } } // the lock
  // near post: this one does the listening
  F(p, `0,0! 1,${-H + 30}! 23,${-H + 30}! 22,0! z`, stone, w); if (k.ink) for (const y of [-40, -84, -128]) seg(p, [2, y, 20, y - 1], w * 0.5, '#8d93a6');
  const ey = -H + 58;
  if (op > 0.5) { shut(p, 6, ey, 3.6, w, true); shut(p, 16, ey, 3.6, w, true); if (k.ink) seg(p, [6, ey + 12, 11, ey + 14.5, 16, ey + 12], w * 0.8); }
  else { eye(p, 6, ey, 4.6, w * 0.7, -0.7, deaf ? -0.5 : 0.3); eye(p, 16, ey, 4.6, w * 0.7, -0.7, deaf ? -0.5 : 0.3); if (k.ink) { seg(p, [2, ey - 8 - deaf * 3, 10, ey - 9 - deaf * 3], w * 0.7); seg(p, [12, ey - 9, 20, ey - 8], w * 0.7); seg(p, [6, ey + 13, 16, ey + 13 - deaf * 2], w * 0.8); } if (!k.calm && !hear && Math.sin(t * 1.9) > 0.97 && k.ink) { p.fill(poly([1, ey - 6, 21, ey - 6, 21, ey + 6, 1, ey + 6]), stone); shut(p, 6, ey, 3.6, w); shut(p, 16, ey, 3.6, w); } }
  // the ear trumpet, on a pin on top of the post
  const turn = hear ? (k.calm ? 0 : Math.sin(t * 40) * 0.05 * hear) : deaf ? 0.7 * deaf : op > 0.3 ? 0.25 : k.calm ? 0 : Math.sin(t * 0.9) * 0.22;
  p.shape(circle(11, -H + 19, 13), stone, w);
  c.save(); c.translate(11, -H + 4); c.rotate(-turn + 0.1);
  seg(p, [0, 0, 0, 8], w * 1.6); p.shape(spline([[6, -4, 1], [-12, -7], [-34, -18], [-52, -30, 1], [-60, 4], [-54, 34, 1], [-34, 16], [-12, 5], [6, 3, 1]], true), C.sun, w); p.shape(spline([[-52, -30], [-46, 2], [-54, 34], [-63, 2]], true), '#e07b00', w * 0.8); p.shape(circle(8, 0, 4.4), C.sun, w * 0.7);
  if (hear > 0.05) for (let i = 0; i < 3; i++) { const f = 1 - ((hear * 1.5 + i / 3) % 1), x = -70 - f * 46, r = 12 + f * 22; if (f > 0.85) continue; p.line({ closed: false, p: [x - 5, -r, x - 9, -r * 0.5, x - 11, 2, x - 9, r * 0.5, x - 5, r] }, w * (0.7 + f * 0.6)); } c.globalAlpha = 1;
  c.restore();
  if (deaf > 0.5) { const x = 44, y = -H - 8; seg(p, [x - 6, y - 12, x - 2, y - 19, x + 5, y - 17, x + 6, y - 10, x, y - 5, x, y], w * 0.9); p.shape(circle(x, y + 7, 2.2), p.ink, w * 0.3); } // ?
  k.end();
}
