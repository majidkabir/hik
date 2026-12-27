// What the further things share. They are drawn like the things in ../things.ts:
// the canvas stands with its origin on the pavement at the FRONT (left) edge of the thing, one unit is one centimetre, y goes down.
// So the caller does what the game does for every obstacle:  ctx.translate(screenX, ground); ctx.scale(ppm / 100, ppm / 100); draw(ctx, state)
// or leaves that to us by giving `at`. Everything a state says about places and sizes is in METRES, y up from the pavement.
import { unturn } from '../lettering';
import { circle, clamp, hash, lerp, moved, noodle, Pen, poly, S, smooth, spline, type Ctx, type Shape } from '../pen';
export { circle, clamp, hash, lerp, moved, noodle, Pen, poly, S, smooth, spline };
export type { Ctx, Shape };

export interface Base {
  t: number;        // seconds, the thing's own clock (ObstacleView.t)
  lw?: number;      // one ink line in cm, the game's Env.lw. 4.1 if not said
  calm?: boolean;   // nothing moves by itself, lines do not boil
  step?: number;    // which of the boiling drawings (the game's step); floor(t * 9) if not said
  hikDx?: number;   // -1..1: where he is, for eyes that follow him (Env.hikDx: thing minus him, so positive means he is to the left)
  pen?: Pen;        // the game's pen, already set (halo pass, ballpoint, chalk) and begun. Without it we take our own
  at?: { x: number; ground: number; ppm: number }; // screen place of the origin in pixels and pixels per metre, if the caller has not moved the canvas
}
export interface Kit { p: Pen; c: Ctx; w: number; t: number; calm: boolean; look: number; ink: boolean; end(): void }

let mine: Pen | undefined;
/** Every draw begins with this and ends with k.end(). ink: false in the pass that only lays bare paper under the thing. */
export function start(ctx: Ctx, s: Base, seed: number): Kit {
  let p = s.pen; const was = p?.ctx;
  if (p) p.ctx = ctx; else { p = mine ??= new Pen(ctx); p.ctx = ctx; p.halo = 0; p.mono = ''; p.ink = '#17131f'; p.paper = '#fff'; p.amp = s.calm ? 0 : 1; p.begin(seed + (s.calm ? 0 : (s.step ?? Math.floor(s.t * 9)) % 3) * 13); }
  ctx.save(); if (s.at) { ctx.translate(s.at.x, s.at.ground); ctx.scale(s.at.ppm / 100, s.at.ppm / 100); }
  const pen = p;
  return { p, c: ctx, w: s.lw ?? 4.1, t: s.calm ? 0.4 : s.t, calm: !!s.calm, look: clamp(s.hikDx ?? 1, -1, 1), ink: p.halo <= 0, end: () => { ctx.globalAlpha = 1; ctx.restore(); if (was) pen.ctx = was; } };
}
export const L = (p: Pen, spec: string, w: number, c?: string, dx = 0, dy = 0, r = 0, k = 1): void => p.line(dx || dy || r || k !== 1 ? moved(S(spec), dx, dy, r, k) : S(spec), w, c);
export const F = (p: Pen, spec: string, col: string, w: number, dx = 0, dy = 0, r = 0, k = 1): void => p.shape(dx || dy || r || k !== 1 ? moved(S(spec), dx, dy, r, k) : S(spec), col, w);
/** a straight piece of line through the given points */
export const seg = (p: Pen, q: number[], w: number, col?: string): void => p.line({ closed: false, p: q.length === 4 ? [q[0], q[1], (q[0] + q[2]) / 2, (q[1] + q[3]) / 2, q[2], q[3]] : q }, w, col);
/** one open eye: white, with a pupil that looks (lx, ly in -1..1) */
export function eye(p: Pen, x: number, y: number, r: number, w: number, lx = 0, ly = 0): void { p.shape(circle(x, y, r), '#fff', w * 0.7, p.ink, 0, 0); p.fill(circle(x + lx * r * 0.42, y + ly * r * 0.42, r * 0.42), p.ink); }
/** one shut eye: a small curve, hanging (asleep) or arched (pleased) */
export function shut(p: Pen, x: number, y: number, r: number, w: number, arch = false): void { const d = arch ? -1 : 1; p.line({ closed: false, p: [x - r, y - d * r * 0.3, x, y + d * r * 0.5, x + r, y - d * r * 0.3] }, w * 0.8); }
/** somebody sleeps: z, z, Z going up and away */
export function zzz(k: Kit, x: number, y: number, size = 1, dir = 1): void {
  const { p, w } = k; // in the bare-paper pass too: above a dark roof a black z needs its rim
  for (let i = 0; i < 3; i++) { const f = (((k.calm ? 0.3 : k.t * 0.45) + i / 3) % 1 + 1) % 1, s = size * (5 + f * 9), X = x + dir * (f * 34 * size + Math.sin(f * 7 + i) * 4), Y = y - f * 46 * size; if (f < 0.08 || f > 0.92) continue; unturn(k.c, X - s, X + s, () => p.line({ closed: false, p: [X - s, Y - s, X + s, Y - s, X, Y, X - s, Y + s, X + s, Y + s] }, w * (0.55 + f * 0.4))); } // a z is a letter, also on a page that is seen from the back
}
/** short lines flying off a point: a start, a ring, a bang. a0..a1 in radians, 0 is to the right, minus is up */
export function ticks(k: Kit, x: number, y: number, r: number, len: number, n: number, a0 = -Math.PI, a1 = 0, col?: string, lw = 1): void {
  for (let i = 0; i < n; i++) { const a = n === 1 ? (a0 + a1) / 2 : lerp(a0, a1, i / (n - 1)), C = Math.cos(a), N = Math.sin(a); k.p.line({ closed: false, p: [x + C * r, y + N * r, x + C * (r + len * 0.5), y + N * (r + len * 0.5), x + C * (r + len), y + N * (r + len)] }, k.w * lw, col); }
}
/** a speech bubble with its tip at (tx, ty); the paper is white in every place */
export function bubble(k: Kit, x: number, y: number, bw: number, bh: number, tx: number, ty: number): void {
  const { p, w } = k, m = x + bw / 2 + clamp(tx - x - bw / 2, -bw * 0.3, bw * 0.3), down = ty > y + bh / 2;
  const q: number[][] = down ? [[x + 6, y, 0], [x + bw - 6, y, 0], [x + bw, y + bh / 2, 0], [x + bw - 6, y + bh, 0], [m + 9, y + bh, 1], [tx, ty, 1], [m - 7, y + bh, 1], [x + 6, y + bh, 0], [x, y + bh / 2, 0]] : [[x + 6, y + bh, 0], [x, y + bh / 2, 0], [x + 6, y, 0], [m - 7, y, 1], [tx, ty, 1], [m + 9, y, 1], [x + bw - 6, y, 0], [x + bw, y + bh / 2, 0], [x + bw - 6, y + bh, 0]];
  p.shape(spline(q, true), '#fff', w * 0.9);
}
/** a limb: a coloured noodle from a to b */
export const limb = (p: Pen, ax: number, ay: number, bx: number, by: number, bend: number, thick: number, col: string, w: number): void => p.tube(noodle(ax, ay, bx, by, bend), thick, col, w * 0.8);
/** a wheel with spokes that turn */
export function wheel(k: Kit, x: number, y: number, r: number, turn: number, col = '#3a3550', hub = '#fff', spokes = 2): void {
  const { p, w } = k; p.shape(circle(x, y, r), col, w); if (r > 5) p.shape(circle(x, y, r * 0.36), hub, w * 0.5);
  if (k.ink && r > 9) for (let i = 0; i < spokes; i++) { const a = turn + (i * Math.PI) / spokes, C = Math.cos(a) * r * 0.82, N = Math.sin(a) * r * 0.82; p.line({ closed: false, p: [x - C, y - N, x, y, x + C, y + N] }, w * 0.45, hub); }
}
/** the colours the old things are painted with */
export const C = { teal: '#12a5a0', tealD: '#0b7f86', yellow: '#ffd400', sun: '#ffcc00', blue: '#2742e8', sky: '#35b6ff', green: '#00a86b', leaf: '#00904f', orange: '#ff7a00', red: '#f5222d', violet: '#9b3fe0', plum: '#7a2fe0', wood: '#a8673a', straw: '#d99a4e', tan: '#c98a5a', brown: '#8a5a3a', pale: '#f2c29b', grey: '#c9ccd6', steel: '#8d93a6', dark: '#3a3550', white: '#fff', pink: '#ff8ab3', cream: '#fff3cf', hat: '#ff5b04' };
/** after he came down on something, u = 1 - squash: flat for a moment, then it rings (the curves of ../juice.ts) */
export const pressed = (u: number): number => (u < 0.1 ? 1 : 1 - clamp((u - 0.1) / 0.12));
export const ringing = (u: number): number => (u < 0.18 ? 0 : Math.sin((u - 0.18) * 19) * Math.exp(-(u - 0.18) * 4.5));
