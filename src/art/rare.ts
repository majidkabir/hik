// Things that hardly ever happen. At most one in a run.
import type { GameView } from '../contract';
import { type Cam, sx } from './ground';
import { drawHat, drawHik, type Pose, poseOf } from './hik';
import { gagPose, houseBody, restPose } from './house';
import { circle, clamp, type Ctx, hash, lerp, moved, noodle, type Pen, poly, S, seg, smooth, spline } from './pen';
import { BIRO, INK, isBiro, type Look, PAPER, RED } from './places';
import { preben } from './swap';
import { drawObstacle, type Env } from './things';
import { drawText } from './lettering';

const PI = Math.PI, L = (p: Pen, s: string, w: number, c?: string, x = 0, y = 0, r = 0, k = 1): void => p.line(moved(S(s), x, y, r, k), w, c), F = (p: Pen, s: string, col: string, w: number, x = 0, y = 0, r = 0, k = 1): void => p.shape(moved(S(s), x, y, r, k), col, w);
const twice = (p: Pen, seed: number, f: () => void): void => { p.halo = 1.3; p.hx = p.hy = 0; p.begin(seed); f(); p.halo = 0; p.begin(seed); f(); };

/** She is on the wrong side of the street and out of breath. Then she sees who it is. All of it happens below the line he walks on. */
export function late(ctx: Ctx, p: Pen, c: Cam, t: number, hikPx: number, e: Env, sock = false): void {
  const D = c.h - c.ground, z = (D * 0.74) / 384, W = 350 * z, o = restPose(), stop = c.w * 0.36, y = c.ground + D * 0.93; let x: number, seen = false;
  if (t < 1.35) { const k = t / 1.35; x = lerp(-W, stop, 1 - (1 - k) ** 1.6); o.hop = Math.abs(Math.sin(k * PI * 4)) * 0.17; o.tilt = 0.09 * Math.cos(k * PI * 4); o.squash = o.hop < 0.05 ? 0.1 : -0.05; o.lookX = 1; o.lookY = 0; o.lid = 0; o.door = 0.35 + 0.25 * Math.sin(t * 20); }
  else if (t < 2.5) { x = stop; seen = t > 1.95; o.squash = seen ? -0.09 : 0.05 * Math.sin(t * 17); o.door = seen ? 0 : 0.3 + 0.25 * Math.sin(t * 17); o.lookX = seen ? clamp((hikPx - stop - W / 2) / 60, -1, 1) : 0.6; o.lookY = seen ? -1 : 0.6; o.lid = seen ? 0 : 0.5; o.hop = seen ? 0.12 * Math.sin(seg(t, 1.95, 2.15) * PI) : 0; o.chimney = seen ? 0.8 : 0; }
  else { const k = (t - 2.5) / 2.1, s = k * PI * 6; x = lerp(stop, -W * 1.1, k); o.hop = 0.05 + 0.05 * Math.abs(Math.sin(s)); o.tilt = -0.05 * Math.sin(s); o.squash = -0.05; o.lookX = 0.9; o.lookY = -1; o.lid = 0.15; o.lights = [0, 1, 1, 0]; }
  o.sock = sock; ctx.save(); ctx.translate(x, y); ctx.scale(z, z); twice(p, 5 + c.step, () => houseBody(p, o, { ...e, lw: (e.lw * 0.62) / z, night: 1 }));
  if (t < 1.95) for (const k of [0, 1, 2]) { const f = (t * 1.6 + k / 3) % 1; ctx.globalAlpha = 1 - f; p.shape(circle(-30 - f * 60 - k * 6, -60 - f * 30, 9 + 8 * f, 8 + 6 * f), '#fff', 4); } ctx.globalAlpha = 1; // puff, puff
  if (seen && t < 2.5) for (const [a, l] of [[-0.5, 1], [0, 1.2], [0.5, 1]]) p.line({ closed: false, p: [160 + a * 150, -388, 160 + a * 200, -404 - 12 * l, 160 + a * 240, -412 - 24 * l] }, 7); ctx.restore();
}

const HATS: ((p: Pen, w: number) => void)[] = [
  (p, w) => drawHat(p, 0, 0, 0, w), (p, w) => { F(p, '-20,0! -18,-18 -6,-28 10,-26 19,-16 20,0! z', '#3a3550', w); F(p, '-30,-3 0,-6 30,-3 30,3 0,4 -30,3 z', '#3a3550', w); L(p, '-19,-5 0,-7 19,-5', w * 1.5, '#ff5fa2'); }, // a bowler
  (p, w) => { F(p, '-19,0! 0,-12 19,0! 14,-24 34,-22 46,-4 38,-4 26,-10 4,-36 -14,-26 z', '#7ec8ff', w); p.shape(circle(43, 0, 6), '#fff', w); }, (p, w) => { F(p, '-17,0! -17,-40! 17,-40! 17,0! z', '#2b2438', w); F(p, '-28,-3 0,-6 28,-3 28,3 0,4 -28,3 z', '#2b2438', w); L(p, '-17,-9 17,-9', w * 2, '#ffd400'); }, // a top hat
  (p, w) => { F(p, '-16,0! -16,-16! -30,-26 -22,-42 -6,-40 6,-48 20,-40 30,-28 16,-16! 16,0! z', '#fff', w); L(p, '-6,-18 -6,-30', w); L(p, '7,-18 7,-32', w); }, (p, w) => { F(p, '-22,0! -20,-16 0,-22 20,-16 22,0! z', '#00904f', w); F(p, '10,-3 34,-1 36,5 12,4 z', '#00904f', w); p.shape(circle(0, -22, 3), '#00904f', w); }, // a cap
  (p, w) => { F(p, '-14,0! 0,-44! 14,0! z', '#ff5fa2', w); p.fill(circle(-3, -12, 3), '#fff'); p.fill(circle(3, -25, 2.6), '#fff'); p.shape(circle(0, -46, 6), '#ffd400', w); }, (p, w) => { F(p, '-22,0! -26,-26! -11,-13! 0,-32! 11,-13! 26,-26! 22,0! z', '#ffd400', w); for (const x of [-12, 0, 12]) p.fill(circle(x, -5, 2.6), '#12a5a0'); }, // somebody important lives here
];
/** Every hat in the street. They go by overhead, his first. */
export function gust(ctx: Ctx, p: Pen, c: Cam, t: number, lw: number, hikPx: number, look: Look): void {
  p.mono = isBiro(look) ? BIRO : ''; p.paper = '#fff'; p.ink = isBiro(look) ? BIRO : INK; if (t < 2.4) for (let i = 0; i < 9; i++) { const f = (t * 1.5 + hash(i, 1)) % 1, y = c.ground - (0.5 + 3.4 * hash(i, 2)) * c.ppm, x = lerp(-120, c.w + 60, f); ctx.globalAlpha = 0.75 * Math.sin(f * PI); p.halo = 0; p.begin(i); p.line(i % 3 ? { closed: false, p: [x - 60, y, x, y - 2, x + 60, y + 1] } : spline([[x - 70, y], [x, y - 2], [x + 40, y - 12], [x + 26, y - 26], [x + 14, y - 12]], false), 2.6, look === 3 ? '#fff8ea' : '#fff'); } ctx.globalAlpha = 1;
  HATS.forEach((h, i) => { const s = t - 0.15 - i * 0.14; if (s < 0 || s > 2.2) return; const k = s / (1.5 + 0.4 * hash(i, 4)), x = i ? lerp(-60, c.w + 90, k) : lerp(hikPx, c.w + 90, k * k), y = c.ground - (i ? 2.15 + 1.7 * hash(i, 5) + 0.3 * Math.sin(s * 5 + i) : lerp(1.35, 3.1, smooth(k * 1.6))) * c.ppm; if (x > c.w + 80) return; ctx.save(); ctx.translate(x, y); ctx.scale(c.ppm / 100, c.ppm / 100); ctx.rotate(s * (5 + 4 * hash(i, 6)) * (i % 2 ? 1 : -1)); ctx.translate(0, 16); twice(p, i + 3, () => h(p, lw)); ctx.restore(); });
  p.mono = ''; p.ink = INK;
}
/** And at the next door she is wearing all of them. Until he has landed; then one of them is his again. */
export function hatsOnHouse(p: Pen, v: GameView, lw: number, calm: boolean): void {
  const h = v.house, r = v.rare; if (!h || r?.id !== 'gust') return; const o = gagPose(h, v, calm), c = p.ctx; if (Math.abs(o.turn % (PI * 2)) > 0.3) return; c.save(); c.translate(o.dx * 100 + 160, -o.hop * 100 - 56); c.rotate(o.tilt); let y = -(196 + 118) * (1 - o.squash);
  for (const [i, x] of [[1, -72], [4, 66], [7, 6]] as const) { c.save(); c.translate(x + o.bend * 150, y + 5); c.rotate(x * 0.004); c.scale(1.7, 1.7); HATS[i]!(p, lw * 0.8); c.restore(); } y -= 44; for (const i of [5, 2, 6, 3, 0]) { if (i === 0 && r.landed) continue; c.save(); c.translate(4 + o.bend * 190 + Math.sin(v.t * 2 + i) * (calm ? 0 : 3), y); c.rotate(0.12 * Math.sin(i * 2)); c.scale(1.6, 1.6); HATS[i]!(p, lw * 0.8); c.restore(); y -= [30, 0, 26, 46, 0, 26, 40][i] ?? 30; }
  c.restore();
}
/** The lamp post that is tied to her shoelace. It has got used to it. */
export function lampAfter(ctx: Ctx, p: Pen, c: Cam, v: GameView, lw: number, look: Look, e: Env): void {
  const h = v.house; if (!h || h.phase !== 'behind') return; const k = h.p, x0 = lerp(-c.w * 0.45, c.w * 1.06, k), s = (c.ppm / 100) * 0.62, lag = c.calm ? 0.2 : Math.abs(Math.sin((k * 5 - 0.32) * PI)), hop = c.calm ? 0.2 : Math.abs(Math.sin(k * PI * 5)), x = x0 - 235 * s, y = c.ground - c.ppm * (2.35 + lag * 0.85);
  p.mono = isBiro(look) ? BIRO : ''; p.ink = isBiro(look) ? BIRO : INK; p.halo = 0; p.begin(3); p.line(spline([[x + 110 * s, y - 20 * s, 1], [(x + x0) / 2 + 60 * s, y + 6], [x0 + 60 * s, c.ground - c.ppm * (2.35 + hop * 0.75) - 40 * s, 1]], false), 2.6, '#fff');
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(c.calm ? 0.05 : 0.16 * Math.cos((k * 5 - 0.32) * PI)); drawObstacle(p, { key: 1, id: 'lamp', x: 0, w: 0.6, lo: 2.6, hi: 9, t: 0, act: 0 }, { ...e, lw: lw * 1.4 }); ctx.restore(); p.mono = ''; p.ink = INK;
}

/** It was a horse. Origin: its front feet. up: 0..1 how far it has got up. */
function horse(p: Pen, w: number, up: number, run: number, ink: string): void {
  const y = lerp(-46, -92, up), b = Math.sin(run * 2) * 5 * up, fill = '#fff', was = p.ink; p.ink = ink; const leg = (x: number, a: number): void => { const f = Math.sin(a) * 34 * up, l = Math.max(0, Math.cos(a)) * 20 * up; p.tube({ closed: false, p: [x, y + 8 + b, x + f * 0.5 + 5, y * 0.5 + b, x + f + (1 - up) * 20, -4 - l] }, 8, fill, w); F(p, '-7,-7! 7,-7! 10,3! -8,3! z', ink, w * 0.6, x + f + (1 - up) * 20, -1 - l); };
  leg(-168, run + 2.6); leg(-34, run + 0.6); const tail = Math.sin(run * 1.3) * 12; p.line(spline([[-188, y - 18 + b], [-214, y - 26 + tail], [-222, y + 18 + tail], [-236, y + 34 + tail]], false), w * 1.4); p.line(spline([[-188, y - 14 + b], [-206, y - 6 + tail], [-210, y + 26 + tail]], false), w * 1.2);
  p.shape(spline([[-190, y - 20 + b], [-150, y - 34 + b], [-90, y - 24 + b], [-40, y - 34 + b], [-14, y - 16 + b], [-26, y + 16 + b], [-90, y + 24 + b], [-160, y + 20 + b], [-188, y + 4 + b]], true), fill, w * 1.1); leg(-150, run); leg(-52, run + 3.4);
  const hx = -6 + b * 0.6, hy = y - 74 * lerp(0.35, 1, up) + b; p.shape(spline([[-44, y - 26 + b, 1], [-26, y - 58 + b], [hx - 12, hy - 14], [hx + 6, hy - 18], [hx + 46, hy + 8], [hx + 44, hy + 22], [hx + 22, hy + 24], [hx + 4, hy + 16], [-10, y - 14 + b, 1]], true), fill, w * 1.1); for (const d of [-2, 8]) F(p, '-6,4! 0,-18! 6,4! z', fill, w, hx + d, hy - 16, 0.1); p.shape(circle(hx + 14, hy - 1, 6.4), '#fff', w * 0.8); p.fill(circle(hx + 16, hy, 2.6), ink); p.fill(circle(hx + 40, hy + 12, 1.8), ink); L(p, '0,0 -8,3 -16,1', w * 0.8, undefined, hx + 42, hy + 20);
  for (let i = 0; i < 5; i++) p.line({ closed: false, p: [lerp(-44, hx - 14, i / 4), lerp(y - 28, hy - 14, i / 4) + b, lerp(-54, hx - 26, i / 4), lerp(y - 34, hy - 22, i / 4) + b, lerp(-58, hx - 30, i / 4), lerp(y - 26, hy - 14, i / 4) + b] }, w); // a mane, sort of
  for (const [a, c] of [[-150, -70], [-120, -40], [-90, -96]]) p.line({ closed: false, p: [a, y - 40 + b, (a + c) / 2, y - 6 + b, c, y + 28 + b] }, w * 1.5); p.line({ closed: false, p: [-140, y + 26 + b, -90, y - 8 + b, -30, y - 40 + b] }, w * 1.5); p.ink = was; // nobody has rubbed those out
}
export function drawHorse(p: Pen, v: GameView, o: Pose, w: number, calm: boolean, look: Look, e: Env): void { // origin: rare.x on the pavement
  const r = v.rare!, up = r.phase === 'up' ? smooth(r.t / 1) : r.phase === 'down' ? 1 - smooth(r.t / 0.9) : 1, run = r.phase === 'ride' ? v.hik.x * 2.6 : 0, ink = isBiro(look) ? BIRO : INK; if (up < 0.06) { p.ctx.save(); p.ctx.translate(-92, 0); drawObstacle(p, { key: 1, id: 'crossout', x: 0, w: 0.9, lo: 0, hi: 1.5, t: r.t, act: 0 }, e); p.ctx.restore(); return; }
  const was = p.mono; p.mono = ''; horse(p, w, up, calm ? 0.6 : run, ink); if (r.phase === 'ride') { const c = p.ctx, bob = calm ? 0 : Math.sin(run * 2 + 0.7) * 7; const q: Pose = { ...o, legs: 9, body: 68, footL: [-24, -12, 1.2], footR: [25, -14, 0.9], lean: -0.08 + 0.05 * Math.sin(run), bend: 0, rot: 0, dy: 0, handL: [-20, 40 + (calm ? 0 : Math.sin(v.t * 9) * 8)], elbowL: 8, handR: [22, 16], eyes: 'proud', mouth: 'smug', held: 0, cover: 0, cheekL: 0, cheekR: 0, red: 0 }; q.hat = [0, 3 + Math.max(0, bob), 0.2]; p.ink = INK; c.save(); c.translate(-98, -118 - bob); c.scale(-1, 1); drawHik(p, q, w); c.restore(); } p.mono = was; // facing the wrong way, and waving
}

/** Preben is out for a walk as well. On the garden wall, asleep. Origin: under his feet, on the pavement. */
export function sleepwalker(p: Pen, v: GameView, w: number, calm: boolean): void {
  const h = v.hik, c = p.ctx, s = v.rare!.x * 5.2, wob = !calm && h.sinceHic < 0.8 ? Math.sin(h.sinceHic * 16) * 0.34 * (1 - h.sinceHic / 0.8) : 0; c.save(); c.translate(0, -96); c.rotate(wob + (calm ? 0 : Math.sin(s * 0.5) * 0.05)); preben(p, w, { walk: s, arms: 1 }); c.restore();
  if (p.halo <= 0) for (const i of [0, 1]) { const f = calm ? 0.3 + 0.4 * i : (v.t * 0.4 + i * 0.5) % 1; c.globalAlpha = Math.min(1, 3 * (1 - f)); drawText(c, 'z', 24 + f * 26, -238 - f * 50, 22 + 18 * f, { weight: 0.17, color: INK, halo: '#fff', seed: i }); c.globalAlpha = 1; }
}
/** Somebody is walking about in there. In the window downstairs, light on, light off. */
export function visitorIn(p: Pen, v: GameView): void { // origin: her left wall
  const h = v.house; if (v.rare?.id !== 'friend' || !h || h.phase !== 'tag') return; const o = gagPose(h, v, false), s = h.p * 2.25, c = p.ctx; if (Math.abs(o.turn % (PI * 2)) > 0.3) return; c.save(); c.translate(o.dx * 100, -o.hop * 100 - 56); const on = s > 1.05 && s < 1.95; p.fill(poly([154, -82, 232, -84, 232, -29, 154, -29]), on ? '#fff6b8' : '#1d2740'); if (on) { c.beginPath(); c.rect(154, -84, 78, 55); c.clip(); c.translate(lerp(150, 236, (s - 1.05) / 0.9), -6); c.scale(0.62, 0.62); p.fill(S('-22,0! -24,-60 0,-84 24,-60 22,0! z'), INK); p.fill(circle(2, -98, 17), INK); p.fill(S('-16,-104! 0,-116 18,-104! 8,-132 -30,-130 -40,-112 z'), INK); p.line({ closed: false, p: [10, -68, 30, -70, 50, -68] }, 9, INK); } c.restore();
}

/** A hand, out of the top of the picture, with the red pencil. It thinks that this is a door. */
export function artist(ctx: Ctx, p: Pen, c: Cam, v: GameView, look: Look): void {
  const r = v.rare!, t = r.t, u = c.w / 390, k = c.ppm / 100, X = sx(c, r.x), Y = c.ground, path = spline([[-54, 0, 1], [-56, -110, 1], [-52, -222, 1], [4, -228, 1], [56, -220, 1], [54, -100, 1], [57, 0, 1]], false), door = (reveal: number, open: number): void => { ctx.save(); ctx.translate(X, Y); ctx.scale(k, k); p.halo = 0; p.mono = ''; p.amp = 0.8; if (reveal >= 1) { p.begin(4); p.fill(poly([-54, 0, -54, -222, 56, -221, 56, 0]), open > 0 ? '#120e1a' : '#fffdf4'); if (open > 0) { const q = Math.cos(open * 1.5); p.fill(poly([-54, 0, -54, -222, -54 + 110 * q, -222 - 10 * (1 - q), -54 + 110 * q, 12 * (1 - q)]), '#fffdf4'); p.begin(6); p.line(poly([-54, 0, -54, -222, -54 + 110 * q, -222 - 10 * (1 - q), -54 + 110 * q, 12 * (1 - q)]), 4.4, RED); } } p.begin(5); p.line(path, 9, PAPER, 1, 0, reveal); p.begin(5); p.line(path, 5.4, RED, 0.8, 0, reveal); if (reveal > 0.95 && !open) { p.line(circle(38, -106, 6), 4.6, RED); drawText(ctx, '7', 0, -150, 44, { weight: 0.14, color: RED, align: 'center', seed: 3 }); } ctx.restore(); };
  const hand = (hx: number, hy: number, tool: 'pencil' | 'rubber', rot = 0): void => { ctx.save(); ctx.translate(hx, hy); ctx.scale(u * 1.25, u * 1.25); p.mono = ''; p.paper = '#fff'; p.ink = INK; p.amp = c.calm ? 0 : 0.6; const w = 3.2, skin = '#ffd2b0'; twice(p, 8, () => { p.tube(spline([[96, -96], [150, -260], [170, -620], [190, -1100]], false), 74, '#7ec8a0', w * 1.2); for (const q of [0, 1]) p.line({ closed: false, p: [60, -128 - q * 12, 104, -118 - q * 12, 148, -132 - q * 12] }, w, INK); ctx.save(); ctx.rotate(rot);
      if (tool === 'pencil') { p.shape(poly([4, -14, 14, -4, 86, -92, 74, -102]), RED, w); p.shape(poly([0, 0, 4, -14, 14, -4]), '#f3d9b0', w); p.fill(poly([0, 0, 1.6, -5, 5.4, -2]), RED); } else p.shape(poly([-20, -26, 26, -30, 30, 0, -16, 4]), '#ff8ab3', w); ctx.restore();
      p.shape(spline([[34, -40], [26, -62], [44, -92], [82, -112], [124, -106], [136, -76], [116, -48], [74, -32]], true), skin, w * 1.1); p.tube(noodle(66, -96, 24, -34, -9), 17, skin, w); p.tube(noodle(92, -82, 46, -26, -7), 17, skin, w); p.tube(noodle(112, -62, 72, -22, -5), 16, skin, w); p.tube(noodle(78, -58, 34, -42, 9), 16, skin, w); if (p.halo <= 0) { L(p, '-5,-4 3,-6 6,0', w * 0.8, INK, 29, -40, 0.6); L(p, '98,-66 108,-60', w); } }); ctx.restore(); };
  if (r.phase === 'draw') { const f = clamp((t - 0.35) / 1.2), m = path.p.length / 2, i = Math.min(m - 1, Math.floor(f * (m - 1))), come = 1 - smooth(t / 0.35); door(f, 0); if (t < 1.8) hand(X + path.p[i * 2] * k, Y + path.p[i * 2 + 1] * k - come * c.h * 0.6, 'pencil', 0.03 * Math.sin(t * 40)); }
  else if (r.phase === 'wait') { door(1, 0); hand(X + 74 * u, Y - 236 * k - 12 * u, 'pencil', 0.12 + 0.1 * Math.max(0, Math.sin(t * 9))); } // drums with its fingers
  else if (r.phase === 'in') { door(1, 1 - smooth(t / 0.35)); hand(X + 74 * u, Y - 236 * k - 12 * u - smooth(t / 0.6) * c.h * 0.7, 'pencil'); }
  else if (r.phase === 'out') { if (t < 1.6) { ctx.globalAlpha = 1 - smooth((t - 1.1) / 0.5); door(1, 1 - smooth((t - 0.5) / 0.3)); ctx.globalAlpha = 1; } }
  else if (r.phase === 'rub') { const a = smooth(t / 0.3) * (1 - smooth((t - 1.9) / 0.4)), D = c.h - c.ground, twiceOver = Math.sin(t * 16); hand(c.w * 0.4 + twiceOver * c.w * 0.2, c.ground + D * 0.42 + Math.cos(t * 7) * 8 - (1 - a) * c.h * 0.8, 'rubber', 0.1 * twiceOver); for (let i = 0; i < 9; i++) if (a > 0.6) { p.halo = 0; p.begin(i); p.fill(moved(poly([-4, -1.4, 4, -1.6, 3.6, 1.6, -4, 1.4]), c.w * (0.16 + 0.55 * hash(i, 2)), c.ground + D * (0.44 + 0.1 * hash(i, 3)), i * 2), '#ff8ab3'); } }
  p.halo = 0; void look; void poseOf;
}
