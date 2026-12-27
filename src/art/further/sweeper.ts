// 68 sweeper. A street-sweeping machine comes up from behind, slowly, the whole pavement wide. Ten seconds in which a stumble lets it catch him. Caught, he comes out clean and without his hat: it is a wash, not a fall.
// It drives to the right, so the brushes are at its right end and the origin is its BACK (left) end: 2.9 m long with the brushes, the cab 2.0 m tall, the brushes 0.45 m high and 0.5 m ahead of the bumper.
// Idle: the brushes turn against each other, water sprays, the orange lamp goes round, the driver has earphones on and sees nothing; suds go round in the glass belly. Tell: it is seen and heard long before it is there: the lamp, and a fan of water that reaches 0.8 m further when it is close (near 0..1).
// gulp 0..1: it has him: the belly swells and goes round like a washing machine, pink and orange in the suds (or give `guest`: draw him yourself, turning, behind the glass at x 1.05 m, y 0.95 m, 0.4 m across); at 0.6 a bubble with his hat in it leaves the funnel. He comes out at the back, clean: that is the caller's.
// Cheap: about 60 shapes. Body and cab can be one picture; brushes, lamp, water and belly are drawn over it.
import { turned } from '../lettering'; // what can be read is not read in a mirror
import { type Base, type Ctx, C, circle, clamp, F, hash, poly, seg, shut, spline, start, ticks, wheel } from './kit';
import { drawHat } from '../hik';

export interface SweeperState extends Base {
  near?: number;      // 0..1 close behind him: more water, further
  gulp?: number;      // 0..1 it has him
  guest?: () => void; // called when the belly is drawn and before its glass
}
export function draw(ctx: Ctx, s: SweeperState): void {
  const k = start(ctx, s, 419), { p, w, t, c } = k, near = clamp(s.near ?? 0), g = clamp(s.gulp ?? 0), sw = Math.sin(g * Math.PI), T = k.calm ? 0.4 : t, sh = k.calm ? 0 : Math.sin(t * 31) * 0.7, body = '#12a5a0';
  c.translate(0, sh);
  // the funnel, and what comes out of it
  F(p, '30,-150! 32,-182! 52,-182! 54,-150! z', C.grey, w * 0.9);
  for (let i = 0; i < (g > 0.1 ? 4 : 2); i++) { const f = (T * 0.5 + i / (g > 0.1 ? 4 : 2)) % 1; p.shape(circle(42 - f * 30 + Math.sin(f * 9 + i) * 6, -190 - f * 60, 4 + f * 7), '#fff', w * 0.5); }
  if (g > 0.6) { const f = (g - 0.6) / 0.4, x = 42 - f * 40, y = -200 - f * 90; p.shape(circle(x, y, 24), '#eaf8ff', w * 0.6); if (k.ink) { drawHat(p, x, y + 12, 0.3 + f, w * 0.8); seg(p, [x - 15, y - 9, x - 8, y - 17], w * 0.7, '#fff'); } }
  // the tank and the cab
  p.shape(spline([[4, -40, 1], [2 - sw * 5, -100], [6, -150, 1], [190, -150, 1], [190, -40, 1]], true), body, w * 1.1); if (k.ink) seg(p, [8, -58, 100, -56, 188, -58], w * 1.7, '#fff');
  p.shape(spline([[190, -40, 1], [190, -196, 1], [248, -198], [262, -150], [266, -40, 1]], true), '#fff', w * 1.1); p.shape(poly([204, -118, 252, -118, 246, -184, 204, -186]), '#bfe6ff', w * 0.8);
  { const x = 226, y = -140, nod = k.calm ? 0 : Math.sin(t * 6.3) * 2.5; p.shape(circle(x, y + nod, 13), C.tan, w * 0.8); shut(p, x + 2, y + nod, 3, w, true); shut(p, x + 9, y + nod, 3, w, true); if (k.ink) { p.line({ closed: false, p: [x - 12, y - 2 + nod, x - 9, y - 16 + nod, x + 6, y - 15 + nod] }, w * 1.1); seg(p, [x + 3, y + 7 + nod, x + 9, y + 7.5 + nod], w * 0.6); } p.shape(circle(x - 11, y + 1 + nod, 5, 6.5), C.dark, w * 0.5);
    if (!k.calm && k.ink) { const f = (t * 0.9) % 1, nx = x - 4 - f * 12, ny = y - 26 - f * 16; p.fill(circle(nx, ny, 2.6, 2), p.ink); const m = turned.on ? -1 : 1; seg(p, [nx + 2 * m, ny, nx + 2.4 * m, ny - 8, nx + 6 * m, ny - 6], w * 0.5); } }
  F(p, '262,-64! 276,-62! 276,-40! 262,-40! z', C.grey, w * 0.9); // bumper
  // the lamp on the cab
  { const on = k.calm || Math.sin(t * 9) > 0; p.shape(spline([[214, -197, 1], [215, -211], [224, -216], [233, -211], [234, -197, 1]], true), on ? C.orange : '#ffe1b0', w * 0.8); if (on) ticks(k, 224, -205, 14, 9 + near * 6, 5, -2.9, -0.25, C.orange, 0.9); }
  // the belly: a round window, as on a washing machine
  { const x = 105, y = -95, r = 37 + sw * 7, a = T * (2.2 + g * 9); p.shape(circle(x, y, r + 6), C.grey, w); p.shape(circle(x, y, r), '#eaf8ff', w * 0.7);
    if (g > 0.05 && g < 0.98) { if (s.guest) s.guest(); else if (k.ink) { for (let i = 0; i < 3; i++) p.fill(circle(x + Math.cos(a + i * 2.1) * r * 0.5, y + Math.sin(a + i * 2.1) * r * 0.5, 9 - i * 2), [C.pink, C.hat, C.blue][i]); } }
    for (let i = 0; i < 5; i++) { const b = a * 0.6 + i * 1.26, rr = r * (0.5 + 0.28 * hash(i, 3)); p.shape(circle(x + Math.cos(b) * rr, y + Math.sin(b) * rr + r * 0.2, 4 + hash(i, 2) * 5), '#fff', w * 0.45); }
    if (k.ink) { p.line({ closed: false, p: [x - r * 0.7, y - r * 0.2, x - r * 0.5, y - r * 0.6, x - r * 0.1, y - r * 0.78] }, w * 0.8, '#fff'); if (sw > 0.3) for (const d of [-1, 1]) ticks(k, x + d * (r + 12), y, 2, 8, 3, d > 0 ? -0.6 : 2.5, d > 0 ? 0.6 : 3.8, undefined, 0.8); } }
  wheel(k, 46, -22, 22, T * 3, C.dark, C.grey, 2); wheel(k, 222, -22, 22, T * 3 + 1, C.dark, C.grey, 2);
  c.translate(0, -sh);
  // two brushes, seen from the side: they turn against each other
  for (const [x, d] of [[268, 1], [304, -1]]) { F(p, '-17,-36! 17,-36! 22,-22! -22,-22! z', C.orange, w * 0.9, x, 0); if (k.ink) { seg(p, [x, -36, x - 8, -52, x - 22, -56], w * 1.3, C.steel); for (let i = 0; i < 7; i++) { const f = ((i / 7 + T * 1.7 * d) % 1 + 1) % 1, bx = x - 24 + f * 48; seg(p, [x - 20 + f * 40, -22, bx + d * 5, -2], w * 0.75); } } }
  // water and dust, ahead of the brushes
  if (k.ink) for (let i = 0; i < 7; i++) { const f = ((T * 1.6 + i / 7) % 1), R = 26 + (60 + near * 80) * f, a = -0.25 - hash(i, 4) * 0.8, x = 318 + Math.cos(a) * R, y = -10 + Math.sin(a) * R * 0.7 + f * f * 26; p.shape(circle(x, y, 2.2 + (1 - f) * 2.4, 3 + (1 - f) * 3), C.sky, w * 0.45); }
  if (near > 0.5) ticks(k, 328, -30, 10, 10, 3, -0.9, 0.2, undefined, 0.9);
  k.end();
}
