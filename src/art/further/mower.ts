// 26 mower. A robot lawn-mower that drives off its lawn, across the pavement and back in again. Pass while it is on the grass.
// Size: 0.6 m wide, its shell 0.28 m high, the lamp on its aerial at 0.5 m (a small hop if he is too late). The strip of lawn edge it lives on is 1.1 m wide.
// It moves in depth, so `out` 0..1 is how far it is out on the pavement: 0 small and half in the grass, 1 full size on the pavement (solid from about 0.5).
// Idle (on the grass): it mows a little to the left and right, grass flies. Tell: blink 0..1, the lamp on its aerial flashes and it turns its eyes to the pavement, 0.45 s before it comes. Driving back in we see its back.
import { type Base, type Ctx, C, circle, clamp, eye, F, lerp, seg, smooth, start, ticks } from './kit';

export interface MowerState extends Base {
  out?: number;   // 0..1 on the grass .. on the pavement
  back?: boolean; // it is driving in again: we see its back
  blink?: number; // 0..1 the lamp flashes: it is about to come out
}
export function draw(ctx: Ctx, s: MowerState): void {
  const k = start(ctx, s, 157), { p, w, t, c } = k, out = smooth(s.out ?? 0), bl = clamp(s.blink ?? 0), on = bl > 0 && (k.calm || Math.sin(t * 22) > 0), mow = out < 0.1 && !bl && !k.calm ? Math.sin(t * 1.3) * 16 : 0;
  // the edge of the lawn: mown on one side
  const grass = (x0: number, x1: number, h: number): void => { const q: number[] = []; for (let x = x0; x <= x1; x += 6) q.push(x, -1, x + 3, -h - ((x * 7) % 5)); q.push(x1 + 3, -1); p.shape({ closed: true, p: q }, C.leaf, w * 0.6); };
  grass(0, 106, 13);
  const rear = bl > 0 && out < 0.3 ? (k.calm ? 1 : Math.abs(Math.sin(t * 11))) : 0, K = lerp(0.7, 1, out) * (1 + rear * 0.1), x = 55 + mow, y = lerp(-9, 7, out) - rear * 5, bump = k.calm ? 0 : Math.sin(t * 31) * 0.6;
  c.save(); c.translate(x, y + bump); c.scale(K, K);
  // aerial and lamp
  seg(p, [18, -24, 20, -38, 21, -46], w * 0.9); p.shape(circle(21, -50, on ? 7 : 4.6), on ? C.sun : '#fff', w * 0.7); if (on) ticks(k, 21, -50, 11, 11, 6, -3.3, 0.2, undefined, 1);
  for (const d of [-1, 1]) F(p, '-6,-13! 6,-13! 6,0! -6,0! z', C.dark, w * 0.9, d * 27, 0); // wheels
  p.shape({ closed: true, p: [-30, -6, -30, -18, -22, -27, 0, -30, 22, -27, 30, -18, 30, -6, 0, -4] }, C.orange, w * 1.05);
  if (s.back) { F(p, '-12,-22! 12,-22! 10,-12! -10,-12! z', C.dark, w * 0.7); for (const d of [-1, 1]) p.shape(circle(d * 21, -14, 3), '#ffe14d', w * 0.5); if (k.ink) seg(p, [-6, -17, 6, -17], w * 0.6, '#fff'); }
  else { const lx = bl > 0 ? 0 : -k.look * 0.6, ly = out > 0.3 || bl > 0 ? 0.7 : 0.1; eye(p, -11, -17, 5.6, w * 0.8, lx, ly); eye(p, 11, -17, 5.6, w * 0.8, lx, ly); if (k.ink) { seg(p, [-17, -25, -6, -23], w * 0.8); seg(p, [6, -23, 17, -25], w * 0.8); } F(p, '-9,-9! 9,-9! 7,-5! -7,-5! z', C.dark, w * 0.6); if (k.ink) for (const q of [-4, 0, 4]) seg(p, [q, -9, q, -5], w * 0.4, '#fff'); }
  c.restore();
  if (out < 0.5) { grass(Math.max(0, x - 38), Math.min(104, x + 34), lerp(11, 0, out * 2)); if (k.ink && !k.calm && !bl) for (let i = 0; i < 5; i++) { const f = (t * 2.4 + i / 5) % 1, d = i % 2 ? 1 : -1; seg(p, [x + d * (26 + f * 20), -14 - Math.sin(f * 3) * 20, x + d * (30 + f * 22), -17 - Math.sin(f * 3) * 20], w * 0.9, C.leaf); } } // the grass it stands in, and what it throws about
  if (out > 0.3 && out < 0.95) for (const d of [-1, 1]) seg(p, [x + d * 36, y - 22, x + d * 44, y - 15, x + d * 36, y - 8], w * 0.7);
  k.end();
}
