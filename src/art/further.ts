// Version 1.4: the things that stand further out (docs/STORY.md section 6, "Further out"). Local units are centimetres: x from the front edge, y down, pavement at 0.
import type { ObstacleView } from '../contract';
import { back, circle, clamp, lerp, moved, type Pen, S, smooth, spline } from './pen';
import type { Env } from './things';
import type { Pose } from './hik';

const L = (p: Pen, spec: string, w: number, c?: string, dx = 0, dy = 0, r = 0, k = 1): void => p.line(dx || dy || r || k !== 1 ? moved(S(spec), dx, dy, r, k) : S(spec), w, c);
const F = (p: Pen, spec: string, col: string, w: number, dx = 0, dy = 0, r = 0, k = 1): void => p.shape(dx || dy || r || k !== 1 ? moved(S(spec), dx, dy, r, k) : S(spec), col, w);

// ---------- the cat. It was never his
const GINGER = '#ff9a3d', STRIPE = '#c2581a', PINK = '#ff8a9c';
const ears = (p: Pen, x: number, y: number, w: number, flat = 0): void => { F(p, '-8,-3! -9,-13 -2,-8! z', GINGER, w * 0.8, x, y, -flat); F(p, '2,-8! 8,-14 9,-3! z', GINGER, w * 0.8, x, y, flat); };
const wide = (p: Pen, x: number, y: number, w: number, lookX: number): void => { for (const d of [-4.2, 4.2]) { p.shape(circle(x + d, y, 3.3), '#fff', w * 0.55, p.ink, 0, 0); p.fill(circle(x + d + lookX, y, 1.5), p.ink); } };

function catAsleep(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw * 0.85, br = e.calm ? 0 : Math.sin(e.t * 1.7) * 1.3, tip = e.calm ? 0 : Math.sin(e.t * 2.3 + o.key), eye = o.act > 0.25;
  p.shape(spline([[5, -1, 1], [3, -11], [13, -22 - br], [31, -25 - br], [45, -18 - br * 0.5], [49, -6], [45, -1, 1]], true), GINGER, w);
  if (p.halo <= 0) for (const [x, d] of [[25, 0], [32, 0.4], [39, 1.6]]) p.line({ closed: false, p: [x, -24.5 - br + d, x + 1, -20 - br + d, x + 1.5, -16.5 + d] }, w * 0.9, STRIPE);
  p.tube(spline([[46, -7], [50, -2.5], [38, -1.5], [25, -2.5 - Math.max(0, tip) * 2], [19, -5 - tip * 3.5]], false), 4, GINGER, w * 0.75); // round its feet, and the tip is awake
  ears(p, 13, -17, w); p.shape(circle(13, -11, 10, 8.5), GINGER, w);
  if (p.halo > 0) return;
  L(p, '5,-11 8,-9 11,-11', w * 0.75);
  if (eye) { p.shape(circle(18, -11.5, 3.3), '#fff', w * 0.55, p.ink, 0, 0); p.fill(circle(17, -11, 1.5), p.ink); } else L(p, '15,-11 18,-9 21,-11', w * 0.75); // one eye, while he goes over
  p.fill(circle(12.5, -6.6, 1.5), PINK); L(p, '3,-6 -3,-7', w * 0.4); L(p, '3,-4.5 -3,-3.5', w * 0.4); L(p, '22,-6 28,-7.5', w * 0.4); L(p, '22,-4.5 28,-4', w * 0.4);
}
// A loud one. Every hair it has
function catUp(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw * 0.85, k = back(clamp((o.off ?? 0) / 0.1)), up = 12 * k, c = p.ctx;
  c.save(); c.translate(0, -up);
  for (const x of [13, 20, 36, 43]) p.tube({ closed: false, p: [x, -20, x + (x < 25 ? -1 : 1), -9, x + (x < 25 ? -2 : 2), up] }, 3.2, GINGER, w * 0.7);
  p.tube(spline([[42, -30], [47, -44], [45, -60]], false), 6.5, GINGER, w * 0.8); if (p.halo <= 0) for (const [x, y, d] of [[51, -40, 1], [51, -50, 1], [40, -46, -1], [41, -56, -1]]) p.line({ closed: false, p: [x, y, x + 3 * d, y - 1, x + 6 * d, y - 3] }, w * 0.6);
  p.shape(spline([[9, -17], [15, -34], [28, -41], [41, -35], [46, -18], [37, -19], [27, -24], [17, -19]], true), GINGER, w);
  if (p.halo <= 0) for (const x of [24, 31, 38]) p.line({ closed: false, p: [x, -39 + Math.abs(x - 29) * 0.5, x + 0.5, -34, x + 1, -30] }, w * 0.9, STRIPE);
  ears(p, 9, -36, w, 0.25); p.shape(circle(9, -29, 10, 9), GINGER, w);
  if (p.halo <= 0) { wide(p, 8, -31, w, -0.6); p.shape(circle(8, -23.5, 2.4, 3), '#5c0a2c', w * 0.5); }
  c.restore();
}
// Off, to the right, low and long
function catRuns(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw * 0.85, a = (o.off ?? 0) * 27, s = Math.sin(a), bob = Math.abs(s) * 3, c = p.ctx;
  c.save(); c.translate(0, -bob);
  p.tube(spline([[6, -16], [-8, -21 + s * 2], [-20, -17 - s * 4]], false), 4, GINGER, w * 0.75);
  for (const [x, d] of [[12, -1], [40, 1]] as const) for (const ph of [0, 1.1]) { const f = Math.sin(a + ph) * d; p.tube({ closed: false, p: [x, -12, x + f * 8, -6, x + f * 15, -1 + bob - Math.max(0, -f) * 5] }, 3.2, GINGER, w * 0.7); }
  p.shape(spline([[3, -15], [14, -24], [36, -23], [47, -19], [45, -10], [25, -8], [8, -10]], true), GINGER, w);
  if (p.halo <= 0) for (const x of [18, 26, 34]) p.line({ closed: false, p: [x, -23.5, x - 1, -19, x - 1.5, -15] }, w * 0.9, STRIPE);
  F(p, '-7,-4! -13,-9 -3,-9! z', GINGER, w * 0.8, 49, -26); F(p, '-1,-8! -4,-15 5,-9! z', GINGER, w * 0.8, 49, -26); p.shape(circle(51, -21, 8.5, 7.5), GINGER, w);
  if (p.halo <= 0) { p.shape(circle(54, -22.5, 3), '#fff', w * 0.55, p.ink, 0, 0); p.fill(circle(55, -22.5, 1.4), p.ink); p.fill(circle(59, -19, 1.4), PINK); for (const y of [-30, -19, -9]) p.line({ closed: false, p: [-24, y + bob, -34, y + bob - 0.5, -46, y + bob] }, w * 0.6); }
  c.restore();
}
// It still expects dinner
function catSits(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw * 0.85, t = o.sat ?? 0, drop = 1 - back(clamp(t / 0.22)), lick = !e.calm && t > 0.7 && Math.sin(t * 2.6) > 0.25, tip = e.calm ? 0 : Math.sin(t * 2.9), c = p.ctx;
  c.save(); c.translate(0, -14 * drop);
  p.tube(spline([[36, -4], [46, -5], [50, -13 - tip * 3], [46, -19 - tip * 4]], false), 4, GINGER, w * 0.75);
  p.shape(spline([[12, -1, 1], [9, -16], [16, -31], [30, -31], [38, -16], [38, -1, 1]], true), GINGER, w);
  p.shape(spline([[16, -27], [20, -14], [18, -3], [27, -3], [28, -14], [28, -27]], true), '#fff', w * 0.5);
  if (lick) { p.tube({ closed: false, p: [17, -14, 13, -22, 15, -31] }, 3.4, GINGER, w * 0.7); p.shape(circle(15.5, -33, 3.2), '#fff', w * 0.6); } else p.shape(circle(16, -3, 4, 3), '#fff', w * 0.6);
  p.shape(circle(27, -3, 4, 3), '#fff', w * 0.6);
  ears(p, 21, -45, w); p.shape(circle(21, -38, 10.5, 9.5), GINGER, w);
  if (p.halo <= 0) { if (lick) { L(p, '12,-39 15,-37 18,-39', w * 0.75); L(p, '22,-39 25,-37 28,-39', w * 0.75); p.fill(circle(16.5, -31.5, 1.6), PINK); } else { wide(p, 19, -39, w, -1.1); p.fill(circle(18.5, -34, 1.5), PINK); L(p, '15,-31.5 18.5,-30 22,-31.5', w * 0.6); } L(p, '10,-34 3,-36', w * 0.4); L(p, '10,-32 3,-31', w * 0.4); L(p, '29,-34 36,-36', w * 0.4); }
  c.restore();
}
export function cat(p: Pen, o: ObstacleView, e: Env): void {
  if (o.sat !== undefined) catSits(p, o, e); else if (o.off === undefined) catAsleep(p, o, e); else if (o.off < 0.17) catUp(p, o, e); else catRuns(p, o, e);
}

/** What the cat knocked over. `draw` draws it as it stood. A bin goes over on its side, a bin in bed has the bed give way, a cone rolls off. He walks over all of them. */
export function knocked(p: Pen, o: ObstacleView, e: Env, draw: () => void): void {
  const c = p.ctx, f = o.flat ?? 1, k = e.calm ? smooth(f) : back(f), W = o.w * 100;
  c.save();
  if (o.id === 'cone') { c.translate(25 + 62 * smooth(f), -13 * k - (e.calm ? 0 : 9 * Math.sin(Math.PI * clamp(f)))); c.rotate(1.5 * k + (e.calm ? 0 : 0.5 * smooth(f) * (1 - f))); c.translate(-25, 0); }
  else if (o.asleep) { c.translate(W / 2, 0); c.scale(1 + 0.12 * k, lerp(1, 0.42, k)); c.translate(-W / 2, 0); }
  else { c.scale(1, lerp(1, 0.6, smooth(f))); c.translate(64, 0); c.rotate(1.52 * k); c.translate(-64, 0); }
  draw(); c.restore();
}

// ---------- the sprinkler. The lawn is plastic
const WATER = '#58b7ff', BRASS = '#ffcc00';
/** One second of water on the pavement, one of none. `beat` says where in its round it is; before it has begun it only drips. */
export function sprinkler(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, W = o.w * 100, m = W / 2, b = o.beat ?? (o.act >= 1 ? 0.5 : undefined), on = b !== undefined && b < 1, soon = b !== undefined && b > 1.68, t = e.calm ? 0.3 : e.t, c = p.ctx;
  // what is wet: a puddle while it waters, and the edge of one that is drying while it does not
  if (p.halo <= 0) {
    const pud = circle(m, 3.5, W / 2 + 2, 6.5);
    if (on) { p.fill(pud, WATER); for (const x of [W * 0.14, W * 0.42, W * 0.7]) p.line({ closed: false, p: [x, 2 + (x % 3), x + 8, 1.2 + (x % 3), x + 16, 2 + (x % 3)] }, w * 0.8, '#fff'); }
    else if (b !== undefined) p.line(pud, w * 0.5, WATER, 0.9, 0.05, 0.4); // a rim that is drying
  }
  // the head: a spike, a brass arm, and a hose that goes home
  p.tube(spline([[m + 3, -3], [m + 30, 3], [m + 62, -2], [m + 96, 4]], false), 3.4, '#00a86b', w * 0.7);
  p.tube({ closed: false, p: [m, 0, m, -9, m, -17] }, 4.5, '#c9ccd6', w * 0.8);
  const tk = on ? Math.sin(t * 33) * 0.16 : soon ? Math.sin(t * 60) * 0.1 : 0; c.save(); c.translate(m, -19); c.rotate(tk);
  F(p, '-9,2! -9,-4 -3,-8 4,-8 9,-4 9,2! z', BRASS, w * 0.85); L(p, '-13,-7 -6,-5', w * 1.5); L(p, '6,-5 13,-7', w * 1.5); c.restore();
  if (p.halo > 0) return;
  if (!on) { // nothing, or nearly: a drop, and just before it comes round again it spits
    const d = (t * 0.9 + o.key * 0.37) % 1; p.fill(circle(m - 11, -22 + d * 20, 1.7), WATER);
    if (soon) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = ((t * 5 + i / 3) % 1), x = m + s * (12 + u * 16), y = -25 - Math.sin(u * Math.PI) * 9; p.line({ closed: false, p: [x, y, x + s * 2.5, y + 1, x + s * 5, y + 3] }, w * 0.8, WATER); }
    return;
  }
  for (const s of [-1, 1]) { // a fan of water each way, as far as the wet goes
    const arc = (u: number, top: number, reach: number): [number, number] => [m + s * (11 + (reach - 11) * u), -25 - top * 4 * u * (1 - u) + 25 * u * u];
    const fan: number[] = []; for (let i = 0; i <= 8; i++) fan.push(...arc(i / 8, 24, m - 2)); for (let i = 8; i >= 0; i--) fan.push(...arc(i / 8, 9, m * 0.5));
    c.globalAlpha *= 0.3; p.fill({ closed: true, p: fan }, WATER); c.globalAlpha /= 0.3;
    for (const [top, reach, n] of [[24, m - 2, 8], [16, m * 0.78, 6], [9, m * 0.5, 5]] as const) for (let i = 0; i < n; i++) {
      const u = (i / n + t * 1.9 + top * 0.03) % 1, [x0, y0] = arc(u, top, reach), [x1, y1] = arc(Math.min(1, u + 0.07), top, reach);
      p.line({ closed: false, p: [x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1] }, w * (1.1 + 0.7 * u), i % 3 ? WATER : '#fff', 0.9);
    }
    const lx = m + s * (m - 2), sp = (t * 9) % 1; for (const d of [-1, 1]) p.line({ closed: false, p: [lx, -1, lx + d * (3 + sp * 4), -5 - sp * 6, lx + d * (6 + sp * 8), -3 - sp * 3] }, w * 0.8, '#fff');
  }
}

// ---------- the skateboard. That was the plan
/** A plank with a nose and a tail, and four wheels of which two can be seen. While it rolls (`act`), they turn. */
export function skateboard(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, W = o.w * 100, spin = o.act > 0 && !e.calm ? e.t * 22 : 0.5;
  for (const x of [15, W - 15]) { p.tube({ closed: false, p: [x, -10, x, -7.5, x, -6] }, 4, '#c9ccd6', w * 0.7); p.shape(circle(x, -5.4, 5.4), '#fff', w); if (p.halo <= 0) p.line({ closed: false, p: [x - Math.cos(spin) * 4, -5.4 - Math.sin(spin) * 4, x, -5.4, x + Math.cos(spin) * 4, -5.4 + Math.sin(spin) * 4] }, w * 0.7); }
  p.tube(spline([[-5, -19], [6, -12.6], [W / 2, -11.8], [W - 6, -12.6], [W + 5, -19]], false), 5.6, '#f5222d', w);
  if (p.halo <= 0) { L(p, `${W * 0.28},-13.2 ${W * 0.5},-12.8 ${W * 0.72},-13.2`, w * 1.5, '#ffd400'); if (o.act > 0 && !e.calm) for (const y of [-15, -6]) p.line({ closed: false, p: [-10, y, -19, y - 0.4, -30, y] }, w * 0.6); }
}
/** He is on it. The right way round: feet apart, knees soft, as if he had always done this. Backwards (he is drawn turned round): arms going. */
export function onBoard(pose: Pose, b: { t: number; back: boolean }, t: number, calm: boolean): void {
  const s = calm ? 0 : Math.sin(t * 5.3), go = calm ? 0.4 : t * 15;
  pose.footL = [-17, 0, 0]; pose.footR = [17, 0, 0]; pose.legs = 23 + s * 1.2;
  if (!b.back) { pose.lean = -0.05 + s * 0.02; pose.handL = [-29, 12 + s * 3]; pose.handR = [27, 17 - s * 2]; pose.eyes = 'proud'; pose.mouth = b.t < 0.25 ? 'hic' : 'smug'; return; }
  pose.lean = 0.1 + 0.07 * Math.sin(go * 0.6); pose.handL = [-24 + 10 * Math.cos(go), 30 + 16 * Math.sin(go)]; pose.handR = [24 + 10 * Math.cos(go + 2.4), 28 + 16 * Math.sin(go + 2.4)];
  pose.eyes = 'wide'; pose.mouth = 'wavy'; pose.lookX = -0.6; pose.mug = 0.5 * Math.sin(go);
}

// ---------- pigeons. The hat comes back with opinions
const DOVE = '#9fb0d0', WING = '#6f7fa6';
/** One pigeon, facing left. peck 0..1: its head is down. flap: undefined on the ground, otherwise the angle of its wings. */
function pigeon(p: Pen, x: number, y: number, w: number, peck: number, flap?: number, turn = false, k = 1): void {
  const c = p.ctx; c.save(); c.translate(x, y); c.scale(turn ? -k : k, k);
  if (flap === undefined) { L(p, '-2,-5 -3,0 -6,0', w * 0.7, PINK); L(p, '4,-5 4,0 1,0', w * 0.7, PINK); }
  F(p, '9,-13! 22,-17 20,-8 10,-6! z', WING, w * 0.8);
  p.shape(spline([[-9, -12], [-4, -18], [6, -18], [13, -12], [9, -5], [-3, -4]], true), DOVE, w);
  const hx = -11 - peck * 4, hy = -22 + peck * 15;
  p.tube({ closed: false, p: [-7, -13, (hx - 7) / 2 - 1, (hy - 13) / 2, hx, hy] }, 4.4, DOVE, w * 0.8); p.shape(circle(hx, hy, 4.6), DOVE, w * 0.9);
  F(p, '-4,-1! -9,1.5 -4,2.5! z', '#ffb400', w * 0.6, hx, hy + peck * 2, -peck * 0.9);
  if (p.halo <= 0) { p.fill(circle(hx - 1, hy - 1, 1.3), p.ink); p.line({ closed: false, p: [-9, -15.5, -6, -13.6, -3.5, -14.6] }, w * 0.9, '#00a86b'); }
  if (flap !== undefined) { const up = Math.sin(flap); p.shape(spline([[-3, -15], [2, -15 - 20 * up], [16, -15 - 26 * up], [10, -13 - 6 * up], [6, -11]], true), WING, w * 0.9); }
  else if (p.halo <= 0) L(p, '-1,-13 5,-9 11,-12', w * 0.8, WING);
  c.restore();
}
/** A flock on the pavement, heads going. Once they are up (`off`) they are a picture and no more: away to the right and out of it. */
export function pigeons(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw * 0.8, W = o.w * 100, n = 5, c = p.ctx;
  for (let i = n - 1; i >= 0; i--) {
    const x = 16 + i * (W - 32) / (n - 1), turn = i % 3 === 1, ph = e.t * (5 + (i % 3)) + i * 1.9 + o.key;
    if (o.off === undefined) { pigeon(p, x, 0, w, e.calm ? (i % 2 ? 0.8 : 0) : clamp(Math.sin(ph) * 1.6), undefined, turn, i % 2 ? 1.2 : 1.36); continue; }
    const t = o.off, k = 1 + i * 0.13; if (t > 1.5) continue;
    c.save(); c.globalAlpha *= clamp((1.5 - t) / 0.5);
    pigeon(p, x + (70 + i * 26) * t * k, -(260 + i * 34) * t * k - 60 * t * t, w, 0, e.calm ? 0.7 : t * 34 + i, false, i % 2 ? 1.2 : 1.36);
    if (p.halo <= 0 && t < 0.5) { const fx = x + ((i * 37) % 23) - 10; p.line({ closed: false, p: [fx, -20 - 60 * t + 40 * t * t * 3, fx + 3, -14 - 60 * t + 40 * t * t * 3, fx + 1, -9 - 60 * t + 40 * t * t * 3] }, w * 0.8, DOVE); } // a feather stays
    c.restore();
  }
}
/** The one that has his hat. Origin: the hat. On its way home the hat comes by itself. */
export function hatThief(p: Pen, hat: { t: number; back?: number }, w: number, calm: boolean, drawHat: () => void): void {
  const c = p.ctx;
  if (hat.back === undefined) { pigeon(p, 4, -24, w * 0.8, 0, calm ? 0.8 : hat.t * 30, false, 1.15); L(p, '2,-25 0,-17', w * 0.7, PINK); L(p, '8,-25 6,-17', w * 0.7, PINK); }
  c.save(); c.rotate(hat.back === undefined ? (calm ? 0.1 : Math.sin(hat.t * 5) * 0.22) : hat.back * 9); drawHat(); c.restore();
}

// ---------- the dog behind the fence. It is smaller than the bark
/** A bit of garden fence, with a sign on it that shows a very large dog. The dog is behind it: two ears and a tail. At the bark (`act` 1..0) it is up over the top for a moment, all of it, and the bark is four times its size. */
export function dog(p: Pen, o: ObstacleView, e: Env): void {
  const w = e.lw, a = o.act, up = a > 0 ? Math.sin(clamp((1 - a) / 0.55) * Math.PI) : 0, wag = e.calm ? 0 : Math.sin(e.t * (a > 0 ? 26 : 9)) * 0.5, c = p.ctx, X = 20;
  // the dog, behind: brown, with one white ear
  c.save(); c.translate(X, -74 - 46 * up);
  p.tube({ closed: false, p: [15, 10, 21, 2 + wag * 4, 23 + wag * 5, -7] }, 3.4, '#a8673a', w * 0.7);
  if (up > 0.03) { p.shape(spline([[-12, 4], [-10, 22], [0, 30], [13, 26], [16, 8], [8, 2]], true), '#a8673a', w * 0.9); for (const x of [-7, 9]) p.shape(circle(x, 29, 4.2, 3.4), '#fff', w * 0.6); }
  F(p, '-11,-4! -15,-17 -5,-11! z', '#fff', w * 0.8); F(p, '4,-11! 13,-18 11,-4! z', '#7a4a26', w * 0.8);
  p.shape(circle(0, 0, 12.5, 11), '#a8673a', w);
  if (p.halo <= 0) { for (const x of [-4.5, 4.5]) { p.shape(circle(x, -2, 3), '#fff', w * 0.5, p.ink, 0, 0); p.fill(circle(x - 1, -1.6, 1.5), p.ink); } p.fill(circle(-1, 3.6, 2.2), p.ink); if (a > 0.25) p.shape(circle(-1, 8.5, 3.6, 2.8 + 2 * a), '#5c0a2c', w * 0.5); else L(p, '-5,7 -1,8.5 3,7', w * 0.6); }
  c.restore();
  // the fence in front of it: five pales and two rails, and the sign
  for (let i = 0; i < 6; i++) { const x = -34 + i * 26; F(p, '-9,0! -9,-84! 0,-95! 9,-84! 9,0! z', '#fffdf4', w * 0.9, x, 0, (i % 2 ? 0.02 : -0.015)); }
  if (p.halo <= 0) { L(p, '-44,-66 22,-64 106,-66', w * 0.8); L(p, '-44,-24 22,-22 106,-24', w * 0.8); }
  F(p, '50,-78! 92,-80! 93,-40! 51,-39! z', '#ffd400', w * 0.9);
  if (p.halo <= 0) { p.fill(spline([[57, -50], [58, -64], [66, -72], [80, -71], [87, -62], [86, -50], [78, -46], [66, -46]], true), p.ink); for (const x of [66, 78]) p.fill(circle(x, -62, 2.4), '#ffd400'); p.line(S('62,-52 66,-47 70,-52 74,-47 78,-52 82,-47'), w * 0.8, '#ffd400'); } // a very large dog. It says so
  if (a <= 0 || p.halo > 0) return;
  // the bark: a burst, as wide as the fence
  const k = back(clamp((1 - a) / 0.16)) * (a < 0.3 ? a / 0.3 : 1), pts: number[] = []; c.save(); c.translate(X - 62, -152 - 20 * up); c.scale(k, k);
  for (let i = 0; i < 18; i++) { const an = (i / 18) * Math.PI * 2, r = i % 2 ? 56 : 34 + ((i * 7) % 5) * 2; pts.push(Math.cos(an) * r * 1.25, Math.sin(an) * r * 0.72); }
  p.shape({ closed: true, p: pts }, '#fff', w * 1.2); for (const [x, s] of [[-30, 1], [0, 1.25], [30, 1]] as const) { p.line(moved(S('-8,-11 -4,10 0,-3 4,10 8,-11'), x, 0, 0, s), w * 1.9); } // W W W
  c.restore();
}
