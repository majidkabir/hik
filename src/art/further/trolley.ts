// 18 trolley. A shopping trolley somebody left. Land in it and it rolls for 3 s, low enough to pass under everything; at the next kerb it stands on its nose and tips him out.
// Size: 0.95 m long, basket rim at 0.8 m, handle at 0.92 m. With him sitting in it nothing is higher than 1.15 m: under lamps, washing and hammock.
// Idle: one front wheel was never right; it turns round itself and squeaks. Tell: it looks at him, hopefully (it wants to be used). Riding: eyes shut with joy, the bad wheel flaps, lines behind. tip 0..1: on its nose.
import { type Base, type Ctx, C, circle, eye, F, poly, seg, shut, smooth, start, ticks, wheel } from './kit';

export interface TrolleyState extends Base {
  ride?: boolean;       // he is in it and it rolls
  roll?: number;        // metres rolled, for the wheels
  tip?: number;         // 0..1 it goes over its front wheels and throws him out
  inside?: () => void;  // called between the far side and the near side of the basket, same canvas: draw him here, sitting at x 0.5 m, y 0.4 m (the basket floor)
}
export function draw(ctx: Ctx, s: TrolleyState): void {
  const k = start(ctx, s, 109), { p, w, t, c } = k, tip = smooth(s.tip ?? 0), ride = !!s.ride, rat = ride && !k.calm ? Math.sin(t * 40) * 1.2 : 0, turn = (s.roll ?? 0) / 0.08;
  if (ride) for (const [y, l] of [[-70, 40], [-48, 56], [-22, 34]]) seg(p, [-8, y, -8 - l * 0.5, y - 1, -8 - l, y], w * 0.8);
  c.save(); c.translate(80, -8); c.rotate(tip * 1.15); c.translate(-80, 8 - rat);
  const wire = '#6d7380';
  // far side of the basket
  if (k.ink) { seg(p, [20, -82, 54, -80, 88, -74], w * 0.6, wire); for (const f of [0.25, 0.5, 0.75]) seg(p, [18 + 68 * f, -82 + 7 * f, 22 + 56 * f, -40 + 2 * f], w * 0.45, wire); }
  s.inside?.();
  // frame and wheels
  seg(p, [6, -92, 12, -60, 24, -22], w * 1.3); seg(p, [24, -22, 52, -20, 80, -22], w * 1.3); seg(p, [24, -22, 22, -14], w * 1.1); seg(p, [80, -22, 80, -14], w * 1.1);
  wheel(k, 22, -8, 7.5, turn, C.dark, '#fff', 1);
  { const fl = k.calm ? 0.5 : ride ? Math.sin(t * 31) : Math.sin(t * 2.2 + Math.sin(t * 0.7) * 2); p.shape(circle(80 + fl * 3, -8, 7.5 * (0.45 + 0.55 * Math.abs(Math.cos(fl * 1.3))), 7.5), C.dark, w); if (!ride && !k.calm && fl > 0.9) ticks(k, 84, -4, 8, 6, 2, -0.3, 0.6, undefined, 0.7); } // the wheel that was never right
  // near side: the wires, the rim, a plate with its face on the nose
  if (k.ink) { for (const f of [0.14, 0.28, 0.42, 0.56, 0.7]) seg(p, [10 + 82 * f, -84 + 8 * f, 16 + 66 * f, -34 - 2 * f], w * 0.5, wire); seg(p, [12, -66, 50, -63, 86, -60], w * 0.5, wire); seg(p, [14, -50, 50, -48, 83, -47], w * 0.5, wire); }
  p.line(poly([10, -84, 92, -76, 82, -36, 16, -34]), w * 1.15);
  F(p, '66,-76! 93,-74! 88,-46! 66,-48! z', C.sun, w * 0.9);
  if (ride || tip > 0.3) { if (tip > 0.3) { eye(p, 73, -62, 4.6, w * 0.8, 0.6, 0.6); eye(p, 83, -61, 4.6, w * 0.8, 0.6, 0.6); p.shape(circle(78, -52, 2.6), '#5c0a2c', w * 0.5); } else { shut(p, 73, -62, 3.4, w, true); shut(p, 83, -61, 3.4, w, true); if (k.ink) seg(p, [72, -54, 78, -51, 85, -54], w * 0.8); } }
  else { eye(p, 73, -62, 4.4, w * 0.8, -k.look, 0.1); eye(p, 83, -61, 4.4, w * 0.8, -k.look, 0.1); if (k.ink) seg(p, [74, -53, 78, -52, 83, -53], w * 0.7); }
  // the handle, and the flap of the child's seat
  p.tube({ closed: false, p: [0, -90, 6, -92, 13, -93] }, 5.4, C.red, w * 0.7); if (k.ink) seg(p, [12, -70, 26, -68, 28, -52], w * 0.6, wire);
  c.restore();
  k.end();
}
