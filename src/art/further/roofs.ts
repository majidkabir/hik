// 76 roofs. A row of parked cars. Their roofs are a second road for 12 m, with the lamps at head height up there. Up on a bonnet, duck along the roofs.
// This draws ONE car; the game parks three nose to tail for the 12 m. A car is 3.9 m long and takes 4 m: bonnet 0.75 m high from 0.1 to 1.1 m (the step up), roof 1.35 m from 1.35 to 2.9 m, boot 0.8 m from 3.1 to 3.8 m. roofAt() is that outline, for his feet.
// kind 0, 1, 2: yellow; blue with an aerial; green with a roof light that says nothing. They face him: each has a headlamp for an eye.
// Idle: parked and asleep, eye shut, a slow breath on its springs. Tell: the bonnet, low and long and pointing at him like a step; a chalk arrow on it. awake 0..1: somebody is walking on it: the eye opens and looks straight up, the mouth goes small. press 0..1 at pressX: it dips on its springs under his feet and comes up again.
// Cheap: 30 shapes a car. A sleeping car is ONE PICTURE (three kinds, three pictures); only a car he is on is drawn live.
import { type Base, type Ctx, C, circle, clamp, eye, lerp, poly, seg, shut, smooth, spline, start, wheel } from './kit';

export interface RoofsState extends Base {
  kind?: 0 | 1 | 2;
  awake?: number;  // 0..1 he is on it
  press?: number;  // 0..1 it dips
  pressX?: number; // metres from the origin to his feet
}
/** The top of the car x metres from its origin, in metres: bonnet, windscreen, roof, back window, boot. 0 beside it. */
export function roofAt(x: number): number { return x < 0.1 || x > 3.8 ? 0 : x < 1.1 ? 0.75 : x < 1.35 ? lerp(0.75, 1.35, (x - 1.1) / 0.25) : x < 2.9 ? 1.35 : x < 3.1 ? lerp(1.35, 0.8, (x - 2.9) / 0.2) : 0.8; }
const PAINT = [C.sun, C.sky, C.green];
export function draw(ctx: Ctx, s: RoofsState): void {
  const k = start(ctx, s, 461), { p, w, t, c } = k, kind = s.kind ?? 0, aw = smooth(s.awake ?? 0), pr = clamp(s.press ?? 0), px = (s.pressX ?? 1.9) * 100, col = PAINT[kind], br = k.calm || aw ? 0 : Math.sin(t * 1.4 + kind) * 1.2;
  wheel(k, 76, -24, 24, 0.3, C.dark, C.grey, 2); wheel(k, 312, -24, 24, 1, C.dark, C.grey, 2);
  c.save(); c.translate(195, -30); c.rotate(pr * (px - 195) * 0.00012); c.translate(-195, 30 + pr * 5 - br);
  if (kind === 1) { seg(p, [300, -82, 318, -128, 330, -168], w * 0.7); p.shape(circle(331, -171, 4), C.orange, w * 0.5); }
  if (kind === 2) p.shape(poly([196, -135, 232, -135, 228, -149, 200, -149]), '#fff', w * 0.7);
  p.shape(spline([[5, -22, 1], [2, -50], [12, -72], [60, -76], [110, -76, 1], [135, -133], [150, -136], [286, -136], [298, -128], [309, -82, 1], [376, -80], [387, -58], [385, -22, 1]], true), col, w * 1.1);
  p.shape(poly([124, -84, 143, -127, 204, -128, 204, -84]), '#bfe6ff', w * 0.8); p.shape(poly([214, -84, 214, -128, 284, -127, 298, -84]), '#bfe6ff', w * 0.8);
  if (k.ink) { seg(p, [209, -80, 210, -50, 208, -26], w * 0.6); seg(p, [222, -70, 236, -70], w); seg(p, [4, -36, 60, -34, 110, -36], w * 1.5, '#fff'); seg(p, [300, -36, 345, -34, 384, -36], w * 1.5, '#fff');
    seg(p, [44, -84, 62, -84, 80, -84], w * 0.9, '#fff'); seg(p, [70, -90, 81, -84, 70, -78], w * 0.9, '#fff'); // the chalk arrow: this way up
    for (const x of [76, 312]) p.line({ closed: false, p: [x - 30, -24, x - 27, -42, x - 12, -52, x + 12, -52, x + 27, -42, x + 30, -24] }, w * 0.9); }
  if (aw > 0.4) { eye(p, 20, -56, 9, w * 0.8, 0.2, -0.9); p.shape(circle(12, -38, 3, 3.6), '#5c0a2c', w * 0.5); } else { p.shape(circle(20, -56, 9), '#fff3cf', w * 0.8); shut(p, 20, -55, 5.5, w); if (k.ink) seg(p, [6, -40, 12, -37, 19, -39], w * 0.7); }
  p.shape(circle(383, -52, 4, 7), C.orange, w * 0.6);
  c.restore();
  k.end();
}
