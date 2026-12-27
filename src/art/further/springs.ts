// 64 springs. A pair of spring shoes left on the pavement. For 10 s every landing bounces once more by itself: each jump is now two.
// Two pictures. 'pair': the two shoes standing on their springs, 0.3 m long and 0.4 m high, bouncing on the spot out of step with each other, which is the tell. He walks into them and has them on.
// 'worn': ONE spring, for under one of his feet: origin at the pavement under the foot, `lift` metres from the pavement to his sole (the spring fills the gap), squash 0..1 as he lands. The game draws it under both feet.
import { type Base, type Ctx, C, clamp, F, type Pen, start, ticks } from './kit';

export interface SpringsState extends Base {
  mode?: 'pair' | 'worn';
  lift?: number;   // 'worn': metres under his sole, 0.16 if not said
  squash?: number; // 'worn': 0..1
}
export function spring(p: Pen, x: number, h: number, w: number): void { const q: number[] = [], n = 14; for (let i = 0; i <= n; i++) q.push(x + (i === 0 || i === n ? 0 : i % 2 ? 7 : -7), (-h * i) / n); p.line({ closed: false, p: q }, w * 0.95, p.halo > 0 ? undefined : '#6d7380'); }
export function draw(ctx: Ctx, s: SpringsState): void {
  const k = start(ctx, s, 373), { p, w, t } = k;
  if (s.mode === 'worn') { const h = Math.max(3, (s.lift ?? 0.16) * 100 * (1 - clamp(s.squash ?? 0) * 0.7)); spring(p, 0, h, w); F(p, '-9,0! 9,0! 9,3! -9,3! z', C.dark, w * 0.5, 0, -3); k.end(); return; }
  [0, 1].forEach((i) => { const b = k.calm ? 0.5 + i * 0.3 : Math.abs(Math.sin(t * 5 + i * 1.3)), h = 10 + b * 18, x = 16 + i * 34; spring(p, x, h, w); F(p, '-9,0! 9,0! 9,3! -9,3! z', C.dark, w * 0.5, x, -3); F(p, '-12,-12! -1,-13! 4,-7 14,-5 16,2! -13,2! z', C.green, w, x, -h - 2, i ? 0.06 : -0.06); F(p, '-13,2! 16,2! 16,6! -13,6! z', '#fff', w * 0.7, x, -h - 2, i ? 0.06 : -0.06); if (b < 0.15 && !k.calm) ticks(k, x, -2, 12, 5, 2, i ? -0.6 : -2.9, i ? -0.2 : -2.5, undefined, 0.7); });
  k.end();
}
