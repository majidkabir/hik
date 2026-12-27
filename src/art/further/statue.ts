// 91 statue. A statue of himself, in the middle of the pavement. Pigeons sit on it. It grows 10 cm for every further 1000 m of his record. Hop it.
// He is the Hik of ../hik.ts (as otherhik.ts takes him), half size, in bronze gone green: chin up, one arm out towards home, the other hand on his hip, no mug. Size: 0.7 m wide; `h` metres tall in all (1.0 if not said): the figure is always 0.66 m, the stone under him is the rest, so the stone is what grows. A brass plate on the stone has two lines of writing nobody reads, and a number of small stars: one for each 1000 m (stars).
// Idle: two pigeons, one on the hat and one on the arm that points; the one on the hat turns round now and then; both look at him as he comes. Tell: it is him, and it is the only green thing that does not move.
// scare 0..1: he hops it: the pigeons go up, wings out, and come down again on the same places when it is 0. proud 0..1: he has cleared it: the statue's chin is a little higher than it was. Nobody will ever be able to prove it.
import { type Base, type Ctx, C, circle, clamp, F, type Kit, poly, seg, smooth, start, ticks } from './kit';
import { drawHik, stand } from '../hik';

export interface StatueState extends Base {
  h?: number;     // metres tall in all, 1.0
  stars?: number; // 0..6 on the plate
  scare?: number; // 0..1 the pigeons are up
  proud?: number; // 0..1
}
function pigeon(k: Kit, x: number, y: number, dir: number, up: number, look: number): void {
  const { p, w, c } = k; c.save(); c.translate(x, y - up * 34); c.scale(dir, 1);
  if (up > 0.1) { const fl = k.calm ? 0.6 : Math.sin(k.t * 30 + x); F(p, '0,0 -8,-16 -20,-14 -10,-2 z', '#b8b3d6', w * 0.6, -2, -9, fl * 0.5); F(p, '0,0 6,-17 18,-16 10,-3 z', '#b8b3d6', w * 0.6, 0, -9, -fl * 0.5); }
  p.shape({ closed: true, p: [-13, -6, -2, -15, 9, -13, 12, -6, 2, -1, -15, -2] }, '#b8b3d6', w * 0.7); p.shape(circle(11, -15 - look * 2, 5), '#b8b3d6', w * 0.6); F(p, '0,-2! 6,0! 0,2! z', C.orange, w * 0.4, 15, -14 - look * 2); if (k.ink) p.fill(circle(12, -16 - look * 2, 1.3), p.ink);
  c.restore();
}
export function draw(ctx: Ctx, s: StatueState): void {
  const k = start(ctx, s, 569), { p, w, t, c } = k, H = Math.max(0.8, s.h ?? 1) * 100, base = H - 66, scare = smooth(s.scare ?? 0), proud = smooth(s.proud ?? 0), stars = Math.round(clamp(s.stars ?? 1, 0, 6)), stone = '#e9e6ef', X = 35;
  p.shape(poly([4, 0, 66, 0, 62, -base + 8, 8, -base + 8]), stone, w * 1.05); p.shape(poly([2, -base + 8, 68, -base + 8, 68, -base, 2, -base]), stone, w); F(p, '0,0! 70,0! 70,-7! 0,-7! z', stone, w * 0.9);
  if (base > 26) { const y = -Math.min(base - 6, 16 + (base - 26) * 0.5) - 6; p.shape(poly([16, y, 54, y, 54, y + 17, 16, y + 17]), C.sun, w * 0.6); if (k.ink) { seg(p, [20, y + 5, 50, y + 5], w * 0.45); seg(p, [20, y + 9, 42, y + 9], w * 0.45); for (let i = 0; i < stars; i++) p.fill(circle(21 + i * 5.6, y + 13.5, 1.5), p.ink); } }
  // the man himself, in bronze
  const o = stand(); o.noMug = true; o.handR = [36, 24]; o.elbowR = 3; o.handL = [-13, -18]; o.elbowL = -15; o.eyes = 'proud'; o.mouth = 'smug'; o.lookX = 0.8; o.lookY = -0.3 - proud * 0.4; o.lean = -0.05 - proud * 0.05; o.hat = [0, 0, 0.16]; o.footL = [-11, 0, 0]; o.footR = [12, 0, 0.1];
  const mono = p.mono, paper = p.paper, ink = p.ink; if (!mono) { p.mono = '#17695c'; p.paper = '#8fd3c0'; p.ink = '#17695c'; }
  c.save(); c.translate(X - 4, -base); c.scale(0.49, 0.49); drawHik(p, o, (w / 0.49) * 0.72); c.restore(); p.mono = mono; p.paper = paper; p.ink = ink;
  if (k.ink && !mono) { seg(p, [X - 10, -base - 40, X - 12, -base - 30, X - 9, -base - 22], w * 0.9, '#e9fff8'); seg(p, [X + 6, -base - 26, X + 5, -base - 16], w * 0.9, '#e9fff8'); } // where the rain runs
  const turn = !k.calm && !scare && Math.sin(t * 0.8) > 0.6 ? -1 : 1;
  pigeon(k, X - 3, -base - 65, turn, scare, 0.4 - scare); pigeon(k, X + 20, -base - 45, 1, scare * 0.8, 0.4 - scare);
  if (scare > 0.2 && scare < 0.9) ticks(k, X + 6, -base - 76, 10, 9, 4, -2.7, -0.45);
  k.end();
}
