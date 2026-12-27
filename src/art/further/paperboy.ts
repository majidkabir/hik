// 47 paperboy. He overtakes from behind on a small bicycle and throws bundles of papers ahead, in a rhythm: hop in his beat.
// Size: boy and bicycle 1.3 m long and 1.3 m tall, riding to the right (the caller moves him). A bundle is 0.4 m wide and 0.22 m high: a small hop.
// Idle: he pedals standing up, whistling, the bag of papers bumps on his hip. Tell: his arm goes back with a bundle in it (wind 0..1) on the beat BEFORE the throw, and he always nods on the beat.
// mode 'bundle': one bundle alone, for the game to fly and to lay down: y metres up, spin, and landed 1..0 when it hits the pavement (it bounces once, the string holds).
import { type Base, type Ctx, C, circle, clamp, eye, F, limb, type Pen, seg, smooth, spline, start, ticks, wheel } from './kit';

export interface PaperboyState extends Base {
  mode?: 'boy' | 'bundle';
  wind?: number;   // 'boy': 0..1 the arm goes back; -1..0 it has thrown
  beat?: number;   // 'boy': 0..1 through one beat, for the nod
  y?: number; spin?: number; landed?: number; // 'bundle'
}
export function bundle(p: Pen, x: number, y: number, rot: number, w: number, z = 1): void { const c = p.ctx; c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z); F(p, '-20,-11! 20,-12! 21,10! -20,11! z', '#fff', w * 0.9); if (p.halo <= 0) { for (const q of [-6, -1, 4]) p.line({ closed: false, p: [-19, q, 0, q + 0.5, 20, q] }, w * 0.4, '#8d93a6'); p.line({ closed: false, p: [-4, -11, -3, 0, -4, 11] }, w * 0.9, C.red); p.line({ closed: false, p: [-20, 0, 0, 1, 21, 0] }, w * 0.9, C.red); } c.restore(); }
export function draw(ctx: Ctx, s: PaperboyState): void {
  const k = start(ctx, s, 269), { p, w, t, c } = k;
  if (s.mode === 'bundle') { const ld = clamp(s.landed ?? 0), hop = Math.abs(Math.sin((1 - ld) * 7)) * 12 * ld; bundle(p, 20, -(s.y ?? 0) * 100 - 11 - hop, s.spin ?? 0, w); if (ld > 0.6) { ticks(k, -4, -3, 3, 8, 2, -3.0, -2.4, undefined, 0.8); ticks(k, 44, -3, 3, 8, 2, -0.7, -0.1, undefined, 0.8); } k.end(); return; }
  const wind = s.wind ?? 0, back = smooth(Math.max(0, wind)), thru = smooth(Math.max(0, -wind)), turn = k.calm ? 0.5 : t * 18, ped = turn * 0.5, nod = Math.sin(clamp(s.beat ?? 0) * Math.PI) * 3, bx = 60, by = -26;
  const leg = (i: number): void => { const fx = bx + Math.cos(ped + i * Math.PI) * 10, fy = by + Math.sin(ped + i * Math.PI) * 10; limb(p, 58, -72, fx, fy - 3, -10, 5.6, i ? '#3a3550' : '#4a4563', w); F(p, '-6,-4! 5,-4 8,1! -6,1! z', '#fff', w * 0.6, fx, fy); };
  leg(1); wheel(k, 24, -22, 21, turn, '#fff', C.steel, 2); wheel(k, 104, -22, 21, turn, '#fff', C.steel, 2); if (k.ink) { p.line(circle(24, -22, 21), w * 1.4); p.line(circle(104, -22, 21), w * 1.4); }
  seg(p, [24, -22, 44, -50, bx, by], w * 1.5, C.sun); seg(p, [46, -54, 52, -40, bx, by], w * 1.5, C.sun); seg(p, [bx, by, 80, -44, 96, -60], w * 1.6, C.sun); seg(p, [46, -52, 72, -56, 96, -60], w * 1.5, C.sun); seg(p, [96, -62, 100, -42, 104, -22], w * 1.5, C.sun); seg(p, [96, -60, 94, -74, 88, -80], w * 1.3); seg(p, [82, -80, 88, -81, 96, -78], w * 1.4);
  // the bag, him standing on the pedals
  F(p, '-13,-12! 13,-13! 15,12! -14,13! z', C.straw, w * 0.9, 44, -78 + (k.calm ? 0 : Math.abs(Math.sin(turn * 0.5)) * 3), 0.1); if (k.ink) for (const q of [-6, 0, 6]) seg(p, [36 + q, -94, 37 + q, -88], w * 1.3, '#fff');
  p.shape(spline([[52, -112, 1], [68, -116], [76, -104], [70, -72, 1], [50, -70, 1], [48, -92]], true), C.red, w); if (k.ink) seg(p, [54, -108, 46, -88, 40, -72], w * 0.9, C.wood);
  leg(0); limb(p, 68, -106, 88, -82, 6, 5, C.red, w); p.shape(circle(89, -81, 3.8), C.pale, w * 0.6);
  { const ax = 50 - back * 26 + thru * 46, ay = -112 - back * 16 - thru * 14; limb(p, 56, -108, ax, ay, back * 8 - thru * 6, 5, C.red, w); p.shape(circle(ax, ay, 4), C.pale, w * 0.6); if (back > 0.3) bundle(p, ax - 6, ay - 10, -0.5, w, 0.8); if (thru > 0.3) ticks(k, ax + 12, ay - 4, 4, 9, 3, -0.7, 0.3, undefined, 0.8); }
  const hx = 70, hy = -128 + nod; p.shape(circle(hx, hy, 12), C.pale, w); F(p, '-12,-3 -8,-12 4,-14 12,-6! 24,-4! 24,-1! -12,0! z', C.blue, w * 0.8, hx, hy - 2); eye(p, hx + 5, hy + 1, 3.4, w * 0.7, 0.7, 0); if (k.ink) { p.line(circle(hx + 11, hy + 7, 2), w * 0.6); for (const d of [-3, 2]) p.fill(circle(hx + d, hy + 5, 1), '#c98a5a'); }
  void c; void eye;
  k.end();
}
