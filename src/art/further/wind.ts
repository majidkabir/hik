// 75 wind. Wind in the street. Headwind shortens his jumps, tailwind lengthens them: read the flags.
// Two pictures. 'flag', the tell: a pole 2.9 m tall on the houses' side with a long pennant and a striped windsock; they fly the way it blows and as hard: wind -1..1, minus is against him (it blows to the left). When it is about to turn (turn 0..1, over 0.45 s) sock and pennant hang dead and the cock on top spins.
// 'gust': the wind itself, over `len` metres of street: long pencil curls at three heights that travel with it, and what it carries along: leaves, a ticket. Only lines, nothing solid: lay it over the street. Draw it in both passes, or the lines are lost on a dark wall.
// Idle: nothing here is ever still. The pennant snaps, the sock breathes, the curls loop.
import { type Base, type Ctx, C, circle, clamp, F, hash, poly, seg, spline, start } from './kit';

export interface WindState extends Base {
  mode?: 'flag' | 'gust';
  wind?: number; // -1..1: minus blows against him
  turn?: number; // 'flag': 0..1 it is about to turn
  len?: number;  // 'gust': metres of street, 7
}
export function draw(ctx: Ctx, s: WindState): void {
  const k = start(ctx, s, 457), { p, w, t, c } = k, wind = clamp(s.wind ?? -1, -1, 1), d = wind < 0 ? -1 : 1, f = Math.abs(wind), T = k.calm ? 0.4 : t;
  if (s.mode === 'gust') {
    const L = (s.len ?? 7) * 100;
    for (let i = 0; i < 5; i++) { const sp = 260 + hash(i, 1) * 160, ph = (((T * sp * wind) / L + hash(i, 2)) % 1 + 1) % 1, x = ph * L, y = -45 - (i % 3) * 62 - hash(i, 3) * 20, n = 110 + hash(i, 4) * 70, r = 9 + hash(i, 5) * 6, q: number[][] = [[x - d * n, y + 3], [x - d * n * 0.5, y - 2], [x - d * 12, y]]; for (let j = 0; j <= 6; j++) { const a = -Math.PI / 2 + (j / 6) * Math.PI * 1.75; q.push([x + d * Math.cos(a) * r, y - r - Math.sin(a) * r]); } p.line(spline(q, false), w * 0.8, undefined, 0.3); if (i % 2 === 0) seg(p, [x - d * n * 0.9, y + 12, x - d * n * 0.55, y + 10, x - d * n * 0.3, y + 12], w * 0.6); }
    for (let i = 0; i < 4; i++) { const ph = (((T * 300 * wind) / L + hash(i, 8)) % 1 + 1) % 1, x = ph * L, y = -30 - hash(i, 9) * 150 + Math.sin(T * 6 + i) * 12; if (i === 3) { c.save(); c.translate(x, y); c.rotate(T * 5); p.shape(poly([-8, -5, 8, -5, 8, 5, -8, 5]), '#fff', w * 0.5); c.restore(); } else F(p, '-9,0 0,-5 9,0 0,5 z', [C.orange, C.leaf, C.sun][i], w * 0.6, x, y, T * 7 * d + i); }
    k.end(); return;
  }
  const turn = clamp(s.turn ?? 0), dead = Math.sin(turn * Math.PI), F0 = f * (1 - dead), X = 20, H = -290;
  seg(p, [X, 0, X + 1, -150, X, H], w * 1.5, C.steel); F(p, '-10,0! 10,0! 7,-8! -7,-8! z', C.dark, w * 0.7, X, 0);
  { const a = turn > 0 && !k.calm ? t * 26 : d > 0 ? 0 : Math.PI, cs = Math.cos(a); p.shape(spline([[X - 13 * cs, H - 14, 1], [X - 4 * cs, H - 24], [X + 6 * cs, H - 18], [X + 14 * cs, H - 22, 1], [X + 9 * cs, H - 9], [X - 6 * cs, H - 7]], true), C.sun, w * 0.7); seg(p, [X, H, X, H - 8], w); if (k.ink) p.fill(circle(X + 9 * cs, H - 18, 1.4), p.ink); } // the cock
  // the pennant: it droops by as much as the wind lacks
  { const n = 7, len = 150, top: number[][] = [[X, H + 14, 1]], bot: number[][] = []; for (let i = 1; i <= n; i++) { const u = i / n, x = X + d * len * u * (0.25 + F0 * 0.75), sag = (1 - F0) * u * u * 110, wv = Math.sin(T * 13 - u * 7) * (5 + 6 * F0) * u, y = H + 14 + sag + wv, h = 22 * (1 - u * 0.85); top.push([x, y]); bot.unshift([x, y + h]); } p.shape(spline([...top, ...bot, [X, H + 38, 1]], true), C.orange, w * 0.9); }
  // the sock
  { const y = -196, len = 86, n = 5, drop = 1 - F0, top: number[] = [], bot: number[] = []; for (let i = 0; i <= n; i++) { const u = i / n, x = X + d * (8 + len * u * (0.3 + 0.7 * F0)), yy = y + drop * u * u * 78 + Math.sin(T * 9 - u * 4) * 3 * F0, h = 17 - u * 9 + Math.sin(T * 5) * F0; top.push(x, yy - h); bot.unshift(x, yy + h); }
    p.shape({ closed: true, p: [...top, ...bot] }, '#fff', w * 0.9); if (k.ink) for (const i of [1, 3]) p.fill({ closed: true, p: [top[i * 2], top[i * 2 + 1], top[i * 2 + 2], top[i * 2 + 3], bot[(n - i - 1) * 2], bot[(n - i - 1) * 2 + 1], bot[(n - i) * 2], bot[(n - i) * 2 + 1]] }, C.orange); p.line({ closed: true, p: [...top, ...bot] }, w * 0.9); p.line(circle(X + d * 8, y, 3, 17), w); }
  if (turn > 0.2 && turn < 0.9 && k.ink) { seg(p, [X - 22, H - 30, X - 30, H - 38], w * 0.8); seg(p, [X + 22, H - 30, X + 30, H - 38], w * 0.8); }
  k.end();
}
