// Two evenings that come once: the house is walking home and Hik is the house; and the evening without hiccups, at the wrong door. And Preben, on his own two feet.
import type { GameView, HikView, HouseView } from '../contract';
import { drawHat, drawHik, drawKey, stand } from './hik';
import { houseBody, restPose } from './house';
import { circle, clamp, lerp, moved, noodle, type Pen, poly, S, smooth, spline } from './pen';
import { INK } from './places';
import { drawText } from './lettering';
import type { Env } from './things';
import { HAT_SIZE, type Ride } from './juice';

const K = 0.285; // she is as big as he is
/** She walks as he does: one shoe, a little late. Origin: the middle of his feet, cm, y down. */
export function houseWalks(p: Pen, v: HikView, e: Env, ride?: Ride): void {
  const o = restPose(), c = p.ctx, s = v.stride, full = clamp(v.hold / 0.9); let rot = 0, dx = 0; o.lights = [1, 1, 1, 1]; o.lookX = 0.7; o.lookY = 0.4; o.lid = 0.3;
  if (v.mode === 'walk' || v.mode === 'visit') { o.hop = Math.abs(Math.sin(s)) * 0.24; o.tilt = Math.sin(s * 0.5) * 0.09; o.bend = Math.sin(s * 0.5 - 0.6) * 0.1; o.squash = 0.05 * Math.cos(s * 2); if (v.sinceLand < 0.25) { o.squash = 0.4 * (1 - smooth(v.sinceLand / 0.25)); o.hop = 0; o.lid = 0.9; } }
  if (v.mode === 'air') { const z = ride && Math.abs(ride.t - v.sinceHic) < 0.06 ? ride.t : v.sinceHic; o.squash = z < 0.045 ? 0.42 : -0.2 * (1 - smooth((z - 0.05) / 0.25)); o.lid = 0; o.lookY = v.vy > 0 ? -1 : 1; o.door = z < 0.35 ? Math.sin((z / 0.35) * Math.PI) : 0; o.toss = z < 0.3; o.chimney = v.vy > 0 ? 0.9 : 0.3; o.tilt = 0.08 * Math.sin(z * 9); if (v.spin) rot = v.spin; if (z < 0.05 && ride) dx = 0; }
  if (v.holding) { o.breath = 0.3 + 0.7 * full; o.squash = 0.12 + 0.05 * full; o.hop = 0; o.bend = 0; o.tilt = 0; o.lid = 0; if (v.big) o.chimney = 1; else if (!e.calm) dx = (Math.sin(v.hold * 70) * full + Math.sin(v.hold * 41) * v.strain) * 5; }
  if (v.mode === 'cured') { o.lid = 0.2; o.lookY = 0; }
  if (v.stumble) rot = 0.4 * Math.sin(v.stumble * Math.PI);
  if (v.mode === 'fall' || v.mode === 'sit' || v.mode === 'asleep') { const t = v.fall?.t ?? 9; if (t < 0.5) rot = lerp(0.4, 1.0, smooth(t / 0.4)); else { rot = -0.24; o.squash = 0.12 * (1 - smooth((t - 0.5) / 0.3)); } o.lid = v.mode === 'asleep' ? 1.2 : 0.5; o.lookX = 0.6; o.lookY = 0.5; if (v.mode === 'asleep') o.lights = [1, 0, 0, 0]; }
  c.save(); c.scale(K, K); c.rotate(rot); c.translate(-172 + dx, 0); houseBody(p, o, { ...e, lw: (e.lw * 0.8) / K, night: 1 }); // she is on her way home. No nightcap
  if (v.hats) for (let i = 0; i < Math.min(3, v.hats); i++) { c.save(); c.translate(236, -392 - o.hop * 100 - o.chimney * 58 - i * 46); c.rotate(0.12 * Math.sin(s * 0.5 - i)); c.scale(2.6 * HAT_SIZE[i], 2.6 * HAT_SIZE[i]); drawHat(p, 0, 0, 0, e.lw * 1.2); c.restore(); }
  c.restore();
  if (v.mode === 'visit' && v.y < 0.05) { c.save(); c.translate(38, -84); drawKey(p, 0, 0, e.lw); c.restore(); p.tube(noodle(26, -58, 38, -84, 5), 4, '#fff', e.lw * 0.6); } // out of the letter box, on a string
}
/** And he stands where she always stands, 3.6 m high, asleep on his feet, with a keyhole. */
export function hikStands(p: Pen, h: HouseView, v: GameView, e: Env): void {
  const o = stand(), c = p.ctx, over = h.phase === 'turn' || h.phase === 'tag', s = h.phase === 'turn' ? h.p * 0.35 : h.phase === 'tag' ? 0.35 + h.p * 2.25 : 0, t = e.calm ? 0 : v.t, z = 2.62, up = over && s > 0.12 && s < 1.9, lw = e.lw / z * 1.35;
  o.lean = Math.sin(t * 1.1) * 0.05 - 0.04; o.bend = Math.sin(t * 1.1 - 0.5) * 0.07; o.eyes = 'shut'; o.mouth = 'sleep'; o.handL = [-14, -26]; o.handR = [21, 12]; o.hat = [1 + Math.sin(t * 1.1 - 1), 0, 0.12]; o.body = 71 + Math.sin(t * 1.6) * 1.4; o.wide = 1.12;
  if (up) { const k = Math.sin(clamp((s - 0.12) / 0.4) * Math.PI); o.eyes = 'pop'; o.mouth = s < 0.5 ? 'hic' : 'dots'; o.lookX = clamp((v.hik.x - h.x - 1.6) / 1.2, -1, 1); o.lookY = v.hik.y > 2.6 ? -1 : 0.6; o.dy = 7 * k; o.hat = [0, 12 * k, 0.1]; o.handL = [-20, 20]; }
  c.save(); c.translate(172, 0); c.scale(z, z); drawHik(p, o, lw); // the keyhole is where the x always was
  const y = -(o.legs + 13) - o.dy, x = -3 + o.lean * 12; p.shape(circle(x, y, 8.4, 10), '#ffd400', lw); p.fill(circle(x, y - 2.4, 2.7), INK); p.fill(poly([x - 1.6, y - 2, x + 1.6, y - 2, x + 2.6, y + 6, x - 2.6, y + 6]), INK);
  if (p.halo <= 0) drawText(c, '7', x + 14, y + 22, 13, { weight: 0.16, color: INK, seed: 2 }); c.restore();
  if (!up && p.halo <= 0) for (const i of [0, 1, 2]) { const f = e.calm ? 0.2 + 0.3 * i : (t * 0.3 + i * 0.33) % 1; c.globalAlpha = Math.min(1, 4 * f, 3 * (1 - f)); drawText(c, 'z', 236 + f * 44 + i * 6, -250 - f * 110, 34 + 34 * f, { weight: 0.17, color: e.pal?.fence ?? '#fff', halo: INK, seed: i }); } c.globalAlpha = 1;
}

/** Preben, upright. He is not angry. walk: radians; arms: 0 down, 1 straight out in front, as they do. */
export function preben(p: Pen, w: number, o: { walk?: number; arms?: number; awake?: boolean; gown?: string; look?: number; face?: 1 | -1; folded?: boolean }): void { // folded: his arms are, and he does not smile
  const c = p.ctx, s = o.walk === undefined ? 0 : Math.sin(o.walk), a = o.arms ?? 0, gown = o.gown ?? '#ffd400'; c.save(); c.scale(o.face ?? 1, 1);
  for (const k of [s, -s]) { p.tube(noodle(0, -40, k * 17, -6 - Math.max(0, k) * 5, 5), 8, gown, w * 0.85); p.shape(moved(S('-8,-5 4,-7 17,-3 17,4! -9,4! z'), k * 17, -4 - Math.max(0, k) * 5), '#c98a5a', w * 0.8); }
  p.shape(spline([[-19, -84], [0, -92], [19, -84], [27, -52], [23, -32, 1], [-24, -32, 1], [-27, -54]], true), gown, w); L(p, '-4,-66 3,-61', w * 0.8); L(p, '3,-66 -4,-61', w * 0.8); if (o.gown) { p.line(S('-24,-52 0,-49 26,-53'), w * 2, '#fff'); p.line(S('2,-90 -2,-70 1,-34'), w * 0.9); }
  if (!o.folded) for (const k of [-7, 7]) p.tube(noodle(k, -78, lerp(k + 22 * Math.sign(k), 44 + k * 0.6, a), lerp(-46, -79 + k * 0.5, a), 3), 7, gown, w * 0.85), p.shape(circle(lerp(k + 22 * Math.sign(k), 49 + k * 0.6, a), lerp(-42, -79 + k * 0.5, a), 6), '#c98a5a', w * 0.75);
  c.translate(3, -110); p.shape(S('-19,2 -16,-14 0,-20 16,-13 19,3 12,18 -10,19 z'), '#c98a5a', w); p.shape(S('-20,4 -8,8 6,7 20,4 18,22 2,34 -16,24 z'), '#fff', w * 0.9); p.shape(circle(3, 3, 5.4, 4.6), '#e8885a', w * 0.7);
  if (o.awake) for (const x of [-6, 9]) { p.shape(circle(x, -5, 4.8), '#fff', w * 0.6); p.fill(circle(x + (o.look ?? 0) * 2, -4, 2), p.ink); } else { L(p, '-11,-5 -6,-2 -2,-5', w * 0.8); L(p, '5,-5 9,-2 14,-5', w * 0.8); }
  L(p, o.folded ? '-6,17 1,13.5 8,17' : o.awake ? '-5,14 1,17 7,13' : '-3,14 3,14', w * 0.9); p.shape(S('-19,-9 0,-15 18,-8! 12,-26 -8,-40 -34,-30 -20,-24 z'), '#2742e8', w * 0.9); p.shape(circle(-35, -28, 5.4), '#fff', w * 0.7); c.restore();
}
const L = (p: Pen, s: string, w: number): void => p.line(S(s), w);
/** No hiccups tonight: ruler lines, a key that goes in, and the wrong house. Origin: its left wall. t: seconds since the key went in. */
export function nextDoor(p: Pen, t: number, e: Env): void {
  const w = e.lw * 0.6, amp = p.amp, c = p.ctx, open = smooth((t - 1) / 0.35), R = (x: number, y: number, a: number, b: number, col: string): void => p.shape({ closed: true, p: [x, y, x + a / 2, y, x + a, y, x + a, y + b / 2, x + a, y + b, x + a / 2, y + b, x, y + b, x, y + b / 2] }, col, w, '#4c4844', 0, 0); p.amp = 0; p.ink = '#4c4844';
  R(0, -262, 320, 262, '#b98f7c'); for (let y = -250; y < -10; y += 16) p.line({ closed: false, p: [2, y, 160, y, 318, y] }, 0.8, '#a37865', 1); p.shape({ closed: true, p: [-16, -262, 160, -372, 336, -262] }, '#6d6a6b', w, '#4c4844', 0, 0); R(222, -372, 26, 60, '#b98f7c');
  for (const [x, y] of [[84, -224], [210, -224], [150, -118]] as const) { R(x, y, x === 150 ? 130 : 58, 64, '#dfe9ee'); p.line({ closed: false, p: [x + (x === 150 ? 65 : 29), y, x + (x === 150 ? 65 : 29), y + 64] }, w); for (const k of [0, 1]) p.fill({ closed: true, p: [x + (k ? (x === 150 ? 130 : 58) : 0), y, x + (k ? (x === 150 ? 106 : 46) : (x === 150 ? 24 : 12)), y, x + (k ? (x === 150 ? 130 : 58) : 0), y + 64] }, '#c9b8d8'); }
  R(136, -8, 170, 8, '#8d9a7e'); for (let i = 0; i < 4; i++) p.shape(circle(158 + i * 41, -26, 17), '#6f8662', w, '#4c4844', 0, 0); // four bushes, all the same
  R(14, -118, 62, 118, open > 0.02 ? '#ffe9a8' : '#4f6f64'); if (open > 0.02) { c.save(); c.beginPath(); c.rect(14, -118, 62, 118); c.clip(); c.translate(46, 0); c.scale(0.86, 0.86); p.ink = INK; preben(p, e.lw * 0.9, { awake: true, gown: '#9b3fe0', look: -1, face: 1 }); p.ink = '#4c4844'; c.restore(); const k = Math.cos(open * 1.7); p.shape({ closed: true, p: [76, -118, 76, 0, 76 - 62 * k, 8 * (1 - k), 76 - 62 * k, -118 - 7 * (1 - k)] }, '#4f6f64', w, '#4c4844', 0, 0); }
  else { p.fill(circle(22, -56, 3.6), '#d8c890'); if (t >= 0) { c.save(); c.translate(18, -56); c.scale(1, Math.cos(smooth(t / 0.6) * Math.PI * 0.5) * 0.7 + 0.3); p.ink = INK; drawKey(p, -20, 0, e.lw * 0.9); c.restore(); } }
  p.shape(circle(99, -92, 15), '#fff', w, '#4c4844', 0, 0); drawText(c, '9', 99, -82, 27, { weight: 0.13, align: 'center', color: '#4c4844', drunk: 0, seed: 2 }); p.amp = amp; p.ink = INK;
}
