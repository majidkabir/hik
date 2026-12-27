// 90 queue. The queue at the bakery: six people in a line. Joining it slows him; a hiccup jumps the queue, and they tut. One long hiccup over all six.
// This draws ONE of them (n 0..5, counted from the back of the queue, where he arrives) or the baker's door they are waiting for (n: 'door'). The game stands them 0.6 m apart. They face right, their backs to him. Each is 0.5 m wide; nobody is taller than 1.6 m, so that one long hiccup can clear them:
// 0 a man behind his newspaper (1.6 m), 1 a granny with a bag on wheels (1.3 m), 2 a child with a lolly (1.05 m), 3 a woman with headphones, nodding (1.5 m), 4 a thin man in a small hat with his bread money held out ready (1.6 m), 5 the one at the front, who looks at his watch (1.45 m).
// Idle: each waits in his own way; every few seconds the whole queue takes one small step (step 0..1: give it to all six, they go one after the other by n). Tell: they are a wall of backs with one height missing, the child's.
// tut 0..1: he came over their heads: they turn round to him, one eyebrow, and tut (three short lines at each mouth). join 0..1: he stands behind them: number 0 lowers the paper and looks at him over it.
// The door: 0.9 m wide, 2.4 m tall, on the houses' side, a pretzel on a bracket over it; open 0..1 lets one out with a loaf under his arm, and the smell (three curls).
import { type Base, type Ctx, C, circle, clamp, F, poly, seg, smooth, spline, start, ticks, wheel } from './kit';
import { person, type Who } from './folk';

export interface QueueState extends Base {
  n?: 0 | 1 | 2 | 3 | 4 | 5 | 'door';
  step?: number; // 0..1 the queue moves up one place
  tut?: number;  // 0..1 they turn and tut
  join?: number; // 0..1 he has joined at the back
  open?: number; // the door: 0..1
}
const WHO: Who[] = [
  { h: 160, body: C.dark, skin: C.pale, top: 'bald' }, { h: 130, body: C.violet, skin: C.pale, top: 'bun', hair: '#e9e6ef', long: true, fat: 1.15 }, { h: 105, body: C.sun, skin: C.brown, top: 'cap', topCol: C.red, legs: C.blue },
  { h: 150, body: C.teal, skin: C.tan, top: 'hair', legs: C.plum }, { h: 152, body: C.straw, skin: C.pale, top: 'tall', topCol: C.green, fat: 0.8, legs: C.brown }, { h: 145, body: C.orange, skin: C.brown, top: 'hair', fat: 1.2, legs: C.dark },
];
export function draw(ctx: Ctx, s: QueueState): void {
  const k = start(ctx, s, 563), { p, w, t, c } = k, n = s.n ?? 0, T = k.calm ? 0.4 : t;
  if (n === 'door') { const op = smooth(s.open ?? 0);
    p.shape(poly([6, 0, 84, 0, 84, -214, 6, -214]), '#fff3cf', w); p.shape(poly([0, -214, 90, -214, 86, -238, 4, -238]), C.pink, w * 0.9);
    if (op > 0.3) { c.save(); c.beginPath(); c.rect(6, -214, 78, 214); c.clip(); const g = person(k, 40 + op * 6, { h: 150, body: '#fff', skin: C.tan, top: 'chef', face: -1, eyes: 'glad', mouth: 'smile', armF: [16, 96], armB: [-4, 86] }); F(p, '-20,-6 0,-9 20,-6 20,5 0,8 -20,5 z', C.straw, w * 0.7, g.fx - 4, g.fy - 4, -0.3); c.restore(); }
    const kx = Math.cos(op * 1.4); p.shape(poly([84, 0, 84, -214, 84 - 78 * kx, -214 - (1 - kx) * 8, 84 - 78 * kx, (1 - kx) * 10]), C.leaf, w); if (kx > 0.5) { p.shape(poly([84 - 64 * kx, -196, 84 - 14 * kx, -196, 84 - 14 * kx, -110, 84 - 64 * kx, -110]), '#bfe6ff', w * 0.7); p.shape(circle(84 - 70 * kx, -100, 3.4), C.sun, w * 0.5); }
    seg(p, [84, -224, 110, -232, 126, -230], w, C.dark); { const sw = k.calm ? 0 : Math.sin(t * 2) * 0.1; c.save(); c.translate(122, -230); c.rotate(sw); seg(p, [0, 0, 0, 12], w * 0.6); p.line(spline([[-12, 34], [-16, 18], [-4, 12], [6, 20], [-8, 34], [6, 38], [16, 28], [12, 16], [0, 12]], false), w * 2.2, C.straw); c.restore(); } // the pretzel
    if (k.ink && (op > 0.3 || !k.calm)) for (let i = 0; i < 3; i++) { const f = (T * 0.4 + i / 3) % 1, x = 30 - f * 50 - i * 6, y = -120 - f * 50; p.line(spline([[x + 14, y + 12], [x + 4, y + 6], [x + 10, y - 2], [x, y - 8]], false), w * 0.7, undefined, 0.3); }
    k.end(); return; }
  const tut = smooth(s.tut ?? 0), join = smooth(s.join ?? 0), st = clamp((s.step ?? 0) * 2.2 - (5 - n) * 0.2), walk = st > 0 && st < 1 ? st * Math.PI : undefined, turned = tut > 0.4 || (n === 0 && join > 0.5), d = turned ? -1 : 1, X = 26, q = WHO[n];
  const nod = n === 3 && !turned && !k.calm ? Math.abs(Math.sin(t * 5)) * 3 : 0, tap = n === 5 && !k.calm && !turned && Math.sin(t * 6) > 0 ? 0.25 : 0;
  if (n === 1) { const bx = X + (turned ? -26 : 26); p.shape(poly([bx - 11, -10, bx + 11, -10, bx + 12, -52, bx - 12, -52]), C.red, w * 0.9); seg(p, [bx + (turned ? 10 : -10), -52, bx + (turned ? 14 : -14), -72], w * 0.9); wheel(k, bx, -7, 7, st * 4, C.dark, '#fff', 1); if (k.ink) for (const y of [-22, -34]) seg(p, [bx - 10, y, bx + 10, y - 1], w * 0.6, '#fff'); }
  const arms: Partial<Who> = n === 0 ? { armF: [16, 118 - join * 22], armB: [22, 116 - join * 22] } : n === 2 ? { armF: [14, 112] } : n === 4 ? { armF: [22, 96] } : n === 5 ? { armF: [12, 108], armB: [-10, 80] } : {};
  const g = person(k, X, { ...q, ...arms, face: d, walk, lean: tap * 0.1, nod, eyes: turned ? 'open' : n === 3 ? 'shut' : 'open', look: turned ? [0.8, -0.4] : n === 5 ? [0.3, 0.8] : [0.7, 0.2], mouth: tut > 0.4 ? 'frown' : n === 3 ? 'smile' : 'flat' });
  if (n === 0) { const y = g.fy - 6; p.shape(poly([g.fx - d * 4, y - 26, g.fx + d * 26, y - 28, g.fx + d * 26, y + 14, g.fx - d * 4, y + 16]), '#fff', w * 0.8); if (k.ink) for (const yy of [-18, -9, 0, 8]) seg(p, [g.fx, y + yy, g.fx + d * 22, y + yy - 1], w * 0.45, C.steel); }
  if (n === 2) { seg(p, [g.fx, g.fy, g.fx + d * 2, g.fy - 14], w * 0.7, '#fff'); p.shape(circle(g.fx + d * 2, g.fy - 20, 7), C.pink, w * 0.6); if (k.ink) p.line({ closed: false, p: [g.fx + d * 2 - 3, g.fy - 20, g.fx + d * 2, g.fy - 23, g.fx + d * 2 + 3, g.fy - 20, g.fx + d * 2, g.fy - 18] }, w * 0.45, '#fff'); }
  if (n === 3 && k.ink) { p.line({ closed: false, p: [g.hx - 11 * g.z, g.hy + 2, g.hx - 9 * g.z, g.hy - 14 * g.z, g.hx + 8 * g.z, g.hy - 14 * g.z, g.hx + 11 * g.z, g.hy + 2] }, w * 1.1, C.dark); p.shape(circle(g.hx - d * 9, g.hy + 3, 4.6, 6), C.pink, w * 0.5); }
  if (n === 4) p.shape(circle(g.fx + d * 2, g.fy - 6, 4), C.sun, w * 0.5);
  if (n === 5) p.shape(circle(g.fx - d * 2, g.fy + 5, 3.6), C.sun, w * 0.5);
  if (tut > 0.4) ticks(k, g.hx - 16 * g.z, g.hy + 8 * g.z, 4, 6, 3, 2.6, 3.7, undefined, 0.8);
  if (n === 0 && join > 0.5 && tut <= 0.4) ticks(k, g.hx - 6, g.hy - 24, 5, 7, 2, -2.2, -1.5, undefined, 0.8);
  k.end();
}
