// What the two silent loops for the App Store have in common: a clock, poses between poses, jumps, and the street as one picture. Used by store-loops.ts.
import { drawHik, type Pose, stand } from '../src/art/hik';
import { houseBody, type HousePose, restPose } from '../src/art/house';
import { canvas, clamp, type Ctx, hash, lerp, Pen, poly, smooth } from '../src/art/pen';
import { buildNear, buildSky, CHUNK, INK, type Look, PAL } from '../src/art/places';
import type { Env } from '../src/art/things';

export const STEP = 1 / 9; // the lines boil nine times a second, as in the game
export const wave = (t: number, every: number): number => Math.sin((t / every) * Math.PI * 2);
/** Between two poses. What is a word changes halfway. */
function between<T extends object>(a: T, b: T, w: number): T {
  const q = { ...a } as Record<string, unknown>;
  for (const [k, v] of Object.entries(b)) { const u = q[k]; q[k] = Array.isArray(v) && Array.isArray(u) && typeof v[0] === 'number' ? (v as number[]).map((n, i) => lerp((u as number[])[i] ?? n, n, w)) : typeof v === 'number' ? lerp(u as number, v, w) : w > 0.5 ? v : u; }
  return q as T;
}
/** Key poses: [when it is reached, how long the way there takes, the pose]. Before that the one before it is held. */
export type Keys<T> = [at: number, takes: number, pose: Partial<T>][];
export function play<T extends object>(rest: T, keys: Keys<T>, t: number): T {
  let now = { ...rest, ...keys[0]![2] };
  for (const [at, takes, pose] of keys.slice(1)) { if (t <= at - takes) break; now = between(now, { ...rest, ...pose }, takes ? smooth((t - at + takes) / takes) : 1); }
  return now;
}
export const him = (keys: Keys<Pose>, t: number): Pose => ({ ...play(stand(), keys, t), noMug: true });
export const her = (keys: Keys<HousePose>, t: number): HousePose => play(restPose(), keys, t);
/** One number over time. */
export function curve(keys: [at: number, value: number][], t: number): number {
  if (t <= keys[0]![0]) return keys[0]![1];
  for (let i = 1; i < keys.length; i++) { const [b, y] = keys[i]!, [a, x] = keys[i - 1]!; if (t < b) return lerp(x, y, smooth((t - a) / (b - a))); }
  return keys[keys.length - 1]![1];
}
/** A jump: 0 at both ends, 1 in the middle, as a thing falls. */
export const arc = (t: number, a: number, b: number): number => { const k = (t - a) / (b - a); return k <= 0 || k >= 1 ? 0 : 4 * k * (1 - k); };
/** Rings out after a blow. */
export const ring = (t: number, at: number, fast = 16, dies = 5): number => (t < at ? 0 : Math.sin((t - at) * fast) * Math.exp(-(t - at) * dies));
/** From one landing to the next. `flat`: how squashed it is just after one, and before the next. */
export interface Hop { at: number; x: number; up?: number; air?: number }
export function hopping(hops: Hop[], t: number): { x: number; y: number; flat: number; on: number } {
  const i = hops.findIndex((h) => h.at > t); if (i === 0) return { x: hops[0]!.x, y: 0, flat: 0, on: hops[0]!.at }; const last = hops[i < 0 ? hops.length - 1 : i - 1]!, since = t - last.at, bounce = 0.11 * Math.exp(-since * 9) * Math.cos(since * 20);
  if (i < 0) return { x: last.x, y: 0, flat: bounce, on: last.at }; const next = hops[i]!, air = Math.min(next.air ?? 0.36, next.at - last.at), off = next.at - air, up = next.up ?? 0.5;
  if (t < off) return { x: last.x, y: 0, flat: bounce + 0.09 * smooth((t - off + 0.12) / 0.12), on: last.at };
  const k = (t - off) / air; return { x: lerp(last.x, next.x, k), y: up * 4 * k * (1 - k), flat: -0.07 * Math.sin(k * Math.PI), on: last.at };
}

export interface Look2 { ctx: Ctx; p: Pen; q: number }
const run = <T>(g: Generator<undefined, T>): T => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
/** The sky, one picture. */
export const sky = (look: Look, w: number, ground: number, q: number, late = false): HTMLCanvasElement => { const u = w / 900; return run(buildSky(look, 900, ground / u, 0, ground / u, u * q, late)); };
/** The houses, `n` stretches in a row that go on from the last to the first. s: units to a centimetre */
export function houses(look: Look, which: number[], s: number, q: number, late = false): (ctx: Ctx, scroll: number, ground: number, w: number) => void {
  const all = which.map((i) => run(buildNear(look, i, late, s * q, () => ''))), W = CHUNK * 100 * s;
  return (ctx, scroll, ground, w) => { for (let i = Math.floor(scroll / W) - 1; i * W - scroll < w + 100 * s; i++) { const t = all[((i % all.length) + all.length) % all.length]!; ctx.drawImage(t.c, i * W - scroll - t.pad * s, ground - t.top * s, t.c.width / q, t.c.height / q); } };
}
/** The pavement, a strip that goes on from its end to its beginning. */
export function pavement(look: Look, long: number, deep: number, s: number, q: number): HTMLCanvasElement {
  const c = canvas(long * q, (deep + 30) * q), x = c.getContext('2d')!, P = PAL[look], n = Math.round(long / (95 * s)); x.scale(q, q); x.translate(0, 30); x.fillStyle = P.pave; x.fillRect(0, 0, long, deep);
  x.strokeStyle = P.paveMark; x.lineCap = 'butt'; for (let i = -3; i < n * 3 + 3; i++) { const j = ((i % (n * 3)) + n * 3) % (n * 3), X = (i * long) / (n * 3), a = 20 + 26 * hash(j, 2) * s, b = a + (40 + 90 * hash(j, 3)) * s; x.globalAlpha = 0.24 + 0.3 * hash(j, 5); x.lineWidth = (5 + 9 * hash(j, 4)) * s; x.beginPath(); x.moveTo(X, a); x.lineTo(X - (b - a) * 0.42, b); x.stroke(); }
  x.globalAlpha = 0.9; x.lineWidth = 2.6 * s; for (let i = -1; i <= n; i++) { const j = ((i % n) + n) % n, X = (i * long) / n + 30; x.beginPath(); x.moveTo(X, 4); x.quadraticCurveTo(X - deep * (0.16 + 0.05 * hash(j, 7)), deep * 0.5, X - deep * 0.42, deep); x.stroke(); }
  x.globalAlpha = 1; x.fillStyle = INK; const m = n * 12, y = (i: number, k: number): number => (hash(((i % m) + m) % m, k) - 0.5) * 1.5 * s; x.beginPath(); for (let i = -1; i <= m + 1; i++) x.lineTo((i * long) / m, -2.6 * s + y(i, 1)); for (let i = m + 1; i >= -1; i--) x.lineTo((i * long) / m, 2.4 * s + y(i, 2)); x.closePath(); x.fill(); return c;
}
export const env = (t: number, step: number, lw: number, look: Look): Env => ({ lw, t, step, calm: false, look, night: 1, hikDx: 0, tr: () => '', ink: INK, biro: false, pal: PAL[look] });
/** Him, or her, with a thin rim of paper on every side so that they stand out from whatever is behind. s: units to a centimetre. */
export function put(p: Pen, x: number, y: number, s: number, step: number, rim: number, f: () => void, turn = 0, flip = false): void {
  const c = p.ctx; c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.scale(flip ? -s : s, s); p.mono = ''; p.ink = INK; p.amp = 0.45; p.hx = p.hy = 0; p.fine = 3; p.paper = '#fffdf4';
  if (rim) { p.halo = rim; p.begin(501 + (step % 3) * 29); f(); } p.halo = 0; p.begin(501 + (step % 3) * 29); f(); p.fine = 1; c.restore();
}
export const drawHim = (p: Pen, x: number, y: number, s: number, o: Pose, step: number, turn = 0, rim = 3.4, lw = 3.6): void => put(p, x, y, s, step, rim, () => drawHik(p, o, lw), turn);
export const drawHer = (p: Pen, x: number, y: number, s: number, o: HousePose, t: number, step: number, look: Look, flip = false, rim = 3): void => { const c = p.ctx; c.save(); c.translate(x, y); put(p, 0, 0, s, step, rim, () => { c.save(); c.translate(-166, 0); houseBody(p, o, env(t, step, 4.4, look)); c.restore(); }, 0, flip); c.restore(); };
export function shade(ctx: Ctx, look: Look, x: number, y: number, w: number, k: number, s: number): void { // four strokes of marker. The higher he is, the less there is of it
  if (k <= 0.02) return; const W = w * k; ctx.strokeStyle = PAL[look].shadow; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 8 * s; ctx.beginPath(); for (let i = 0; i < 4; i++) { const yy = y + (8 + i * 8.5) * s, a = x - W / 2 - i * 7 * s + 8 * s, b = x + W / 2 - i * 7 * s + 8 * s, l = i % 2 ? [b, a] : [a, b]; ctx.lineTo(l[0]!, yy); ctx.lineTo(l[1]!, yy + 4 * s); } ctx.stroke();
}
/** Three or more short strokes flying off, k 0..1. */
export function dash(p: Pen, x: number, y: number, r: number, k: number, from: number, to: number, n: number, w: number, color = INK): void {
  if (k <= 0 || k >= 1) return; p.halo = 0; p.mono = ''; p.amp = 0; const o = 1 - (1 - k) ** 3, l = r * 0.75 * (1 - k); for (let i = 0; i < n; i++) { const a = lerp(from, to, n > 1 ? i / (n - 1) : 0.5), R = r * (0.55 + 0.75 * o), q = l * (0.7 + 0.5 * hash(i, 3)); p.begin(i); p.line(poly([x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(a) * (R + q), y + Math.sin(a) * (R + q)], false), w, color, 0.4); }
}
export { clamp, lerp, smooth };
