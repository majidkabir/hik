// 13 cement. A stretch of new pavement, still wet. It halves his speed for its length, and his prints stay in it for every walk after.
// Size: 2.0 m long, flat (hop it or wade it).
// Idle: it shines, a bubble comes up and goes "blup", the little sign watches him come. Tell: the sign and the shine. His prints are one shoe and one sock, as he is.
import { type Base, type Ctx, C, circle, eye, F, hash, moved, S, seg, spline, start } from './kit';

export interface CementState extends Base {
  w?: number;        // metres long, 2.0 if not said
  prints?: number[]; // metres from the front edge to each footprint he ever left here (the game keeps them). They are drawn in turn: sock, shoe, sock
  wade?: number;     // metres from the front edge to where he stands in it now: rings round his ankles
}
const SHOE = '-11,-3 -4,-4.5 6,-4 12,-1 11,3 2,4 -10,3.5 z', SOCK = '-9,-3 -2,-4 7,-3 9,0 7,3.5 -3,4 -10,2.5 z';
export function draw(ctx: Ctx, s: CementState): void {
  const k = start(ctx, s, 97), { p, w, t, c } = k, W = (s.w ?? 2) * 100;
  p.shape(spline([[0, -2, 1], [W * 0.3, -3], [W * 0.7, -2], [W, -3, 1], [W + 3, 6], [W - 2, 15, 1], [W * 0.5, 16], [4, 15, 1], [-3, 6]], true), C.grey, w);
  F(p, '-7,-7! 0,-8! 2,16! -6,17! z', C.straw, w * 0.8); F(p, '-1,-8! 6,-7! 7,17! -1,16! z', C.straw, w * 0.8, W - 2, 0); // the boards that hold it
  if (k.ink) {
    seg(p, [W * 0.12, 1, W * 0.26, 0, W * 0.4, 1.5], w * 1.3, '#fff'); seg(p, [W * 0.55, 3, W * 0.7, 2], w * 1.1, '#fff'); seg(p, [W * 0.2, 11, W * 0.34, 10], w * 0.7, C.steel); seg(p, [W * 0.62, 11.5, W * 0.84, 10.5], w * 0.7, C.steel);
    (s.prints ?? []).forEach((x, i) => { const sock = i % 2 === 0; p.shape(moved(S(sock ? SOCK : SHOE), x * 100, sock ? 3.5 : 9, 0.04 * (i % 3 - 1)), '#8d93a6', w * 0.6); if (sock) for (const d of [0, 1, 2]) p.fill(circle(x * 100 + 10.5 + d * 0.6, 1 + d * 2.3, 1.3), '#8d93a6'); else seg(p, [x * 100 - 5, 6.5, x * 100 - 4.5, 11.5], w * 0.5); });
    const f = k.calm ? 0.5 : (t * 0.6) % 1, bx = W * (0.3 + 0.5 * hash(Math.floor(k.calm ? 0 : t * 0.6), 4)); if (f < 0.7) p.shape(circle(bx, 6, 2 + f * 5, 1.4 + f * 3), '#e9ebf2', w * 0.5); else for (const d of [-1, 0, 1]) seg(p, [bx + d * 6, 2 - Math.abs(d), bx + d * 9, -3 + Math.abs(d) * 2], w * 0.6); // blup
    if (s.wade !== undefined) for (const d of [-9, 9]) { p.line(circle(s.wade * 100 + d, 6 + d * 0.2, 10, 3.6), w * 0.7, C.steel); p.line(circle(s.wade * 100 + d, 6 + d * 0.2, 16 + (k.calm ? 0 : Math.sin(t * 6) * 2), 5.6), w * 0.5, '#fff'); }
  }
  // a trowel left standing in it
  c.save(); c.translate(W - 26, 3); c.rotate(0.18); F(p, '-6,0 0,-17 6,0! z', '#e9ebf2', w * 0.8); seg(p, [0, -17, 1, -23, 4, -26], w); p.tube({ closed: false, p: [4, -26, 7, -32, 9, -39] }, 4.4, C.red, w * 0.7); c.restore();
  // the sign: three-cornered, yellow, and it worries
  const lx = -k.look, lean = k.calm ? 0 : Math.sin(t * 1.4) * 0.03;
  c.save(); c.translate(22, -3); c.rotate(lean); seg(p, [0, 2, 0, -18, 0, -30], w * 1.5, C.wood); F(p, '0,-74! 26,-28 -26,-28 z', C.sun, w * 1.05);
  eye(p, -7, -44, 5, w * 0.8, lx, 0.3); eye(p, 7, -44, 5, w * 0.8, lx, 0.3); if (k.ink) { seg(p, [-12, -52, -4, -50], w * 0.7); seg(p, [4, -50, 12, -52], w * 0.7); seg(p, [-5, -33, -2, -35, 1, -33, 4, -35, 7, -33], w * 0.7); }
  c.restore();
  k.end();
}
