// 95 eraser. The eraser. It rubs the street out from behind. Do not stumble.
// It works to the right, so the origin is its LEADING edge on the pavement, and what is left of it is gone: bare paper, `gone` metres wide (3) and `h` metres tall (4.2), with what an eraser leaves behind: grey smears, the ghost of the pavement line where it would not come out, and crumbs.
// The eraser: a big two-coloured one, pink end and blue end with a white band, worn round at the corner that does the work; 1.0 m wide, 2.1 m tall, held at a slant by two fingers that are just seen at the top. It rubs: to and fro a hand's width, three times a second, and crumbs roll off its foot. Tell: the white, which eats the street from the left, and its rag of an edge.
// near 0..1: it is close behind him: it rubs faster and leans in. got 0..1: it has him: one long stroke forward, flat (he is the caller's to rub out).
import { type Base, type Ctx, C, circle, clamp, hash, poly, seg, smooth, spline, start, ticks } from './kit';

export interface EraserState extends Base {
  gone?: number; // metres of bare paper behind it, 3
  h?: number;    // metres the paper reaches up, 4.2
  near?: number; // 0..1
  got?: number;  // 0..1
}
const PAPER = '#fdfdf8';
export function draw(ctx: Ctx, s: EraserState): void {
  const k = start(ctx, s, 593), { p, w, t, c } = k, G = (s.gone ?? 3) * 100, H = (s.h ?? 4.2) * 100, near = clamp(s.near ?? 0), got = smooth(s.got ?? 0), T = k.calm ? 0.35 : t, rub = Math.sin(T * (19 + near * 14)) * (13 + near * 6) * (1 - got), lean = 0.3 + near * 0.1 + got * 0.9 + rub * 0.004;
  if (k.ink) {
    c.fillStyle = PAPER; c.fillRect(-G - 60, -H, G + 22, H + 70);
    { const q: number[] = [-40, -H]; for (let y = -H, i = 0; y <= 70; y += 26, i++) q.push(-34 + hash(i, 3) * 62 + (i % 2) * 14, y); q.push(-40, 70); c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.closePath(); c.fill(); } // the rag of its edge
    c.globalAlpha = 0.5; for (let i = 0; i < 9; i++) { const x = -40 - hash(i, 1) * (G - 60), y = -30 - hash(i, 2) * (H - 80), l = 50 + hash(i, 4) * 70; p.line({ closed: false, p: [x - l, y + l * 0.5, x - l * 0.3, y + l * 0.12, x + l * 0.4, y - l * 0.3] }, w * 2.6, '#d5d7e0', 0.2); } c.globalAlpha = 1;
    for (let x = -G + 10; x < -50; x += 64) seg(p, [x, -1, x + 14, -1.5, x + 26, -1], w * 0.6, '#b9bccb'); // the line of the pavement would not quite come out
    for (let i = 0; i < 14; i++) { const x = -20 - hash(i, 6) * Math.min(G - 40, 260), y = 4 + hash(i, 7) * 26, a = hash(i, 8) * 3; p.line({ closed: false, p: [x - Math.cos(a) * 5, y - Math.sin(a) * 2, x, y + 1, x + Math.cos(a) * 5, y + Math.sin(a) * 2] }, w * 1.3, i % 3 ? '#ff8ab3' : '#8d93a6'); }
  }
  c.save(); c.translate(-6 + rub + got * 60, 0); c.rotate(lean);
  p.shape(spline([[-96, -6, 1], [-100, -210, 1], [-6, -210, 1], [0, -40], [-6, -14], [-26, 0], [-70, 2]], true), C.pink, w * 1.2);
  p.shape(poly([-99, -128, -4, -128, -5, -210, -100, -210]), C.sky, w * 1.1); p.shape(poly([-99, -112, -3, -112, -4, -130, -99, -130]), '#fff', w * 0.9);
  if (k.ink) { seg(p, [-84, -30, -82, -70, -84, -100], w * 0.9, '#ffc2d8'); for (const y of [-150, -170, -190]) seg(p, [-80, y, -52, y - 1, -24, y], w * 0.7, '#fff'); }
  for (const x of [-78, -34]) p.shape(spline([[x - 16, -196, 1], [x - 18, -226], [x, -238], [x + 18, -226], [x + 16, -196, 1]], true), '#ffd2b0', w); // two fingertips
  c.restore();
  if (k.ink && !k.calm) for (let i = 0; i < 3; i++) { const f = (t * 3 + i / 3) % 1; p.fill(circle(6 + f * (30 + near * 30), -4 - Math.sin(f * Math.PI) * (14 + near * 10), 2.6), '#ff8ab3'); }
  if (near > 0.5 || got > 0.2) ticks(k, 26 + got * 60, -40, 6, 11, 3, -0.7, 0.4, undefined, 1);
  k.end();
}
