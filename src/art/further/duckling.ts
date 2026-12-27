// 39 duckling. A lost duckling. It sits on his hat until it sees its mother, 80 m on; the hat is taller for it, so the lamps bend sooner. Bring it home and the ducks step aside.
// Size: the duckling is 0.3 m long and 0.26 m high; its mother 0.5 by 0.45 m.
// Three pictures. 'lost': alone on the pavement, turning its head both ways, peeping (the tell: a peep with a question mark's worth of lines). 'hat': origin at the top of his hat; it rides there, leans into his walk, and when he is in the air (air 0..1) it opens both wings and shuts its eyes.
// 'home': the mother, wings wide, and (p 0..1) the duckling running the last metre to her; at 1 it is under her wing and she bows to him.
import { type Base, type Ctx, C, circle, clamp, F, type Pen, seg, smooth, start, ticks } from './kit';

export interface DucklingState extends Base {
  mode?: 'lost' | 'hat' | 'home';
  air?: number; // 'hat': 0..1 he is off the ground
  p?: number;   // 'home': 0..1
}
/** A duck facing left, feet at (x, 0). z: 0.72 the child, 1.02 the mother. look: head up. wings: 0..1 open. */
export function duck(p: Pen, x: number, y: number, z: number, w: number, child: boolean, wings: number, shutEye: boolean, turn = 1): void {
  const c = p.ctx; c.save(); c.translate(x, y); c.scale(z * turn, z); const W = w / Math.max(z, 0.62), body = child ? C.yellow : '#fff';
  p.line({ closed: false, p: [-3, -4, -5, 0, -9, 0] }, W * 0.8, C.orange); p.line({ closed: false, p: [6, -4, 5, 0, 1, 0] }, W * 0.8, C.orange);
  F(p, '-14,-14 -5,-20! 2,-14 16,-17 26,-22! 24,-9 12,-3 -6,-4 z', body, W);
  if (wings > 0.05) { F(p, '0,0 8,-16 22,-20 16,-6 z', body, W * 0.8, 2, -12, -wings * 0.9); F(p, '0,0 -4,-16 -16,-22 -12,-6 z', body, W * 0.8, 0, -13, wings * 0.5); } else if (p.halo <= 0) p.line({ closed: false, p: [2, -10, 10, -7, 18, -11] }, W * 0.8);
  p.shape(circle(-11, -26, 8, 7.6), child ? body : '#0b7a4b', W); F(p, '-6,-1 -17,1 -16,5 -5,5 z', '#ff9a00', W * 0.8, -11, -26);
  if (shutEye) p.line({ closed: false, p: [-17, -28, -14, -26.5, -11, -28] }, W * 0.7, child ? p.ink : '#fff'); else p.fill(circle(-14, -28, 1.9), child ? p.ink : '#fff');
  c.restore();
}
export function draw(ctx: Ctx, s: DucklingState): void {
  const k = start(ctx, s, 229), { p, w, t } = k, mode = s.mode ?? 'lost';
  if (mode === 'lost') { const tn = k.calm || Math.sin(t * 1.6) > 0 ? 1 : -1, peep = !k.calm && Math.sin(t * 6) > 0.3; duck(p, 16, 0, 0.72, w * 0.9, true, peep ? 0.4 : 0, false, tn); if (peep) ticks(k, 16 - tn * 14, -22, 6, 7, 3, tn > 0 ? -3.6 : -0.9, tn > 0 ? -2.3 : 0.4, undefined, 0.8); }
  else if (mode === 'hat') { const air = smooth(s.air ?? 0); ctx.rotate(k.calm ? 0 : Math.sin(t * 9) * 0.07 * (1 - air)); duck(p, 2, 2 - air * 3, 0.72, w * 0.9, true, air, air > 0.5); if (air > 0.5) ticks(k, 2, -24, 12, 6, 3, -2.3, -0.8, undefined, 0.7); }
  else { const q = clamp(s.p ?? 0), g = smooth(q), bow = smooth((q - 0.8) / 0.2); if (q < 0.96) duck(p, -90 * (1 - g) + 14, k.calm ? 0 : -Math.abs(Math.sin(t * 20)) * 4 * (1 - g), 0.72, w * 0.9, true, 0.6, false, -1); ctx.save(); ctx.translate(44, 0); ctx.rotate(-bow * 0.25); duck(p, 0, 0, 1.02, w, false, 1 - bow * 0.6, bow > 0.5); ctx.restore(); if (q > 0.96 && k.ink) { p.shape(circle(34, -10, 6, 5), C.yellow, w * 0.6); p.fill(circle(31, -11, 1.3), p.ink); seg(p, [14, -52, 10, -62], w * 0.7); seg(p, [24, -56, 24, -67], w * 0.7); seg(p, [34, -54, 39, -63], w * 0.7); } }
  k.end();
}
