// People of the street, for the things from 66 on: one way of drawing somebody who is not Hik, so that a guest, a runner and a shopkeeper are the same kind of person.
// Like the removal men of sofa.ts: noodle legs, a body in one colour, a round head. Drawn facing right; `face: -1` turns them round. Feet at (x, 0); 170 cm tall if `h` is not said.
// What they hold is drawn by the caller, at the hands that person() gives back (in the caller's own centimetres).
import { type Kit, C, circle, eye, F, limb, seg, shut, spline } from './kit';

export interface Who {
  h?: number;                 // cm to the top of the head, 170
  body: string; skin?: string; legs?: string; shoe?: string;
  face?: 1 | -1;
  walk?: number;              // phase of the walk in radians; not said: stands
  run?: boolean;              // knees up, longer steps
  bust?: boolean;             // no legs: sits behind something
  long?: boolean;             // a dress or a coat, down to the shins
  fat?: number;               // 1 is usual
  lean?: number;              // radians, forward is positive
  hair?: string; top?: '' | 'hair' | 'bun' | 'cap' | 'tall' | 'chef' | 'veil' | 'band' | 'beret' | 'bald';
  topCol?: string;
  eyes?: 'open' | 'shut' | 'glad' | 'wide'; look?: [number, number];
  mouth?: 'flat' | 'smile' | 'o' | 'frown' | 'none';
  armF?: [number, number];    // the near hand: cm forward of the middle and cm up from the pavement (at 170 cm). Not said: it hangs
  armB?: [number, number];    // the far hand, drawn behind the body
  nod?: number;               // cm the head comes down
}
export interface Got { hx: number; hy: number; fx: number; fy: number; bx: number; by: number; z: number }

export function person(k: Kit, x: number, o: Who): Got {
  const { p, c } = k, z = (o.h ?? 170) / 170, w = k.w / Math.max(z, 0.62), d = o.face ?? 1, a = o.walk, skin = o.skin ?? C.pale, fat = o.fat ?? 1, run = !!o.run;
  const up = a === undefined ? 0 : Math.abs(Math.cos(a)) * (run ? 4 : 2.5), hip = -78 - up, sh = hip - 50, hy = sh - 16 + (o.nod ?? 0), W = 15 * fat, legs = o.legs ?? C.dark;
  const F0 = o.armF ?? [4, 84 + up], B0 = o.armB ?? [-2, 84 + up];
  c.save(); c.translate(x, 0); c.scale(z * d, z);
  const tip = (): void => { c.save(); if (o.lean) { c.translate(0, hip); c.rotate(o.lean); c.translate(0, -hip); } }; // only what is above the hips leans
  const arm = (h: [number, number], sx: number, bend: number): void => { limb(p, sx, sh + 7, h[0], -h[1], bend, 6.5, o.body, w); p.shape(circle(h[0], -h[1], 4.8), skin, w * 0.7); };
  tip(); arm(B0, 9, -6); c.restore();
  if (!o.bust) for (const q of [Math.PI, 0]) {
    const ph = (a ?? 0) + q, f = a === undefined ? (q ? -0.45 : 0.45) : Math.sin(ph), l = a === undefined ? 0 : Math.max(0, Math.cos(ph)), fx = f * (run ? 34 : 16), fy = -7 - l * (run ? 26 : 9);
    limb(p, f * 3, hip + 2, fx, fy, run ? 12 + l * 10 : 6, 8, legs, w); F(p, '-8,-6! 4,-7 11,-1 12,3! -8,3! z', o.shoe ?? '#3a3550', w * 0.8, fx, fy + 4, -l * (run ? 0.6 : 0.3));
  }
  tip();
  if (o.long) p.shape(spline([[-W + 1, sh, 1], [W - 1, sh, 1], [W + 2, hip], [W + 7, -26, 1], [-W - 7, -26, 1], [-W - 2, hip]], true), o.body, w);
  else p.shape(spline([[-W + 1, sh, 1], [W - 1, sh, 1], [W + 1, hip - 20], [W, hip + 6, 1], [-W, hip + 6, 1], [-W - 1, hip - 20]], true), o.body, w);
  // the head
  const top = o.top ?? 'hair', hair = o.hair ?? '#3a3550', tc = o.topCol ?? C.blue;
  if (top === 'bun') p.shape(circle(-12, hy - 9, 6.5), hair, w * 0.7); if (top === 'veil') p.shape(spline([[-4, hy - 14, 1], [-16, hy - 6], [-22, hy + 26], [-26, hy + 62, 1], [-8, hy + 56], [-6, hy + 10, 1]], true), '#fff', w * 0.8);
  p.shape(circle(1, hy, 13, 13.6), skin, w);
  if (top === 'hair' || top === 'bun' || top === 'veil') F(p, '-13,-2 -11,-12 0,-16 11,-13 13,-5 4,-9 -6,-8 z', hair, w * 0.7, 1, hy);
  else if (top === 'cap') F(p, '-13,-5 -8,-15 4,-17 13,-11 12,-4! 24,-3! 24,0! -13,-1! z', tc, w * 0.8, 1, hy - 2);
  else if (top === 'tall') { F(p, '-10,-8! -11,-34! 11,-34! 10,-8! z', tc, w * 0.8, 1, hy); F(p, '-18,-8! 18,-8! 18,-4! -18,-4! z', tc, w * 0.7, 1, hy); }
  else if (top === 'chef') { F(p, '-10,-8! -10,-20 -17,-26 -12,-36 0,-38 12,-36 17,-26 10,-20 10,-8! z', '#fff', w * 0.8, 1, hy); }
  else if (top === 'band') { F(p, '-13,-2 -11,-12 0,-16 11,-13 13,-5 4,-9 -6,-8 z', hair, w * 0.7, 1, hy); F(p, '-13,-8! 13,-9! 13,-4! -13,-3! z', tc, w * 0.6, 1, hy); }
  else if (top === 'beret') { F(p, '-15,-7 -10,-17 4,-19 15,-12 12,-6 -4,-9 z', tc, w * 0.8, 1, hy); if (k.ink) seg(p, [1, hy - 18, 2, hy - 23], w * 0.8); }
  const [lx, ly] = o.look ?? [0.7, 0], e = o.eyes ?? 'open';
  if (e === 'shut' || e === 'glad') { shut(p, 3, hy, 3, w, e === 'glad'); shut(p, 10, hy, 2.8, w, e === 'glad'); } else { const r = e === 'wide' ? 4.6 : 3.5; eye(p, 3, hy, r, w * 0.7, lx, ly); eye(p, 10.5, hy, r * 0.92, w * 0.7, lx, ly); }
  const m = o.mouth ?? 'flat';
  if (m === 'o') p.shape(circle(7, hy + 8, 2.6, 3.2), '#5c0a2c', w * 0.5); else if (k.ink && m !== 'none') seg(p, m === 'smile' ? [3, hy + 7, 7, hy + 9.5, 11, hy + 7] : m === 'frown' ? [3, hy + 9, 7, hy + 7.5, 11, hy + 9] : [4, hy + 8, 10, hy + 8.4], w * 0.7);
  arm(F0, -8, 6);
  c.restore(); c.restore();
  return { hx: x + d * z, hy: hy * z, fx: x + d * F0[0] * z, fy: -F0[1] * z, bx: x + d * B0[0] * z, by: -B0[1] * z, z };
}
