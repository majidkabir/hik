// 54 bus. A yellow town bus at its stop, across the pavement. Its doors open and shut. He walks in at the back door and out at the front: enter while they are open.
// Size: 5.2 m long, 2.5 m tall. Back door from 0.5 to 1.3 m, front door from 3.9 to 4.7 m, both 1.9 m high; the floor inside is 0.25 m up.
// Idle: the engine shakes it, the driver drums on the wheel, a passenger reads and one is asleep against the glass. Tell: a lamp over each door flashes and a bell rings for 0.45 s before they shut (warn 0..1); the doors fold like two hands.
// inside(): called after the inside of the bus is drawn and before its side: draw him there, and he is seen through the windows and the open doors.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, shut, smooth, start, ticks, wheel, zzz } from './kit';

export interface BusState extends Base {
  doors?: number;        // 0..1 open
  warn?: number;         // 0..1 they are about to shut
  inside?: () => void;
}
const DOORS = [50, 390];
export function draw(ctx: Ctx, s: BusState): void {
  const k = start(ctx, s, 311), { p, w, t } = k, op = smooth(s.doors ?? 0), warn = clamp(s.warn ?? 0), sh = k.calm ? 0 : Math.sin(t * 37) * 0.6, on = warn > 0 && (k.calm || Math.sin(t * 22) > 0);
  ctx.translate(0, sh);
  p.shape(poly([8, -22, 512, -22, 512, -236, 8, -236]), '#fff8e6', w * 0.01); // the inside: pale, lit
  if (k.ink) { seg(p, [10, -200, 260, -202, 510, -200], w * 0.8, C.steel); for (const x of [180, 300]) seg(p, [x, -200, x, -180], w * 0.7, C.steel); }
  // people in it
  { const x = 200, y = -150; p.shape(circle(x, y, 13), C.tan, w * 0.8); F(p, '-16,6! 20,4! 22,36! -18,36! z', '#fff', w * 0.7, x - 20, y - 6); if (k.ink) for (const q of [8, 16, 24]) seg(p, [x - 34, y + q, x - 2, y + q - 1], w * 0.4, '#8d93a6'); }
  { const x = 300, y = -146; p.shape(circle(x, y, 13), C.pale, w * 0.8); shut(p, x - 5, y, 3, w); shut(p, x + 4, y, 3, w); zzz(k, x + 10, y - 20, 0.6, 1); }
  { const x = 478, y = -150, d = k.calm ? 0 : Math.abs(Math.sin(t * 8)) * 3; p.shape(circle(x, y, 13), C.tan, w * 0.8); F(p, '-14,-4 -9,-14 8,-14 14,-4! 22,-2! 22,1! -14,0! z', C.blue, w * 0.7, x, y - 2); eye(p, x + 6, y + 1, 3.4, w * 0.6, warn ? -0.8 : 0.7, 0); p.line(circle(x + 22, y + 34, 12, 14), w * 1.2); seg(p, [x + 6, y + 22, x + 14, y + 26 - d], w * 1.4, C.tan); }
  s.inside?.();
  // the side: below the windows, the posts between them, the roof
  F(p, '4,-26! 2,-112! 518,-112! 520,-70 516,-26! z', C.sun, w * 1.05); F(p, '2,-204! 4,-240 20,-250 500,-250 516,-238 518,-204! z', C.sun, w * 1.05);
  for (const x of [8, 140, 250, 360, 480, 512]) p.shape(poly([x - 6, -206, x + 6, -206, x + 6, -110, x - 6, -110]), C.sun, w * 0.8);
  if (k.ink) { seg(p, [6, -88, 260, -90, 516, -88], w * 1.6, '#fff'); seg(p, [150, -228, 260, -229, 360, -228], w * 0.7); }
  F(p, '380,-246! 500,-246! 498,-216! 382,-216! z', C.dark, w * 0.7); if (k.ink) { seg(p, [396, -231, 420, -231], w * 1.6, C.sun); seg(p, [432, -231, 480, -231], w * 1.6, C.sun); }
  p.shape(circle(514, -62, 8), '#fff3cf', w * 0.7); p.shape(circle(6, -60, 6), C.orange, w * 0.6);
  // the doors: two leaves each, folding to the sides
  for (const x of DOORS) { p.shape(poly([x, -24, x + 80, -24, x + 80, -214, x, -214]), op > 0.9 ? '#fff8e6' : '#fff8e6', w * 0.01); const lw = 40 * (1 - op * 0.78);
    if (op > 0.05 && s.inside) { const c = p.ctx; c.save(); c.beginPath(); c.rect(x + lw, -212, 80 - 2 * lw, 186); c.clip(); s.inside(); c.restore(); } // and through an open door all of him is seen
    for (const d of [0, 1]) { const x0 = d ? x + 80 - lw : x; p.shape(poly([x0, -26, x0 + lw, -26, x0 + lw, -212, x0, -212]), C.sun, w * 0.9); p.shape(poly([x0 + lw * 0.2, -196, x0 + lw * 0.8, -196, x0 + lw * 0.8, -110, x0 + lw * 0.2, -110]), '#bfe6ff', w * 0.6); }
    if (op > 0.5 && k.ink) seg(p, [x + 14, -26, x + 40, -27, x + 66, -26], w * 1.2, C.dark);
    p.shape(circle(x + 40, -224, 6), on ? C.orange : '#fff', w * 0.6); if (on) ticks(k, x + 40, -226, 9, 7, 3, -2.5, -0.6, undefined, 0.8); }
  wheel(k, 104, -24, 25, 0.4, C.dark, C.grey, 2); wheel(k, 420, -24, 25, 1.1, C.dark, C.grey, 2);
  // the stop
  seg(p, [-22, 0, -22, -120, -21, -214], w * 1.3, C.steel); F(p, '-40,-250! -4,-251! -3,-212! -41,-211! z', C.sun, w * 0.9); if (k.ink) { seg(p, [-34, -238, -10, -238], w * 1.4); seg(p, [-34, -226, -18, -226], w * 0.9); }
  k.end();
}
