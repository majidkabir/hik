// 82 arcade. The arcade. He walks on its ceiling, and his hiccups throw him downwards: the same game, upside down.
// Size: `len` metres long (10). The ceiling is 3.0 m above the pavement, and from 2.4 m to len - 2.4 m its underside is his ground. He gets there on the pavement itself: over the first 2.4 m a strip of it lifts off, climbs, and turns over once, like a ribbon, so that he arrives with his feet on the ceiling still walking the same way; over the last 2.4 m it brings him down again. wayOf() gives his height and how far round he is.
// A loop was the other way to draw it, but a loop turns a man round: he would have walked the ceiling backwards.
// Under it the street goes on as usual, and minds: a man with his shopping looks up and points, a pigeon looks up, the shop has its shutter half down. Idle: the man's arm follows him along the ceiling (hikX), the pigeon turns its head, the ribbons tremble a hair.
// Tell: the ribbon, with a chalk arrow on it and footprints that go up it and on along the ceiling.
// Cheap: about 14 shapes a bay. Nothing has to move: keep the whole arcade as ONE PICTURE (calm), and draw only the man and the pigeon over it if they are wanted alive.
import { type Base, type Ctx, C, circle, clamp, F, poly, seg, smooth, spline, start } from './kit';
import { person } from './folk';

export interface ArcadeState extends Base {
  len?: number;  // metres, 10
  from?: number; to?: number; // metres: only what is between these is drawn (the rest is outside the picture)
  hikX?: number; // metres from the origin to him, for the man who points
}
/** Where he is, x metres from the origin: y metres up to his feet, and turn 1 (upright) .. -1 (feet on the ceiling): scale him by it. Outside the arcade: 0 and 1. */
export function wayOf(s: ArcadeState, x: number): { y: number; turn: number } { const L = s.len ?? 10, u = clamp(x < L / 2 ? x / 2.4 : (L - x) / 2.4); return x < 0 || x > L ? { y: 0, turn: 1 } : { y: 3 * smooth(u), turn: Math.cos(Math.PI * u) }; }
export function draw(ctx: Ctx, s: ArcadeState): void {
  const k = start(ctx, s, 499), { p, w, t } = k, L = (s.len ?? 10) * 100, stone = '#e9e6ef', hx = (s.hikX ?? (s.len ?? 10) * 0.42) * 100, n = Math.max(1, Math.round((L - 480) / 280)), bay = (L - 480) / n, a0 = (s.from ?? -9) * 100 - 40, a1 = (s.to ?? 999) * 100 + 40, out = (x0: number, x1: number): boolean => x1 < a0 || x0 > a1;
  // the back wall of the shops, between the pillars
  for (let i = 0; i < n; i++) { const x = 240 + i * bay + 34; if (out(x, x + bay)) continue; p.shape(poly([x, 0, x + bay - 68, 0, x + bay - 68, -150, x, -150]), i % 2 ? '#bfe6ff' : '#31466e', w * 0.8); if (i % 2 === 0) { p.shape(poly([x, -150, x + bay - 68, -150, x + bay - 68, -84, x, -84]), C.grey, w * 0.7); if (k.ink) for (const y of [-134, -118, -102]) seg(p, [x + 4, y, x + bay / 2 - 34, y + 1, x + bay - 72, y], w * 0.5, C.steel); } else if (k.ink) { seg(p, [x + 10, -138, x + 30, -138], w * 0.9, '#fff'); seg(p, [x + 10, -138, x + 10, -118], w * 0.9, '#fff'); }
    F(p, `0,0! ${bay - 56},0! ${bay - 62},22! 6,22! z`, [C.pink, C.sun, C.sky][i % 3], w * 0.8, x - 6, -176); }
  for (let i = 0; i <= n; i++) { const x = 240 + i * bay; if (out(x - 20, x + 20)) continue; p.shape(poly([x - 11, 0, x + 11, 0, x + 10, -292, x - 10, -292]), stone, w); F(p, '-18,0! 18,0! 13,14! -13,14! z', stone, w * 0.8, x, -302); F(p, '-15,0! 15,0! 13,-9! -13,-9! z', stone, w * 0.8, x, 0); }
  p.shape(poly([236, -300, L - 236, -300, L - 236, -326, 236, -326]), stone, w * 1.05); // the ceiling: its underside is where he walks
  if (k.ink) for (let x = 300, i = 0; x < L - 280; x += 46, i++) if (!out(x - 9, x + 9)) F(p, '-8,0 0,-4 8,0 0,4 z', C.dark, w * 0.3, x, -293 + (i % 2) * 6, 0.2); // footprints along it
  // the two ribbons of pavement, each with one turn in it
  for (const d of [1, -1]) { const x0 = d > 0 ? 0 : L; if (out(x0 - 240, x0 + 240)) continue; const top: number[] = [], bot: number[] = [], N = 18, tr = k.calm ? 0 : Math.sin(t * 9 + d) * 0.6;
    for (let i = 0; i <= N; i++) { const u = i / N, x = x0 + d * 240 * u, y = -300 * smooth(u) + Math.sin(u * Math.PI) * tr, h = 15 * Math.cos(Math.PI * u); top.push(x, y - 3 - h); bot.unshift(x, y + 3 + h); }
    const half = (a: number, b: number, col: string): void => { const q: number[] = []; for (let i = a; i <= b; i++) q.push(top[i * 2], top[i * 2 + 1]); for (let i = b; i >= a; i--) q.push(bot[(N - i) * 2], bot[(N - i) * 2 + 1]); p.shape({ closed: true, p: q }, col, w * 1.05); };
    half(0, N / 2, stone); half(N / 2, N, '#fff');
    if (k.ink) { seg(p, [x0 + d * 30, -10, x0 + d * 52, -14, x0 + d * 74, -24], w * 0.9, '#8d93a6'); seg(p, [x0 + d * 62, -28, x0 + d * 76, -25, x0 + d * 72, -11], w * 0.9, '#8d93a6'); for (const u of [0.28, 0.4, 0.72, 0.84, 0.95]) F(p, '-8,0 0,-4 8,0 0,4 z', C.dark, w * 0.3, x0 + d * 240 * u, -300 * smooth(u) + 6, d * -0.4); } }
  // the street below, minding
  { const X = clamp(hx + 60, 300, L - 300), aim = clamp((hx - X) / 200, -1, 1), g = person(k, X, { body: C.orange, skin: C.pale, top: 'cap', topCol: C.green, face: aim < 0 ? -1 : 1, eyes: 'wide', look: [0.3, -0.9], mouth: 'o', armF: [18 + Math.abs(aim) * 14, 172], armB: [-10, 84] });
    F(p, '-10,0! 10,0! 12,20! -12,20! z', C.straw, w * 0.7, g.bx, g.by + 2); seg(p, [g.fx, g.fy - 4, g.fx + aim * 4, g.fy - 14], w * 1.4, C.pale); }
  { const x = clamp(hx - 150, 290, L - 330), up = k.calm || Math.sin(t * 1.7) > -0.3; p.shape(spline([[x - 13, -6], [x - 2, -16], [x + 9, -14], [x + 12, -6], [x + 2, -1]], true), '#b8b3d6', w * 0.7); p.shape(circle(x + 12, up ? -19 : -15, 5), '#b8b3d6', w * 0.6); F(p, '0,-2! 6,0! 0,2! z', C.orange, w * 0.4, x + 16, up ? -22 : -14, up ? -0.9 : 0); if (k.ink) p.fill(circle(x + 13, up ? -20.5 : -16, 1.3), p.ink); }
  k.end();
}
