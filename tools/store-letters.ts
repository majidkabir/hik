// The gigantic letters H, I, K of the shop window: his hiccup, standing in the street. Used by the pictures (tools/store-gallery.ts) and by the videos.
//
// HOW TO CALL IT (stable):
//
//   import { drawGiant, giantAt } from './store-letters';        // path: tools/store-letters.ts
//   drawGiant(p, 'H', { x: 220, y: 770, h: 600 });
//
//   p        any Pen (src/art/pen.ts). The units are those of p.ctx.
//   'H'      'H', 'I' or 'K'.
//   x, y     the middle of the letter, and the line it stands on. h: how tall it is. w: how wide, if not its own width (H 0.80 h, I 0.30 h, K 0.80 h).
//   face, edge, side   colours: the front, the outline, the thickness of the board behind it. Defaults: GIANT.
//   lw       the outline, in the units of p.ctx. Default h * 0.016.
//   deep     how thick the board is, as a share of h: 0 is flat. Default 0.035, to the right and down.
//   fat      the strokes, 1 is ordinary.
// What can be done to it, all 0 when nothing happens (0..1 and more; negative is the other way):
//   bulge    somebody inside is holding his breath: the stems go outwards at the height `at` (0 the foot, 1 the top; default 0.68).
//   lean     it leans over, in radians, round its foot.  squash: 0.2 is a fifth lower, and wider.  sway: it bends like a blade of grass, to the right.
//   arm, leg K only: radians the upper and the lower stroke have been knocked down (arm) or up (leg).
//   drop     H only: the bar has come down, in shares of h.  tilt: H only: the bar hangs crooked, radians.
//   seed     another seed is another drawing: change it 9 times a second (Math.floor(t * 9) % 3) and the lines boil as in the game.
//
//   giantAt('K', { the same }, 0.9, 0.95) says where a point of the letter is now (x from the left 0..1, height 0..1), without drawing: for a hand or a foot on it.
import { type Ctx, hash, Pen, type Shape, trace, zigzag } from '../src/art/pen';

export type Giant = 'H' | 'I' | 'K';
export interface GiantOptions {
  x: number; y: number; h: number; w?: number; face?: string; edge?: string; side?: string; mark?: string; lw?: number; deep?: number; fat?: number;
  bulge?: number; at?: number; lean?: number; squash?: number; sway?: number; arm?: number; leg?: number; drop?: number; tilt?: number; seed?: number;
}
export const GIANT = { face: '#17131f', edge: '#17131f', side: '#17131f', mark: '#3a3350' };
const OWN: Record<Giant, number> = { H: 0.8, I: 0.3, K: 0.8 };
type P = [x: number, y: number];
interface Stroke { p: P[]; w: number; joint?: boolean } // units of h, x from the middle, y up. w: how wide the pen is. joint: it begins inside another one

function strokes(ch: Giant, o: GiantOptions): Stroke[] {
  const W = (o.w ?? OWN[ch] * o.h) / o.h, f = o.fat ?? 1, s = 0.245 * f, l = -W / 2 + s / 2, r = W / 2 - s / 2;
  if (ch === 'I') return [{ p: [[0.006, 0], [-0.004, 0.5], [0.004, 1]], w: W * 0.94 }];
  if (ch === 'H') { const y = 0.5 - (o.drop ?? 0), t = Math.tan(o.tilt ?? 0) * (r - l) / 2; return [{ p: [[l + 0.012, 0], [l, 0.5], [l - 0.01, 0.985]], w: s }, { p: [[r + 0.004, 0.006], [r, 0.5], [r + 0.012, 1.012]], w: s * 1.04 }, { p: [[l, y - t], [0, y + 0.006], [r, y + t]], w: s * 0.8 }]; }
  const j: P = [l + s * 0.34, 0.43], turn = (q: P, a: number): P => { const dx = q[0] - j[0], dy = q[1] - j[1], c = Math.cos(a), n = Math.sin(a); return [j[0] + dx * c - dy * n, j[1] + dx * n + dy * c]; };
  const arm: P = [r - 0.02, 1 - s * 0.32], leg: P = [r + 0.012, s * 0.3], k: P = [j[0] + (arm[0] - j[0]) * 0.36, j[1] + (arm[1] - j[1]) * 0.36];
  return [{ p: [[l + 0.01, 0], [l, 0.5], [l - 0.008, 1]], w: s }, { p: [j, turn(k, -(o.arm ?? 0)), turn(arm, -(o.arm ?? 0))], w: s * 0.9, joint: true }, { p: [k, turn([(k[0] + leg[0]) / 2, (k[1] + leg[1]) / 2], (o.leg ?? 0) * 0.8), turn(leg, o.leg ?? 0)], w: s * 1.08, joint: true }];
}
/** From the units of the letter to those of the page, with everything that is being done to it. */
function bent(ch: Giant, o: GiantOptions): (q: P) => P {
  const at = o.at ?? 0.68, b = o.bulge ?? 0, sq = o.squash ?? 0, L = o.lean ?? 0, sw = o.sway ?? 0, c = Math.cos(L), n = Math.sin(L);
  return ([x, y]) => {
    const g = Math.exp(-(((y - at) / 0.2) ** 2)); let X = x + (ch === 'I' ? 0 : Math.sign(x) * Math.min(1, Math.abs(x) * 6) * b * 0.16 * g) + sw * 0.35 * y * y, Y = y - Math.abs(sw) * 0.08 * y * y;
    X *= 1 + sq * 0.55; Y *= 1 - sq; return [o.x + (X * c + Y * n) * o.h, o.y - (Y * c - X * n) * o.h];
  };
}
function smoothLine(p: P[]): P[] { // three points, one curve through them
  const [a, b, c] = p as [P, P, P], out: P[] = [], N = 26, k: P = [2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2];
  for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * k[0] + t * t * c[0], u * u * a[1] + 2 * u * t * k[1] + t * t * c[1]]); } return out;
}
/** One stroke of a marker as wide as a door: flat ends, edges that were not drawn with a ruler. `more`: the outline round it. */
function band(ch: Giant, o: GiantOptions, s: Stroke, i: number, more: number): Shape {
  const f = bent(ch, o), line = smoothLine(s.p), n = line.length - 1, m = more / o.h, left: number[] = [], right: number[] = [], seed = (o.seed ?? 0) * 13 + i * 5 + ch.charCodeAt(0);
  line.forEach(([x, y], k) => {
    const [ax, ay] = line[Math.max(0, k - 1)]!, [bx, by] = line[Math.min(n, k + 1)]!, l = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / l, dy = (by - ay) / l, out = k === 0 ? (s.joint ? 0 : -m) : k === n ? m : 0;
    const fat = ch === 'I' ? 1 + (o.bulge ?? 0) * 0.55 * Math.exp(-(((y - (o.at ?? 0.68)) / 0.2) ** 2)) : 1, rough = (q: number): number => (hash(seed + q, Math.floor(k / 4)) * (1 - (k % 4) / 4) + hash(seed + q, Math.floor(k / 4) + 1) * ((k % 4) / 4) - 0.5) * 0.017;
    const hw = (s.w / 2) * fat + m, cx = x + dx * out, cy = y + dy * out, skew = k === 0 || k === n ? (hash(seed, k) - 0.5) * 0.03 : 0;
    const A = f([cx - dy * (hw + rough(1)) + dx * skew, cy + dx * (hw + rough(1)) + dy * skew]), B = f([cx + dy * (hw + rough(2)) - dx * skew, cy - dx * (hw + rough(2)) - dy * skew]); left.push(...A); right.unshift(...B);
  });
  return { p: [...left, ...right], closed: true };
}
export function drawGiant(p: Pen, ch: Giant, o: GiantOptions): void {
  const c: Ctx = p.ctx, all = strokes(ch, o), lw = o.lw ?? o.h * 0.016, deep = (o.deep ?? 0.035) * o.h, face = o.face ?? GIANT.face, paint = (s: Shape, col: string, dx = 0, dy = 0): void => { trace(c, s, 0, 0, dx, dy); c.fillStyle = col; c.fill(); };
  const edges = all.map((s, i) => band(ch, o, s, i, lw)), fronts = all.map((s, i) => band(ch, o, s, i, 0)), N = Math.max(1, Math.ceil(deep / 0.8));
  if (deep > 0) { for (let k = N; k > 0; k--) for (const e of edges) paint(e, o.edge ?? GIANT.edge, (deep * k) / N, (deep * 0.55 * k) / N); for (let k = N; k > 0; k--) for (const e of fronts) paint(e, o.side ?? GIANT.side, (deep * k) / N, (deep * 0.55 * k) / N); }
  for (const e of edges) paint(e, o.edge ?? GIANT.edge); for (const e of fronts) paint(e, face);
  c.save(); c.globalAlpha = 0.5; c.strokeStyle = o.mark ?? GIANT.mark; c.lineWidth = o.h * 0.011; c.lineCap = c.lineJoin = 'round'; // coloured in with one zigzag, like everything here
  fronts.forEach((e, i) => { c.save(); trace(c, e, 0, 0); c.clip(); for (const r of zigzag(e, o.h * 0.03, -1.05, (o.seed ?? 0) * 3 + i * 11 + 5, o.h * 0.02)) { c.beginPath(); c.moveTo(r[0]!, r[1]!); for (let k = 2; k < r.length; k += 2) c.lineTo(r[k]!, r[k + 1]!); c.stroke(); } c.restore(); }); c.restore();
}
export function giantAt(ch: Giant, o: GiantOptions, u: number, v: number): [number, number] { const W = (o.w ?? OWN[ch] * o.h) / o.h; return bent(ch, o)([(u - 0.5) * W, v]); }
