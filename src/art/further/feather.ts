// 60 feather. A pillow fight in an upstairs window. A feather comes down and tickles him: his hiccups come in threes, small. Three little hops.
// Two pictures. 'window': the window (0.9 m wide, its sill 1.9 m up, over his hat), two pillows going at each other, feathers coming out of the burst one and down to the pavement. Idle: the fight never stops; now and then one fighter's face appears, laughing. Tell: feathers in the air between him and the window.
// 'feather': the one that finds him. Origin on the pavement, `y` metres up; it rocks down like a boat. tickle 0..1: it is at his nose, curled, and three small marks show what it does to him.
import { type Base, type Ctx, C, circle, clamp, F, hash, type Pen, seg, shut, spline, start } from './kit';

export interface FeatherState extends Base {
  mode?: 'window' | 'feather';
  h?: number;      // 'window': metres up to the sill, 1.9
  y?: number;      // 'feather': metres up
  tickle?: number; // 'feather': 0..1
}
export function feather(p: Pen, x: number, y: number, rot: number, z: number, w: number): void { const c = p.ctx; c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z); p.shape(spline([[-14, 0, 1], [-6, -6], [6, -6], [15, -1, 1], [6, 5], [-6, 5]], true), '#fff', w * 0.7 / z); if (p.halo <= 0) { p.line({ closed: false, p: [-18, 1, 0, 0, 14, -1] }, w * 0.5 / z); p.line({ closed: false, p: [-2, -5, 1, 0, -2, 4] }, w * 0.4 / z); } c.restore(); }
export function draw(ctx: Ctx, s: FeatherState): void {
  const k = start(ctx, s, 349), { p, w, t, c } = k;
  if (s.mode === 'feather') { const tk = clamp(s.tickle ?? 0), Y = -(s.y ?? 1) * 100, a = k.calm ? 0.3 : Math.sin(t * 3) * 0.6 * (1 - tk) + tk * Math.sin(t * 30) * 0.3; feather(p, (k.calm ? 0 : Math.sin(t * 3) * 14) * (1 - tk), Y, a, 1.25, w); if (tk > 0.3) for (const i of [0, 1, 2]) seg(p, [-16 - i * 9, Y - 12 - i * 3, -20 - i * 9, Y - 18 - i * 3, -17 - i * 9, Y - 24 - i * 3], w * 0.8); k.end(); return; }
  const Y = -(s.h ?? 1.9) * 100, a = k.calm ? 0.6 : Math.sin(t * 7);
  F(p, '0,0! 90,-1! 89,-84! 1,-85! z', '#fff3cf', w, 0, Y); F(p, '-9,0! 99,-1! 100,8! -10,9! z', '#fff', w, 0, Y);
  if (!k.calm && Math.sin(t * 1.1) > 0.5) { p.shape(circle(24, Y - 30, 12), C.tan, w * 0.8); shut(p, 20, Y - 32, 3, w, true); shut(p, 29, Y - 32, 3, w, true); p.shape(circle(24, Y - 24, 4, 3), '#5c0a2c', w * 0.5); } // one of them, laughing
  for (const d of [-1, 1]) { c.save(); c.translate(45 + d * 30, Y - 22); c.rotate(d * (0.5 + a * 0.5 * d)); seg(p, [0, 0, -d * 6, -16, -d * 10, -30], w * 1.6, d > 0 ? C.pale : C.tan); p.shape(spline([[-d * 26, -62], [-d * 2, -66], [d * 8, -46], [-d * 2, -28], [-d * 26, -32], [-d * 32, -46]], true), d > 0 ? C.pink : '#fff', w); c.restore(); }
  for (let i = 0; i < 7; i++) { const f = ((k.calm ? 0.4 : t * 0.22) + hash(i, 3)) % 1, x = 30 - f * 150 * hash(i, 4) + Math.sin(f * 14 + i) * 14, y = Y - 56 + f * (-Y + 40); if (y < -4) feather(p, x, y, f * 9 + i, 0.8, w); }
  k.end();
}
