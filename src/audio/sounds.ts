// The things in the street, by name. Each call gives a slightly different one. Who plays what is in instruments.ts, lids are in lids.ts.
import { VOICES } from './voices';
import { between, clamp, creak, mix, noise, pick, sing, strike, through, unit, hz, type Curve, type Modes } from './dsp';

export { INST, LO, type Inst } from './instruments';
import { LO } from './instruments';
import { tone } from './tone';
import type { MORE } from './passing';
import { RATTLES } from './tin';
export const HI = 44100;

type Buf = Float32Array;
const mm = [280, 1080, 2250];
const u = unit;

// ---------- materials
const WOOD: Modes = [[210, 1, 0.12], [345, 0.9, 0.1], [520, 0.8, 0.08], [810, 0.6, 0.06], [1240, 0.35, 0.04]];
const HINGE: Modes = [[620, 1, 0.05], [1130, 0.9, 0.05], [1720, 0.7, 0.04], [2540, 0.4, 0.03]];
const IRON: Modes = [[540, 0.7, 0.35], [912, 1, 0.4], [1487, 0.8, 0.3], [2210, 0.6, 0.25], [3340, 0.3, 0.15]];
const LAMP: Modes = [[311, 0.7, 0.9], [529, 1, 0.7], [847, 0.8, 0.6], [1376, 0.5, 0.4], [2230, 0.3, 0.2]];
const PLASTIC: Modes = [[505, 1, 0.045], [1010, 0.8, 0.035], [1540, 0.5, 0.03], [2110, 0.4, 0.02]];
const BIN: Modes = [[190, 1, 0.12], [277, 0.9, 0.1], [418, 0.9, 0.09], [655, 0.7, 0.06], [1020, 0.4, 0.04]];
const GLASS: Modes = [[1720, 1, 0.3], [2690, 0.6, 0.2], [4120, 0.4, 0.12]];
const by = (m: Modes, k: number, l = 1): Modes => m.map(([f, a, t]) => [f * k, a, t * l]);
const hit = (d: number, m: Modes, soft = 0.0005): Buf => u(strike(HI, d, m, soft));
const air = (d: number, env: Curve, f: Curve, q = 1, grain = 0): Buf => u(noise(HI, d, env, f, q, grain));
const say = (d: number, f0: Curve, f: Curve[], a: Curve = [0, 0, 0.12, 1, 0.7, 0.8, 1, 0], more = {}): Buf => u(sing(HI, { d, f0, a, f, br: 0.03, tilt: 2600, ...more }));
const M = (...p: [Buf, number, number][]): Buf => mix(HI, p);
const knock = (k = 1): Buf => M([hit(0.16, by(WOOD, k)), 0, 1], [air(0.012, [0, 1, 1, 0], 1800, 1), 0, 0.25]);
/** Something small and bright: 9 ms of it between two frequencies, swelling and fading, with nothing over 6 kHz in it. A tick, and no click
 *  (3 ms of it with hard edges is what tools/audio-render.py counts as a click, and it is right). */
const tick = (lo: number, hi: number, d = 0.009): Buf => { const x = air(d, [0, 0, 0.25, 1, 0.55, 0.6, 1, 0], between(lo, hi), 2.5), k = 1 - Math.exp((-2 * Math.PI * 4500) / HI); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += (x[i]! - a) * k; b += (a - b) * k; x[i] = b; } return u(x); };
/** The top of a landing: sole on stone, where a phone is clearest. */
const pat = (): Buf => tick(2500, 3800);
/** What only a landing has: grit under a sole, 5 to 7 kHz, where nothing else on this street is. Soft at both ends, so it is no click; it is heard because it is alone up there, not because it is loud. */
const grit = (): Buf => air(0.03, [0, 0, 0.2, 1, 0.5, 0.5, 1, 0], [0, between(5600, 6400), 1, between(5200, 5800)], 4);
/** A window pane with a light going on behind it, as a note. */
export const pane = (f: number): Buf => hit(0.16, [[f, 1, 0.14], [2500, 0.5, 0.05], [3700, 0.3, 0.02]], 0.002);
/** What can be heard as a note in things that are picked up or called out: the glass after the water, and the two who shout "hey". index.ts moves them to the nearest step of the key. */
export const GLUG = 93, HEY = [62, 69];

const sorryFrom = (m: Modes, k: number): Buf => u(through(HI, M([say(0.13, [0, 250 * k, 1, 235 * k], mm), 0, 0.8], [say(0.24, [0, 330 * k, 0.4, 320 * k, 1, 240 * k], mm), 0.17, 1]), m.map(([f, a]) => [f, a, 0.04]), 0.35));
/** A bell with the slightly sour overtones of a bicycle or a front door. */
export const bell = (f: number, d = 0.9): Buf => M(
  [hit(d, [[f, 1, d], [f * 1.004, 0.6, d * 0.8], [f * 2.76, 0.45, d * 0.35], [f * 5.4, 0.2, d * 0.15]]), 0, 1], [air(0.01, [0, 1, 1, 0], 4000, 1), 0, 0.12]);

/** What counts him down, a different thing every run: a tongue off the roof of the mouth, knuckles, or a drop. */
export const cluck = (f: number, how: number): Buf =>
  how === 1 ? M([hit(0.1, [[f, 1, 0.06], [f * 1.51, 0.6, 0.04], [f * 2.8, 0.35, 0.015]], 0.0005), 0, 1], [air(0.01, [0, 1, 1, 0], 1500, 1), 0, 0.35]) // knuckles on a fence
    : how === 2 ? M([say(0.07, [0, f * 0.82, 0.3, f, 1, f * 1.004], [f * 1.1, 2100], [0, 0, 0.2, 1, 1, 0], { oq: 0.75, br: 0.02 }), 0, 1], [hit(0.03, [[f * 2, 1, 0.015]]), 0, 0.3]) // a drop in a bucket
      : M([hit(0.13, [[f, 1, 0.1], [f * 2.02, 0.45, 0.05], [f * 3.1, 0.18, 0.025]], 0.001), 0, 1], [air(0.014, [0, 1, 1, 0], [0, 2600, 1, 1400], 1.5), 0, 0.3]);

/** What was heard at the door: the house on F sharp, and him that many cents under it. */
export function twoNotes(cents: number): Buf {
  const g = hz(66), h = g * 2 ** (-cents / 1200), d = clamp(1.6 / Math.max(0.1, g - h), 1.5, 2.6); // long enough for one slow beat
  const n = Math.floor(d * LO), b = new Float32Array(n), w = 6.28318 / LO;
  const voice = (f: number, i: number): number => Math.sin(w * f * i) + 0.55 * Math.sin(w * 2 * f * i) + 0.2 * Math.sin(w * 3 * f * i);
  for (let i = 0; i < n; i++) b[i] = Math.min(1, (i / n) * 30, (1 - i / n) * 4) * (voice(g, i) + voice(h, i));
  return u(b);
}

export const KIT = {
  // feet
  shoe: () => { const k = between(0.93, 1.07); return M([hit(0.06, [[330 * k, 1, 0.034], [760 * k, 0.8, 0.024], [1320 * k, 0.42, 0.014], [2300 * k, 0.1, 0.008]], 0.0028), 0, 1], [air(0.045, [0, 0.4, 0.35, 1, 1, 0], [0, between(1100, 1600), 1, 800], 1), between(0.022, 0.036), between(0.18, 0.34)]); },
  // What he comes down on has its body where a phone can play it (350 Hz and up). A little of what was below is left for headphones.
  sock: () => { const k = between(0.95, 1.06); return M([hit(0.07, [[188 * k, 0.3, 0.045], [372 * k, 1, 0.045], [585 * k, 0.7, 0.03], [870 * k, 0.28, 0.018]], 0.004), 0, 0.8], [air(0.07, [0, 0, 0.25, 1, 1, 0], [0, 650, 1, 1250], 0.8), 0, 0.55]); },
  pshoe: () => { const k = between(0.9, 1.1); return M([hit(0.05, [[620 * k, 1, 0.022], [1150 * k, 0.7, 0.012]], 0.003), 0, 0.9], [air(0.07, [0, 0, 0.25, 1, 1, 0], [0, 1500 * k, 1, 2000 * k], 0.9), 0, 0.45]); },
  psock: () => air(0.1, [0, 0, 0.35, 1, 1, 0], [0, between(1000, 1300), 1, between(750, 950)], 0.9),
  cshoe: () => hit(0.05, [[880, 1, 0.03], [1760, 0.4, 0.02]]), // cured: both feet the same, and in tune
  land: () => M([hit(0.16, by([[176, 0.35, 0.11], [358, 1, 0.1], [540, 0.9, 0.07], [835, 0.6, 0.04], [1260, 0.22, 0.022]], between(0.93, 1.08)), 0.003), 0, 1], [pat(), 0, between(0.4, 0.52)], [grit(), 0.006, between(0.26, 0.34)], [air(0.1, [0, 0.2, 0.15, 1, 1, 0], [0, between(900, 1300), 1, 450], 0.8), 0, between(0.25, 0.4)], [air(0.05, [0, 0, 0.3, 1, 1, 0], 900, 0.8), 0.045, 0.3]),
  // most landings are nothing to speak of: both feet, one after the other, and the knees
  alight: () => { const k = between(0.88, 1.12), t = between(0.018, 0.045); return M([hit(0.1, [[200 * k, 0.3, 0.06], [384 * k, 1, 0.06], [640 * k, 0.75, 0.04], [985 * k, 0.3, 0.022]], 0.004), 0, 0.9], [hit(0.09, [[425 * k, 1, 0.05], [735 * k, 0.6, 0.03]], 0.005), t, 0.6], [pat(), 0, between(0.24, 0.32)], [grit(), 0.006, between(0.2, 0.27)], [air(0.08, [0, 0, 0.3, 1, 1, 0], [0, 900, 1, 500], 0.8), 0.01, between(0.2, 0.4)]); },
  oof: () => say(0.14, [0, 330, 1, 190], [[0, 520, 1, 330], [0, 900, 1, 700], 2400], [0, 0, 0.1, 1, 1, 0], { br: 0.15 }),
  scuff: () => air(0.19, [0, 0, 0.15, 1, 0.6, 0.5, 1, 0], [0, 2300, 1, 700], 1, 260),
  // he trips: a toe, and then the feet try to catch up with the rest of him
  stagger: () => { const p: [Buf, number, number][] = [[hit(0.09, [[540, 1, 0.03], [1220, 0.8, 0.02], [2050, 0.5, 0.012]]), 0, 1], [air(0.1, [0, 0, 0.15, 1, 1, 0], [0, 2300, 1, 900], 1, 260), 0.02, 0.4]]; let t = 0.1; for (let i = 0; i < 4; i++) { const k = i % 2 ? 0.8 : 1.05; p.push([hit(0.06, [[330 * k, 1, 0.03], [760 * k, 0.8, 0.02], [1480 * k, 0.5, 0.012]]), t, 0.75 - i * 0.13]); t += [0.07, 0.11, 0.19, 0][i]! * between(0.85, 1.15); } return M(...p); },
  gasp: () => air(0.24, [0, 0, 0.75, 1, 1, 0], [0, 800, 1, between(1500, 2100)], 2.4),
  relay: () => M([hit(0.03, [[1330, 1, 0.012], [2450, 0.8, 0.01], [3900, 0.4, 0.006]]), 0, 1], [hit(0.03, [[1090, 1, 0.012], [2050, 0.7, 0.01]]), 0.07, 0.5]),
  plank: () => knock(1.35),
  bottle: () => hit(0.35, by(GLASS, between(0.8, 0.84))),
  pen: () => M([hit(0.02, [[2300, 1, 0.007], [3600, 0.7, 0.005]]), 0, 1], [hit(0.02, [[1800, 1, 0.007]]), 0.055, 0.6]),
  stroke: () => air(0.26, [0, 0, 0.08, 1, 0.7, 0.7, 1, 0], [0, 2100, 0.8, 3100, 1, 2600], 1.3, 700),
  strokelet: () => air(0.09, [0, 0, 0.2, 1, 1, 0], [0, 3000, 1, 2200], 1.3, 800),
  chirp: () => { const f = between(2700, 3300), p: [Buf, number, number][] = []; for (let i = 0; i < pick([2, 3, 3, 5]); i++) p.push([say(0.06, [0, f, 0.4, f * 1.25, 1, f * 0.9], [f * 1.1], [0, 0, 0.3, 1, 1, 0], { oq: 0.8, br: 0, tilt: 4000 }), i * 0.1, 1 - i * 0.12]); return M(...p); },
  // the red pencil
  circle: () => M([air(0.33, [0, 0.3, 0.1, 1, 0.45, 0.5, 0.6, 1, 0.95, 0.8, 1, 0], [0, 2000, 0.3, 3700, 0.55, 1900, 0.85, 3600, 1, 2600], 1.6, 620), 0, 1], [air(0.09, [0, 0.5, 0.3, 1, 1, 0], [0, 2500, 1, 3600], 1.5, 700), 0.37, 0.8], [hit(0.03, [[1500, 1, 0.01], [2900, 0.6, 0.008]]), 0.45, 0.6]),
  tear: () => air(0.42, [0, 0.2, 0.2, 0.7, 0.8, 1, 1, 0], [0, 1500, 1, 4300], 0.9, 340),
  paper: () => air(0.24, [0, 0, 0.2, 1, 0.5, 0.3, 0.7, 0.9, 1, 0], [0, 1500, 1, 3000], 0.8, 150),
  chalk: () => M([air(0.34, [0, 0, 0.1, 1, 0.9, 0.8, 1, 0], [0, 1700, 1, 2600], 1.2, 420), 0, 1], [u(creak(HI, 0.2, [0, 720, 1, 940], [0, 0, 0.4, 1, 1, 0], [[2350, 1, 0.02], [3180, 0.7, 0.02]], 0.05)), 0.1, 0.3]),
  // wood, iron, plastic, glass
  knock: () => knock(between(0.95, 1.05)),
  wall: () => M([knock(1.25), 0, 1], [knock(1.05), 0.075, 0.9], [knock(1.4), 0.14, 0.7]), // nose, hat, mug
  creak: () => u(creak(HI, 0.42, [0, 34, 0.6, 85, 1, 58], [0, 0, 0.2, 1, 0.8, 0.8, 1, 0], HINGE)),
  creakDown: () => u(creak(HI, 0.45, [0, 95, 1, 30], [0, 0, 0.2, 1, 1, 0], by(HINGE, 0.72))),
  lean: () => u(creak(HI, 0.9, [0, 14, 0.5, 40, 1, 11], [0, 0, 0.3, 1, 1, 0], by(HINGE, 0.5))),
  shut: () => M([hit(0.32, by(WOOD, 0.82, 1.5)), 0, 1], [hit(0.06, [[1450, 1, 0.02], [2320, 0.7, 0.015]]), 0.045, 0.35]),
  politely: () => M([hit(0.2, WOOD, 0.004), 0, 0.7], [hit(0.05, [[1450, 1, 0.015], [2320, 0.7, 0.012]]), 0.09, 0.4]),
  flap: () => M([hit(0.1, by(IRON, 0.8, 0.25)), 0, 1], [hit(0.1, by(IRON, 0.84, 0.2)), 0.085, 0.6], [hit(0.08, by(IRON, 0.87, 0.15)), 0.14, 0.3]),
  latch: () => M([u(creak(HI, 0.36, [0, 60, 0.5, 170, 1, 120], [0, 0, 0.3, 1, 1, 0], by(IRON, 1.05, 0.3))), 0, 0.8], [hit(0.2, by(IRON, 0.7, 0.5)), 0.38, 1], [hit(0.1, by(IRON, 0.95, 0.3)), 0.45, 0.4]),
  keys: () => { const p: [Buf, number, number][] = []; for (let i = 0; i < 7; i++) p.push([hit(0.14, [[between(1700, 2900), 1, 0.1], [between(3300, 4700), 0.25, 0.06]], 0.0012), i * 0.045 * between(0.6, 1.5), between(0.4, 1)]); return M(...p); },
  spoon: () => { const p: [Buf, number, number][] = []; for (let i = 0; i < 6; i++) p.push([hit(0.16, [[1650 + (i % 2) * 230, 1, 0.13], [3900, 0.5, 0.06]]), i * 0.095, i === 5 ? 1 : 0.7]); return M(...p); },
  pane: () => pane(between(1350, 1900)), // glass, any glass. When a light goes on it is a note: see `pane`
  // finger down: his lips shut on it. A string is plucked before it is bowed: this is an octave over where the hum begins (A), and two
  mp: () => { const k = between(0.985, 1.015), d = between(0.02, 0.03); return M([hit(0.025 + d, [[440 * k, 0.8, d], [880 * k * between(0.995, 1.01), 1, d * 0.7], [1320 * k, 0.25, d * 0.4]], 0.0015), 0, 1], [tick(2200, 2900), 0, between(0.1, 0.2)]); },
  sash: () => M([air(0.22, [0, 0, 0.3, 1, 1, 0], [0, 700, 1, 1600], 1.4, 180), 0, 0.8], [knock(1.2), 0.22, 0.8]),
  stone: () => M([air(0.3, [0, 0, 0.3, 1, 0.8, 0.6, 1, 0], [0, 500, 1, 900], 1.2, 130), 0, 1], [hit(0.12, [[380, 1, 0.05], [720, 0.7, 0.035], [1500, 0.3, 0.02]]), 0.36, 0.8]),
  pop: () => M([hit(0.09, [[640, 1, 0.045], [1290, 0.35, 0.02]], 0.001), 0, 1], [air(0.012, [0, 1, 1, 0], 1500, 1), 0, 0.3]),
  cloth: () => M([air(0.12, [0, 0, 0.2, 1, 1, 0], [0, 600, 1, 1500], 0.8), 0, 1], [air(0.1, [0, 0, 0.2, 1, 1, 0], [0, 800, 1, 1700], 0.8), 0.13, 0.6]),
  slide: () => air(0.75, [0, 0.4, 0.1, 1, 0.8, 0.6, 1, 0], [0, 500, 0.3, 1450, 1, 800], 1, 120),
  whoosh: () => air(0.32, [0, 0, 0.45, 1, 1, 0], [0, 600, 0.5, 2100, 1, 700], 1.6),
  leaves: () => air(0.4, [0, 0, 0.2, 1, 0.45, 0.3, 0.7, 0.9, 1, 0], [0, 3200, 1, 2600], 0.7, 90),
  dong: () => bell(hz(66), 1.6), ding: () => bell(hz(71), 1.1),
  drag: () => M([u(creak(HI, 0.5, [0, 130, 1, 60], [0, 1, 0.8, 0.7, 1, 0], by(LAMP, 1.2, 0.3), 0.5)), 0, 0.8], [hit(0.7, LAMP), 0.42, 0.7]),
  hop: () => M([hit(0.22, by(WOOD, 0.7)), 0, 1], [hit(0.2, by(WOOD, 1.7, 1.6), 0.002), 0.004, 0.7], [hit(0.05, [[720, 1, 0.02], [1500, 0.5, 0.012]]), 0.012, 0.3], [hit(0.05, [[1900, 1, 0.03], [2650, 0.6, 0.02]]), 0.05, 0.16]),
  tip: () => M([u(creak(HI, 0.13, between(60, 85), [0, 0, 0.5, 1, 1, 0], HINGE)), 0, 0.8], [hit(0.07, by(WOOD, 0.8), 0.006), 0.1, 0.4]),
  tock: () => hit(0.12, by(PLASTIC, between(0.96, 1.04))),
  flutter: () => { const p: [Buf, number, number][] = []; let t = 0; for (let i = 0; i < 6; i++) { p.push([air(0.05, [0, 0, 0.5, 1, 1, 0], [0, 900, 1, 1500], 2.5), t, 1 - i * 0.1]); t += 0.055 + i * 0.012; } return M(...p); },
  clatter: () => M([hit(0.3, by(IRON, between(0.9, 1.1), 0.5)), 0, 1], [hit(0.25, by(IRON, between(1.2, 1.4), 0.4)), 0.05, 0.6], [air(0.12, [0, 1, 1, 0], [0, 2500, 1, 1200], 0.9, 200), 0.01, 0.35]),
  bin: () => M([hit(0.25, BIN), 0, 1], [hit(0.2, by(BIN, 1.5)), 0.16, 0.6], [hit(0.14, by(BIN, 1.58)), 0.23, 0.35]),
  tomp: () => M([hit(0.13, [[160, 0.4, 0.09], [352, 1, 0.08], [515, 0.85, 0.06], [790, 0.5, 0.035]], 0.003), 0, 1], [pat(), 0, 0.12], [air(0.08, [0, 0, 0.2, 1, 1, 0], 600, 0.8), 0, 0.5]),
  curb: () => hit(0.06, [[540, 1, 0.025], [1220, 0.8, 0.015], [2050, 0.5, 0.01]]),
  gong: () => hit(1.3, LAMP),
  lamp: () => M([u(creak(HI, 0.55, [0, 28, 0.5, 62, 1, 20], [0, 0, 0.2, 1, 0.85, 0.6, 1, 0], by(LAMP, 1, 0.35), 0.35)), 0, 1], [u(through(HI, say(0.3, [0, 230, 0.4, 215, 1, 330], mm), LAMP.map(([a, b]) => [a, b, 0.05]), 0.4)), 0.55, 0.75]), // bends down, then "mm?"
  squeak: () => M([u(creak(HI, 0.52, [0, 190, 0.8, 520, 1, 640], [0, 0, 0.1, 0.4, 0.95, 1, 1, 0], [[505, 0.7, 0.03], [1010, 1, 0.03], [1540, 0.8, 0.02], [2110, 0.5, 0.02]], 0.03)), 0.05, 0.6], [say(0.07, [0, 900, 1, 1300], [900, 2300], [0, 0, 0.4, 1, 1, 0], { br: 0.4 }), 0, 0.8]), // a cone breathes in and swells
  // ---- a quiet evening, one thing at a time
  fardog: () => through(HI, M([say(0.1, [0, 230, 0.3, 370, 1, 240], [[0, 500, 0.4, 800, 1, 480], 1350], [0, 0.3, 0.2, 1, 1, 0], { br: 0.2, oq: 0.35 }), 0, 1], [say(0.12, [0, 240, 0.3, 390, 1, 220], [[0, 500, 0.4, 820, 1, 480], 1350], [0, 0.3, 0.2, 1, 1, 0], { br: 0.2, oq: 0.35 }), between(0.25, 0.5), 1]), [[520, 1, 0.03], [860, 0.6, 0.03]], 0.05),
  cutlery: () => { const p: [Buf, number, number][] = []; for (let i = 0; i < pick([3, 4, 6]); i++) p.push([hit(0.2, [[between(1300, 2300), 1, 0.14], [between(3000, 4200), 0.2, 0.06], [780, 0.35, 0.03]], 0.0015), i * between(0.11, 0.3), between(0.3, 1)]); return M(...p); },
  shutter: () => M([air(0.2, [0, 0, 0.4, 1, 1, 0], [0, 600, 1, 1300], 1.4, 150), 0, 0.5], [knock(between(1.1, 1.5)), 0.2, 1], [hit(0.05, [[1650, 1, 0.02]]), 0.3, 0.3]),
  tele: () => { const p: [Buf, number, number][] = []; let t = 0; for (let i = 0; i < pick([5, 7, 9]); i++) { const d = between(0.07, 0.2), f = between(110, 165); p.push([say(d, [0, f, 1, f * between(0.8, 1.15)], [[0, between(350, 650), 1, between(350, 650)], between(900, 1700), 2400], [0, 0, 0.2, 1, 1, 0]), t, between(0.5, 1)]); t += d + between(0, 0.09); } return through(HI, M(...p), [[430, 1, 0.01], [760, 0.8, 0.01], [1200, 0.4, 0.01]], 0.05); },
  freewheel: () => { const p: [Buf, number, number][] = []; let t = 0, g = between(0.03, 0.045); for (let i = 0; i < 26; i++) { p.push([hit(0.012, [[2700, 1, 0.006], [4100, 0.6, 0.004]]), t, Math.sin((i / 26) * 3.1)]); t += g; g *= 1.012; } return M(...p); },
  halyard: () => { const f = between(1500, 2000), p: [Buf, number, number][] = []; let t = 0; for (let i = 0; i < pick([3, 5]); i++) { p.push([hit(0.3, [[f, 1, 0.22], [f * 2.4, 0.5, 0.1], [420, 0.25, 0.05]]), t, between(0.4, 1)]); t += between(0.18, 0.55); } return M(...p); }, // the line against the flagpole
  drip: () => M(...[0, between(0.7, 1.1), between(1.6, 2.1)].map((t): [Buf, number, number] => [say(0.045, [0, 700, 1, between(1300, 1700)], [1200], [0, 0, 0.2, 1, 1, 0], { oq: 0.8 }), t, between(0.5, 1)])),
  cough: () => M([air(0.09, [0, 0, 0.15, 1, 1, 0], [0, 1100, 1, 700], 1.3), 0, 1], [say(0.08, [0, 150, 1, 110], [520, 1200], [0, 0, 0.2, 1, 1, 0], { br: 0.4 }), 0, 0.7], [air(0.11, [0, 0, 0.15, 1, 1, 0], [0, 1000, 1, 600], 1.3), between(0.22, 0.34), 0.8]),
  moth: () => { const p: [Buf, number, number][] = []; let t = 0; for (let i = 0; i < 7; i++) { p.push([air(0.03, [0, 0, 0.5, 1, 1, 0], 1700, 2.5, 60), t, between(0.3, 1)], [hit(0.02, [[2300, 1, 0.008]]), t + 0.02, between(0, 0.3)]); t += between(0.05, 0.25); } return M(...p); }, // and a lamp
  tape: () => air(0.7, [0, 0, 0.2, 1, 0.4, 0.3, 0.6, 1, 0.8, 0.4, 1, 0], [0, 2100, 1, 2900], 1.1, 34), chain: () => { const p: [Buf, number, number][] = []; for (let i = 0; i < 9; i++) p.push([hit(0.06, by(IRON, between(1.6, 2.4), 0.15)), i * between(0.03, 0.07), between(0.3, 1)]); return M(...p); },
  engine: () => u(through(HI, creak(HI, 1.3, [0, 23, 0.5, 26, 1, 22], [0, 0, 0.3, 1, 0.7, 1, 1, 0], [[380, 1, 0.02], [610, 0.7, 0.02], [940, 0.5, 0.015]], 0.03), [[430, 1, 0.02], [700, 0.6, 0.02]], 0.2)),
  rub: () => M(...[0, 0.13, 0.26, 0.41].map((t, i): [Buf, number, number] => [air(0.11, [0, 0, 0.4, 1, 1, 0], i % 2 ? [0, 1900, 1, 1400] : [0, 1400, 1, 1900], 1, 240), t, 1 - i * 0.12])),
  sharpen: () => M(...[0, 0.24, 0.47].map((t): [Buf, number, number] => [air(0.19, [0, 0, 0.3, 1, 0.8, 0.8, 1, 0], [0, 2600, 1, 3400], 1.8, 75), t, 1])),
  crumple: () => air(0.55, [0, 0, 0.1, 1, 0.3, 0.4, 0.5, 1, 0.7, 0.3, 1, 0], [0, 3300, 1, 2200], 0.8, 55),
  blackbird: () => { const p: [Buf, number, number][] = []; let t = 0; for (let i = 0; i < pick([4, 5, 7]); i++) { const f = between(1700, 2800), d = between(0.07, 0.22); p.push([say(d, [0, f, between(0.3, 0.7), f * between(0.75, 1.35), 1, f * between(0.8, 1.2)], [f, 3900], [0, 0, 0.2, 1, 1, 0], { oq: 0.8, br: 0, tilt: 5000 }), t, between(0.5, 1)]); t += d + between(0.02, 0.12); } return M(...p); },
  pigeon: () => M(...([[0, 0.16, 1], [0.24, 0.3, 1.12], [0.62, 0.22, 1]] as const).map(([t, d, k]): [Buf, number, number] => [say(d, [0, 420 * k, 0.5, 450 * k, 1, 410 * k], [480, 950], [0, 0, 0.3, 1, 1, 0], { tr: [23, 0.4], oq: 0.7 }), t, 1])),
  coffee: () => M(...[0, 0.14, 0.31, 0.4, 0.62, 0.7].map((t): [Buf, number, number] => [say(0.06, [0, between(180, 260), 1, between(320, 420)], [[0, 380, 1, 800], 1400], [0, 0, 0.3, 1, 1, 0], { oq: 0.8, br: 0.3 }), t, between(0.4, 1)]), [air(0.8, [0, 0, 0.3, 0.5, 1, 1], 2300, 0.8), 0, 0.2]),
  newspaper: () => M([air(0.12, [0, 0, 0.4, 1, 1, 0], [0, 900, 1, 2000], 1), 0, 0.5], [air(0.05, [0, 1, 1, 0], 900, 0.8), 0.16, 1], [hit(0.08, [[240, 1, 0.05], [520, 0.7, 0.03]], 0.002), 0.16, 0.8]),
  breath: () => M([air(0.42, [0, 0, 0.6, 1, 1, 0], [0, 700, 1, between(1100, 1500)], 2.2), 0, 0.7], [air(0.6, [0, 0, 0.15, 1, 1, 0], [0, between(900, 1200), 1, 500], 1.8), 0.52, 1]),
  bend: () => u(creak(HI, between(0.3, 0.6), [0, between(20, 40), 0.5, between(40, 80), 1, 18], [0, 0, 0.2, 1, 0.8, 0.5, 1, 0], by(LAMP, between(0.9, 1.3), 0.3), 0.35)),
  buzz: () => u(through(HI, say(0.5, [0, 100, 1, 100], [900, 2300, 3500], [0, 0, 0.1, 1, 0.3, 0.2, 0.5, 1, 1, 0], { oq: 0.2, jit: 0.002 }), [[900, 1, 0.01], [2300, 1, 0.01]], 0.2)),
  // Things that say sorry: "mm-hm", in whatever they are made of.
  sorryBin: () => sorryFrom(BIN, 0.8), sorryWood: () => sorryFrom(WOOD, 1), sorryLamp: () => sorryFrom(LAMP, 1.15), sorryIron: () => sorryFrom(IRON, 1.3),
  splat: () => M([air(0.13, [0, 1, 0.3, 0.6, 1, 0], [0, 1600, 1, 420], 1.4, 160), 0, 1], [hit(0.09, [[260, 1, 0.05], [480, 0.7, 0.04]], 0.002), 0, 0.7]),
  glug: () => { const p: [Buf, number, number][] = []; for (let i = 0; i < 3; i++) p.push([say(0.075, [0, 260 + i * 25, 0.5, 420 + i * 40, 1, 620 + i * 50], [[0, 350, 1, 900], 1500], [0, 0, 0.3, 1, 1, 0], { oq: 0.8, tilt: 1500 }), i * 0.155, 1]); p.push([hit(0.4, by(GLASS, hz(GLUG) / 1720)), 0.52, 0.3], [say(0.36, [0, 330, 0.3, 350, 1, 220], [[0, 780, 1, 600], 1250, 2500], [0, 0, 0.2, 1, 1, 0], { br: 0.3 }), 0.66, 0.5]); return M(...p); },
  // people and animals
  boo: () => say(0.7, [0, 390, 0.5, 440, 1, 350], [[0, 260, 0.1, 340], [0, 700, 1, 620], 2200], [0, 0, 0.12, 1, 0.8, 0.8, 1, 0], { br: 0.55, tilt: 1700, tr: [6, 0.25] }),
  quack: () => say(0.13, [0, 330, 0.3, 380, 1, 270], [[0, 700, 1, 850], 1450, 2700], [0, 0.4, 0.15, 1, 0.8, 0.9, 1, 0], { oq: 0.2, drive: 5, tr: [48, 0.4], tilt: 5000 }),
  peep: () => say(0.075, [0, 1450, 0.5, 1900, 1, 1650], [1800, 3300], [0, 0, 0.3, 1, 1, 0], { oq: 0.6, br: 0 }),
  waaah: () => say(0.62, [0, 520, 0.15, 610, 1, 170], [[0, 700, 1, 340], [0, 1250, 1, 720], 2500], [0, 0.2, 0.1, 1, 0.5, 0.5, 1, 0], { br: 0.08, vib: [8, 0.6] }),
  inhat: () => u(through(HI, say(0.4, [0, 290, 0.3, 260, 0.6, 340, 1, 300], mm, [0, 0, 0.12, 1, 0.45, 0.4, 0.6, 1, 1, 0]), [[505, 1, 0.03], [1010, 0.6, 0.02]], 0.1)), // "mm-mm?" from under the hat
  shake: () => M([air(0.05, [0, 0, 0.3, 1, 1, 0], 700, 1), 0, 1], [air(0.05, [0, 0, 0.3, 1, 1, 0], 800, 1), 0.2, 0.9], [air(0.05, [0, 0, 0.3, 1, 1, 0], 700, 1), 0.4, 0.8]),
  mmYes: () => M([say(0.12, [0, 280, 1, 330], mm), 0, 0.8], [say(0.24, [0, 370, 1, 300], mm), 0.15, 1]),
  boing: () => u(tone(LO, { d: 0.75, f: 185, soft: (k) => 1 / k ** 1.2, hard: (k) => 1 / k ** 0.6, env: [0, 0, 0.004, 1, 0.3, 0.45, 0.75, 0], shine: [0, 1, 0.75, 0], bend: [0, -7, 0.05, 5, 0.12, -4, 0.19, 4, 0.26, -3, 0.33, 2.4, 0.4, -1.8, 0.48, 1.2, 0.56, -0.7, 0.65, 0.3, 0.75, 0], loose: 0.05 })), // a lamp post with a spring in its neck
  mmHm: () => say(0.3, [0, 260, 0.4, 240, 1, 390], mm),
  hey: () => M([say(0.16, [0, 330, 1, 370], [[0, 480, 1, 560], [0, 900, 1, 1000], 2500]), 0, 0.8], [say(0.5, [0, 440, 0.1, 445, 1, 425], [[0, 560, 1, 480], [0, 950, 1, 850], 2500], [0, 0, 0.06, 1, 0.6, 0.7, 1, 0], { vib: [5.5, 0.3] }), 0.19, 1], [say(0.5, [0, 294, 1, 290], [[0, 560, 1, 480], 950, 2500], [0, 0, 0.06, 1, 0.6, 0.7, 1, 0], { vib: [4.8, 0.3] }), 0.2, 0.7]),
  // ---- the street answers
  clap: () => M(...[0, between(0.008, 0.02)].map((t): [Buf, number, number] => [air(0.045, [0, 1, 0.15, 0.4, 1, 0], between(950, 1500), 1.1), t, 0.8])),
  claps: () => { const p: [Buf, number, number][] = []; for (const [at, gap, n] of [[0, 0.19, 5], [0.09, 0.23, 3]] as const) for (let i = 0; i < n; i++) p.push([air(0.04, [0, 1, 0.2, 0.4, 1, 0], between(900, 1500), 1.2), at + i * gap * between(0.92, 1.08), 1 - i * 0.16]); return M(...p); }, // somebody means it, and somebody joins in
  spray: () => air(2.1, [0, 0, 0.25, 1, 0.75, 1, 1, 0], [0, 3300, 0.5, 3900, 1, 3400], 0.5, 420),
  shh: () => air(0.45, [0, 0, 0.12, 1, 0.7, 0.75, 1, 0], [0, 2700, 1, 3300], 1.1),
  meow: () => { const f = between(520, 650); return u(through(HI, say(0.5, [0, f * 0.8, 0.35, f * 1.25, 1, f * 0.7], [[0, 330, 0.4, 950, 1, 420], [0, 2300, 0.45, 1500, 1, 900], 3100], [0, 0, 0.12, 0.7, 0.4, 1, 1, 0], { oq: 0.35, tilt: 5000 }), [[520, 1, 0.02], [860, 0.8, 0.02], [1350, 0.5, 0.015]], 0.05)); },
  // version 1.4, further out. A cat that was asleep, and is not: up it goes, and four feet after it. And what it says from on top of a bin, with its mouth shut
  // a dog behind a fence: two barks far too big for it, and then the size it is
  woof: () => { const one = (f: number, d: number): Buf => u(through(HI, say(d, [0, f * 0.9, 0.25, f * 1.45, 1, f * 0.85], [[0, 420, 0.4, 760, 1, 430], 1250, 2500], [0, 0.3, 0.15, 1, 0.7, 0.8, 1, 0], { br: 0.25, oq: 0.35, drive: 3 }), [[430, 1, 0.03], [760, 0.8, 0.03], [1250, 0.5, 0.02]], 0.12)); return M([one(between(172, 186), 0.15), 0, 1], [one(between(160, 172), 0.17), 0.22, 0.95], [say(0.07, [0, 900, 0.4, 1260, 1, 1010], [1300, 2900], [0, 0, 0.3, 1, 1, 0], { oq: 0.6 }), 0.62, 0.3]); },
  // pigeons go up: a dozen wings clapping, quicker and further away, and one of them has something to say about it
  wings: () => { const p: [Buf, number, number][] = []; let t = 0; for (let i = 0; i < 12; i++) { p.push([air(0.04, [0, 0, 0.35, 1, 1, 0], [0, between(900, 1300), 1, between(1500, 2000)], 2.2), t, 1 - i * 0.065]); t += 0.062 - i * 0.002 + between(0, 0.012); } p.push([say(0.2, [0, 400, 0.5, 455, 1, 420], [480, 950], [0, 0, 0.3, 1, 1, 0], { tr: [23, 0.4], oq: 0.7 }), 0.12, 0.5]); return M(...p); },
  // a skateboard: both feet on a plank with wheels, the wheels on the joints of the pavement for as long as it carries him, and the plank going on alone
  deck: () => M([knock(1.55), 0, 1], [hit(0.05, by(IRON, 2.2, 0.12)), 0.012, 0.35], [knock(1.75), 0.05, 0.5]),
  wheels: () => M([air(2.4, [0, 0, 0.05, 1, 0.85, 0.8, 1, 0], [0, 520, 0.5, 640, 1, 560], 1.4, 90), 0, 0.7], ...Array.from({ length: 9 }, (_, i): [Buf, number, number] => [hit(0.04, [[between(760, 900), 1, 0.02], [between(1500, 1800), 0.5, 0.012]], 0.002), 0.12 + i * 0.26 + between(0, 0.02), 0.5])),
  // a sprinkler comes round to the pavement: four soft ticks of its arm, and water on stone under them
  sprinkle: () => M([air(0.85, [0, 0, 0.1, 1, 0.8, 0.85, 1, 0], [0, 2900, 0.5, 3500, 1, 3000], 0.6, 380), 0, 0.5], ...[0, 0.19, 0.38, 0.57, 0.76].map((t, i): [Buf, number, number] => [tick(1700, 2300, 0.012), t + between(0, 0.012), 0.6 - i * 0.06])),
  mrow: () => { const f = between(560, 650); return M([u(through(HI, say(0.24, [0, f * 0.7, 0.3, f * 1.5, 1, f * 1.2], [[0, 400, 0.4, 1100, 1, 700], [0, 2300, 0.45, 1700, 1, 1300], 3100], [0, 0, 0.08, 1, 0.6, 0.9, 1, 0], { oq: 0.35, tilt: 5000 }), [[520, 1, 0.02], [860, 0.8, 0.02], [1350, 0.5, 0.015]], 0.05)), 0, 1], ...[0.2, 0.255, 0.32, 0.375].map((t, i): [Buf, number, number] => [air(0.022, [0, 0, 0.4, 1, 1, 0], between(1500, 2100), 2), t, 0.24 - i * 0.04])); },
  prrt: () => say(0.2, [0, between(410, 440), 1, between(610, 670)], [[0, 500, 1, 900], 1700, 2900], [0, 0, 0.2, 1, 0.8, 0.8, 1, 0], { tr: [27, 0.7], oq: 0.5, tilt: 4000 }),
  // version 1.5, band A. A mattress: all of him on it at once, and one spring that has something to say about it
  pomf: () => M([air(0.24, [0, 0, 0.08, 1, 0.45, 0.5, 1, 0], [0, 560, 1, 170], 0.9), 0, 1], [hit(0.1, [[150, 1, 0.06], [235, 0.6, 0.05]], 0.004), 0.005, 0.6], [u(creak(HI, 0.28, [0, 300, 0.5, 540, 1, 370], [0, 0, 0.2, 0.6, 0.7, 0.4, 1, 0], [[830, 1, 0.03], [1330, 0.7, 0.02]], 0.03)), 0.17, 0.22]),
  // wet cement: a foot that goes in, and does not want to come out. And a newspaper that has found a face: three flaps and a wrap
  squelch: () => M([air(0.26, [0, 0, 0.25, 1, 0.6, 0.7, 1, 0], [0, 420, 0.5, 950, 1, 330], 1.8, 140), 0, 1], [hit(0.07, [[118, 1, 0.05], [205, 0.5, 0.04]], 0.006), 0.02, 0.6], [air(0.05, [0, 0, 0.3, 1, 1, 0], [0, 700, 1, 1900], 2.4), 0.2, 0.4]),
  newsflap: () => M(...[0, 0.07, 0.15].map((t, i): [Buf, number, number] => [air(0.06, [0, 0, 0.3, 1, 1, 0], [0, between(1100, 1500), 1, between(2300, 2900)], 1.6), t, 0.7 + i * 0.15]), [air(0.16, [0, 1, 0.3, 0.5, 1, 0], [0, 2600, 1, 900], 0.9), 0.2, 0.9]),
  // a garden hose: water that finds its way for a moment, and then all of it pulled off the pavement at once
  fsst: () => air(0.3, [0, 0, 0.15, 1, 0.5, 0.4, 0.7, 0.8, 1, 0], [0, 3900, 0.5, 4600, 1, 3600], 1.6, 520),
  thwap: () => M([air(0.09, [0, 1, 0.3, 0.5, 1, 0], [0, 900, 1, 300], 1.1), 0, 1], [hit(0.12, [[132, 1, 0.07], [251, 0.5, 0.05], [467, 0.3, 0.03]], 0.004), 0, 0.8], [air(0.06, [0, 0, 0.3, 1, 1, 0], [0, 2400, 1, 1500], 2), 0.05, 0.3]),
  // a yawn: the breath in, and then all of it out, going down, with the jaw still open at the end
  haah: () => { const f = between(150, 175); return M([air(0.42, [0, 0, 0.7, 0.7, 1, 0], [0, 900, 1, 2100], 0.8), 0, 0.35], [say(1.0, [0, f * 1.5, 0.25, f * 1.75, 1, f * 0.8], [[0, 620, 0.3, 780, 1, 520], [0, 1150, 1, 950], 2500], [0, 0, 0.12, 1, 0.6, 0.75, 1, 0], { br: 0.3, oq: 0.6, tilt: 2200 }), 0.44, 1]); },
  // a bicycle bell, thumbed twice: bright, short, and tuned to nothing on this street
  // band C. A beach ball: thin plastic with a lot of air in it
  bop: () => M([hit(0.16, [[143, 1, 0.09], [298, 0.6, 0.05], [521, 0.25, 0.03]], 0.004), 0, 1], [air(0.07, [0, 0, 0.2, 1, 1, 0], [0, 900, 1, 500], 1.4), 0, 0.35]),
  // band C. The bell of a level crossing: small, flat, three times
  dingding: () => { const one = (): Buf => hit(0.2, [[1108, 1, 0.1], [1755, 0.45, 0.06], [2960, 0.2, 0.03]], 0.002); return M([one(), 0, 1], [one(), 0.2, 0.85], [one(), 0.4, 0.7]); },
  // band C. A trampoline: the cloth, and all its springs going up after him
  sproing: () => M([air(0.14, [0, 0, 0.15, 1, 1, 0], [0, 420, 1, 900], 0.9), 0, 0.7], [hit(0.14, [[118, 1, 0.08], [241, 0.5, 0.05]], 0.004), 0, 0.8], [u(creak(HI, 0.42, [0, 210, 0.5, 430, 1, 760], [0, 0, 0.1, 1, 0.6, 0.45, 1, 0], [[910, 1, 0.03], [1430, 0.6, 0.02]], 0.03)), 0.03, 0.3]),
  // band C. Balloons: a hand that finds rubber, twice
  squeeky: () => { const one = (a: number, b: number, d: number): Buf => u(creak(HI, d, [0, a, 1, b], [0, 0, 0.2, 1, 0.7, 0.6, 1, 0], [[1250, 1, 0.02], [2100, 0.6, 0.015]], 0.02)); return M([one(520, 810, 0.11), 0, 0.8], [one(610, 900, 0.09), 0.13, 0.6]); },
  // band C. A drop from the ceiling of an underpass, and what the walls make of it
  dripdrop: () => { const one = (): Buf => u(creak(HI, 0.07, [0, 700, 1, 1350], [0, 0, 0.1, 1, 0.6, 0.4, 1, 0], [[1150, 1, 0.02]], 0.01)); return M([one(), 0, 1], [one(), 0.17, 0.35], [one(), 0.33, 0.14]); },
  // band C. Two shopping bags change hands: paper, and tins that settle
  bagful: () => M([air(0.18, [0, 0, 0.2, 1, 0.5, 0.4, 0.7, 0.7, 1, 0], [0, 2600, 1, 1900], 1.1, 420), 0, 0.8], [hit(0.05, [[640, 1, 0.025], [1490, 0.4, 0.015]], 0.002), 0.09, 0.4], [hit(0.05, [[710, 1, 0.025], [1630, 0.4, 0.015]], 0.002), 0.16, 0.3]),
  // band G. A table laid for sixty, and somebody steps on it: three plates, and none of them breaks
  plates: () => M([hit(0.07, [[1310, 1, 0.03], [2870, 0.5, 0.02]], 0.002), 0, 0.7], [hit(0.06, [[1490, 1, 0.025], [3120, 0.4, 0.015]], 0.002), 0.07, 0.5], [hit(0.06, [[1210, 1, 0.025], [2640, 0.4, 0.015]], 0.002), 0.13, 0.35]),
  // band G. Somebody falls over, a day ago: two dull bumps, and nothing bright about them
  dulltumble: () => M([hit(0.12, [[150, 1, 0.05], [262, 0.5, 0.03]], 0.006), 0, 0.9], [air(0.12, [0, 0, 0.2, 1, 1, 0], [0, 700, 1, 420], 1), 0.02, 0.4], [hit(0.1, [[131, 1, 0.045], [236, 0.4, 0.03]], 0.006), 0.15, 0.6]),
  // band G. The switch of a torch: there and back
  torchclick: () => M([hit(0.03, [[1900, 1, 0.008], [3300, 0.4, 0.005]], 0.001), 0, 0.8], [hit(0.03, [[1500, 1, 0.01], [2600, 0.3, 0.006]], 0.001), 0.05, 0.6]),
  // band G. One piece of crystal, off its shelf: small, and a long way in
  glassgone: () => M([hit(0.1, [[1865, 1, 0.06], [2950, 0.6, 0.04], [4330, 0.3, 0.02]], 0.001), 0, 0.8], [hit(0.06, [[2350, 1, 0.03], [3890, 0.4, 0.015]], 0.001), 0.06, 0.5], [hit(0.06, [[2080, 1, 0.03], [3460, 0.4, 0.015]], 0.001), 0.12, 0.35], [air(0.08, [0, 0, 0.2, 1, 1, 0], 3600, 1.5), 0.05, 0.2]),
  // band G. The bell on a drawbridge, before it moves: a small one, on a tower
  tolling: () => { const one = (): Buf => hit(0.3, [[1108, 1, 0.16], [2216, 0.4, 0.09], [3010, 0.25, 0.06]], 0.002); return M([one(), 0, 0.8], [one(), 0.16, 0.6], [one(), 0.32, 0.4]); },
  // band G. A mole comes up through a pavement: earth, and a helmet
  popup: () => M([hit(0.08, [[232, 1, 0.035], [410, 0.5, 0.02]], 0.004), 0, 0.8], [air(0.07, [0, 0, 0.15, 1, 1, 0], [0, 900, 1, 1700], 1.2, 300), 0.01, 0.5]),
  // band G. Two wet brushes turning against each other, behind him
  bristles: () => air(0.9, [0, 0, 0.12, 0.8, 0.3, 0.35, 0.45, 1, 0.62, 0.35, 0.78, 0.8, 1, 0], [0, 900, 0.5, 1500, 1, 1000], 0.9, 90),
  // band G. A snail in a hurry: something wet and very small goes by
  slither: () => u(creak(HI, 0.24, [0, 480, 0.6, 760, 1, 900], [0, 0, 0.3, 1, 0.7, 0.5, 1, 0], [[900, 1, 0.012], [1700, 0.4, 0.008]], 0.05)),
  // band C. A plank of a scaffold: it goes down, and comes back
  clonk: () => M([hit(0.1, [[205, 1, 0.05], [436, 0.6, 0.035], [890, 0.25, 0.02]], 0.002), 0, 1], [hit(0.08, [[228, 1, 0.04], [471, 0.5, 0.03]], 0.002), 0.11, 0.5]),
  // band C. A car alarm, small and a long way off: two tones taking turns, six times, tuned to nothing on this street
  weeoo: () => { const one = (f: number): Buf => hit(0.16, [[f, 1, 0.11], [f * 2.01, 0.3, 0.06]], 0.006); return M(...[0, 1, 2, 3, 4, 5].map((i): [Buf, number, number] => [one(i % 2 ? 1130 : 905), i * 0.17, 0.9 - i * 0.08])); },
  brring: () => { const ding = (): Buf => hit(0.24, [[2217, 1, 0.1], [3350, 0.5, 0.07], [4630, 0.25, 0.04]], 0.001); return M([ding(), 0, 0.8], [ding(), 0.1, 1], [ding(), 0.3, 0.75], [ding(), 0.4, 0.95]); },
  // a puddle: two feet into it, the water out of it, and a long wet sole after
  splish: () => M([air(0.2, [0, 0, 0.06, 1, 0.4, 0.5, 1, 0], [0, 1400, 0.3, 3600, 1, 2600], 0.7, 300), 0, 1], [hit(0.08, [[240, 1, 0.05], [410, 0.6, 0.035]], 0.003), 0, 0.5], [air(0.3, [0, 0, 0.2, 0.6, 1, 0], [0, 2900, 1, 1700], 1.3, 500), 0.1, 0.35]),
  // a football: leather, with air in it. And a child who saw it: two short sounds going up, and no note in them
  pok: () => M([hit(0.11, [[176, 1, 0.07], [322, 0.7, 0.045], [610, 0.3, 0.02]], 0.003), 0, 1], [air(0.035, [0, 0, 0.2, 1, 1, 0], [0, 1500, 1, 700], 1.2), 0, 0.5]),
  yay: () => { const f = between(470, 520), one = (g: number, d: number): Buf => say(d, [0, g * 0.9, 0.5, g * 1.25, 1, g * 1.4], [[0, 760, 1, 520], [0, 1800, 1, 2500], 3300], [0, 0, 0.15, 1, 0.75, 0.8, 1, 0], { oq: 0.45, tilt: 4500, br: 0.08 }); return M([one(f, 0.13), 0, 0.8], [one(f * 1.12, 0.22), 0.16, 1]); },
  // band B. The gate that listens: an iron latch lifted and let fall, twice, and nothing that rings on
  bolt: () => M([hit(0.07, by(IRON, 1.37, 0.16), 0.001), 0, 0.8], [tick(900, 1300, 0.012), 0.004, 0.5], [hit(0.06, by(IRON, 1.12, 0.14), 0.001), between(0.085, 0.1), 0.55]),
  // band C. A leaf blower that starts at the second pull, blows for a second and is let go: a small engine behind a lot of air
  blow: () => M([air(1.35, [0, 0, 0.12, 0.25, 0.3, 1, 0.8, 0.9, 1, 0], [0, 500, 0.3, 1250, 0.8, 1150, 1, 500], 0.7), 0, 0.9], ...Array.from({ length: 26 }, (_, i): [Buf, number, number] => [tick(150, 420, 0.02), 0.1 + i * 0.045 + between(0, 0.006), 0.16])),
  // band C. The one bell that three children share: smaller than hers, and rung by a thumb that has to be quick
  tring: () => { const ding = (): Buf => hit(0.16, [[2794, 1, 0.06], [4260, 0.45, 0.045], [5900, 0.2, 0.03]], 0.001); return M([ding(), 0, 0.7], [ding(), 0.07, 1], [ding(), 0.14, 0.85]); },
  // band C. Water in a bucket at the end of its swing: up one side, a little over the edge, and the handle
  slosh: () => M([air(0.26, [0, 0, 0.4, 1, 1, 0], [0, 420, 0.5, 900, 1, 500], 1.1), 0, 0.8], [air(0.12, [0, 0, 0.2, 1, 1, 0], [0, 1500, 1, 2300], 1.6), 0.16, 0.35], [hit(0.05, by(IRON, 0.7, 0.08), 0.002), 0.03, 0.18]),
  // band C. A goose: two honks through the nose, the second one higher and about him
  honk: () => { const f = between(268, 288), one = (g: number, d: number): Buf => say(d, [0, g * 0.86, 0.25, g * 1.1, 1, g * 0.9], [[0, 820, 0.5, 1150, 1, 900], 1650, 2700], [0, 0, 0.1, 1, 0.7, 0.8, 1, 0], { oq: 0.35, tilt: 5000, br: 0.06 }); return M([one(f, 0.17), 0, 0.85], [one(f * 1.13, 0.24), 0.21, 1]); },
  // band C. An old camera: the shutter goes, something comes back into its place, and a flash pan breathes out
  click: () => M([tick(1900, 2600, 0.01), 0, 0.8], [hit(0.05, by(IRON, 0.9, 0.12), 0.001), 0.012, 0.35], [tick(1300, 1700, 0.012), 0.075, 0.7], [air(0.22, [0, 0, 0.05, 1, 1, 0], [0, 2600, 1, 900], 0.8), 0.02, 0.4]),
  // a sausage dog that has seen somebody: one small yip, and the panting it never stopped
  yip: () => { const f = between(640, 720); return M([say(0.09, [0, f, 0.4, f * 1.5, 1, f * 1.1], [[0, 700, 0.4, 1200, 1, 800], 1900, 3200], [0, 0, 0.2, 1, 1, 0], { oq: 0.5, tilt: 3500 }), 0, 1], ...[0.17, 0.3, 0.43].map((t, i): [Buf, number, number] => [air(0.07, [0, 0, 0.4, 1, 1, 0], i % 2 ? 1500 : 2000, 1.3), t, 0.2 - i * 0.04])); },
  // somebody comes down on a sofa that two men are holding: the cushion lets its air out, the springs answer, and both of them say what they think of it, with their mouths shut
  cushion: () => { const f = between(100, 112); return M([air(0.3, [0, 0, 0.08, 1, 1, 0], [0, 900, 1, 380], 0.9), 0, 0.8], [hit(0.12, by(WOOD, 0.7, 0.6)), 0.01, 0.6], [hit(0.08, [[640, 1, 0.05], [1180, 0.6, 0.04]], 0.002), 0.07, 0.25],
    [say(0.14, [0, f * 1.2, 1, f], [[0, 400, 1, 300], 1100, 2300], [0, 0, 0.2, 1, 1, 0], { br: 0.3, oq: 0.5 }), 0.16, 0.5], [say(0.14, [0, f * 1.45, 1, f * 1.25], [[0, 430, 1, 330], 1200, 2400], [0, 0, 0.2, 1, 1, 0], { br: 0.3, oq: 0.5 }), 0.24, 0.42]); },
  // a night watchman who was never asleep: the end of a snore, and a small cough to cover it
  hrmph: () => { const f = between(96, 108); return M([u(creak(HI, 0.22, [0, 28, 0.6, 44, 1, 30], [0, 0.6, 0.3, 1, 1, 0], [[330, 1, 0.03], [610, 0.7, 0.03], [1150, 0.4, 0.02]], 0.3)), 0, 0.6], [say(0.16, [0, f * 1.5, 1, f], [[0, 520, 1, 380], 1150, 2400], [0, 0, 0.15, 1, 1, 0], { br: 0.35, oq: 0.5 }), 0.26, 0.8], [say(0.09, [0, f * 1.3, 1, f * 1.1], [450, 1200, 2400], [0, 0, 0.2, 1, 1, 0], { br: 0.4 }), 0.47, 0.5]); },
  // a sneeze: the breath in, in two steps, and then all of it at once
  atchoo: () => { const f = between(230, 260); return M([say(0.12, [0, f, 1, f * 1.25], [[0, 650, 1, 800], 1300, 2600], [0, 0, 0.3, 0.7, 1, 0], { br: 0.4 }), 0, 0.5], [say(0.12, [0, f * 1.2, 1, f * 1.5], [[0, 700, 1, 850], 1400, 2700], [0, 0, 0.3, 0.9, 1, 0], { br: 0.4 }), 0.14, 0.6],
    [air(0.16, [0, 0, 0.1, 1, 1, 0], [0, 3400, 1, 2100], 0.8), 0.31, 0.9], [say(0.2, [0, f * 1.7, 1, f * 0.9], [[0, 420, 1, 330], [0, 900, 1, 750], 2500], [0, 0, 0.1, 1, 1, 0], { br: 0.2, oq: 0.5 }), 0.36, 0.8]); },
  // a seesaw goes over: the plank on its post, and something that was sitting on the other end going up and away, smaller and smaller
  fling: () => M([knock(0.8), 0, 1], [u(creak(HI, 0.16, [0, 60, 1, 150], [0, 0, 0.3, 1, 1, 0], by(WOOD, 1.2, 0.5))), 0.01, 0.5], [air(0.7, [0, 0, 0.15, 1, 1, 0], [0, 500, 1, 2600], 2.4), 0.06, 0.45], [hit(0.05, [[1700, 1, 0.02], [2900, 0.5, 0.012]], 0.001), 0.74, 0.2]),
  // a pedestrian light that is about to turn: its ticking, quicker and quicker for as long as the green man flashes, and then a small engine coming down the drive and standing there
  signal: () => M(...[0, 0.3, 0.55, 0.75, 0.9].map((t, i): [Buf, number, number] => [tick(1300, 1500, 0.014), t, 0.5 + i * 0.05]),
    [air(1.3, [0, 0, 0.25, 1, 0.6, 0.7, 1, 0], [0, 150, 0.3, 230, 1, 170], 1.3, 34), 0.95, 0.5], [air(1.3, [0, 0, 0.25, 0.8, 0.6, 0.5, 1, 0], [0, 620, 0.3, 880, 1, 700], 0.8, 34), 0.95, 0.16]),
  // a shopping trolley with somebody in it: wire that rattles, small hard wheels, and the one that was never right, flapping, for as long as it rolls
  cart: () => M([air(2.3, [0, 0, 0.05, 1, 0.85, 0.8, 1, 0], [0, 2300, 0.5, 2700, 1, 2400], 1.1, 60), 0, 0.45], [air(2.3, [0, 0, 0.06, 1, 0.85, 0.8, 1, 0], [0, 700, 0.5, 820, 1, 740], 1.6, 110), 0, 0.5],
    ...Array.from({ length: 10 }, (_, i): [Buf, number, number] => [hit(0.035, [[between(1900, 2300), 1, 0.014], [between(3300, 3900), 0.5, 0.01]], 0.001), 0.1 + i * 0.21 + between(0, 0.03), 0.42 - i * 0.015])),
  // a baby that turns over in its sleep: one small sound with its mouth half shut, and a breath after it
  coo: () => { const f = between(470, 520); return M([say(0.2, [0, f, 0.45, f * 1.16, 1, f * 0.9], [[0, 620, 1, 480], [0, 1500, 1, 1250], 3100], [0, 0, 0.2, 1, 0.7, 0.7, 1, 0], { oq: 0.6, br: 0.12, tilt: 2200 }), 0, 1], [air(0.16, [0, 0, 0.4, 1, 1, 0], [0, 1500, 1, 1100], 1.2), 0.2, 0.18]); },
  // band B, from 1310 m. One new shoe: rubber on stone, up and a little down again, too short and too rough to be a note
  eek: () => u(creak(HI, 0.11, [0, between(520, 600), 0.6, between(900, 1000), 1, between(730, 790)], [0, 0, 0.15, 1, 0.7, 0.7, 1, 0], [[1180, 1, 0.012], [2350, 0.6, 0.01], [3300, 0.3, 0.008]], 0.2)),
  // the neighbour's tongue, twice, behind his teeth: he said so. Two dry clicks, no voice in them
  tut: () => M([tick(1900, 2500, 0.014), 0, 0.8], [air(0.03, [0, 0, 0.2, 1, 1, 0], between(3200, 3800), 3), 0.004, 0.25], [tick(1700, 2200, 0.014), between(0.17, 0.2), 0.7], [air(0.03, [0, 0, 0.2, 1, 1, 0], between(3000, 3500), 3), 0.19, 0.2]),
  // a kite string is brushed: a slack thrum that drops at once, more wood (the peg) than string. It slides, so it is no note
  thrum: () => M([u(creak(HI, 0.22, [0, between(150, 165), 0.15, between(118, 128), 1, between(84, 92)], [0, 0, 0.04, 1, 0.3, 0.45, 1, 0], [[330, 1, 0.03], [870, 0.5, 0.015], [1750, 0.25, 0.01]], 0.35)), 0, 0.8], [tick(900, 1300, 0.01), 0, 0.35]),
  // a heap of dry leaves: a soft burst of paper-thin noise, and the last ones settling
  rustle: () => M([air(0.55, [0, 0, 0.06, 1, 0.35, 0.5, 1, 0], [0, 2600, 0.3, 4200, 1, 3000], 0.5, 240), 0, 0.7], [air(0.5, [0, 0, 0.3, 0.6, 1, 0], [0, 5200, 1, 3800], 0.8, 120), 0.3, 0.3], ...[0.52, 0.66, 0.83].map((t, i): [Buf, number, number] => [tick(2400, 3400, 0.012), t + between(0, 0.03), 0.3 - i * 0.07])),
  // a letterbox swallows a hat: one soft gulp down a tin throat. It falls, so it is no note
  gulp: () => u(through(HI, say(0.16, [0, between(300, 330), 0.5, between(170, 190), 1, between(105, 120)], [[0, 520, 1, 300], [0, 1100, 1, 700], 2400], [0, 0, 0.15, 1, 0.6, 0.7, 1, 0], { oq: 0.4, tilt: 1800, br: 0.1 }), [[310, 1, 0.03], [760, 0.6, 0.02], [1900, 0.3, 0.012]], 0.35)),
  // a clapperboard: two dry pieces of wood, and the street behind them
  slate: () => M([hit(0.05, by(WOOD, 2.1, 0.5), 0.0008), 0, 1], [air(0.03, [0, 1, 1, 0], 1900, 0.9), 0, 0.4], [hit(0.08, by(WOOD, 1.5, 0.4), 0.002), 0.035, 0.25]),
  // somebody on the bonnet of a parked car: thin sheet metal that gives, and comes back
  tinroof: () => M([hit(0.13, [[196, 1, 0.045], [331, 0.7, 0.035], [612, 0.4, 0.02], [1080, 0.2, 0.01]], 0.003), 0, 1], [hit(0.06, [[287, 1, 0.025], [540, 0.5, 0.015]], 0.002), 0.12, 0.45]),
  // a big drum with a slack skin: a soft push of air that sinks as it goes, so it is no note
  thump: () => M([say(0.24, [0, 96, 0.3, 74, 1, 52], [[0, 190, 1, 120], 420], [0, 0, 0.04, 1, 0.4, 0.5, 1, 0], { oq: 0.8, br: 0.02, tilt: 700 }), 0, 1], [hit(0.09, [[148, 1, 0.04], [231, 0.6, 0.03], [310, 0.3, 0.02]], 0.004), 0, 0.7], [air(0.05, [0, 1, 1, 0], 700, 0.9), 0, 0.25]),
  // eight small wheels on paving stones: a rattle that runs away, dry, too quick for a note
  casters: () => M(...Array.from({ length: 14 }, (_, i): [Buf, number, number] => [hit(0.02, [[1150 + (i % 3) * 190, 1, 0.008], [2300, 0.4, 0.005]], 0.001), i * 0.052 + between(0, 0.012), 0.75 - i * 0.04])),
  // wind that gets up in a street: a long breath between houses, no pitch in it
  gust: () => M([air(1.3, [0, 0, 0.35, 1, 0.6, 0.6, 1, 0], [0, 320, 0.4, 760, 1, 380], 0.8), 0, 0.9], [air(0.9, [0, 0, 0.5, 1, 1, 0], [0, 1500, 0.5, 2300, 1, 1400], 0.7, 40), 0.15, 0.2]),
  // sprinkles on a felt hat: five small dry grains, close together
  jimmies: () => M(...[0, 0.03, 0.055, 0.09, 0.14].map((t, i): [Buf, number, number] => [tick(3000 + i * 260, 3700 + i * 260, 0.012), t + between(0, 0.012), 0.8 - i * 0.12])),
  // a cat that has made up its mind to come along: one small rising question, in the throat
  mrrp: () => say(0.17, [0, between(360, 390), 0.6, 470, 1, between(640, 700)], [[0, 420, 1, 1000], 1800, 3000], [0, 0, 0.25, 1, 0.75, 0.7, 1, 0], { tr: [31, 0.6], oq: 0.55, tilt: 3000 }),
  // out of the fog. Something that stands: a hollow bump, twice. Something that hangs: thin iron, up there, that ticks and swings. Neither rings long enough to be a note
  foglow: () => M([hit(0.16, [[118, 1, 0.05], [205, 0.5, 0.03], [390, 0.2, 0.015]], 0.003), 0, 1], [hit(0.14, [[112, 1, 0.045], [196, 0.5, 0.03]], 0.003), 0.19, 0.6]),
  foghigh: () => M([tick(3300, 4100, 0.016), 0, 0.9], [hit(0.1, by(IRON, 2.2, 0.1), 0.001), 0.004, 0.45], [tick(3500, 4300, 0.014), 0.13, 0.7], [tick(3300, 4000, 0.014), 0.26, 0.45]),
  // six garden gnomes going over, one on the next: fired clay, hollow, each a little bigger than the one before. Not notes: two clacks apiece, near each other
  topple: () => M(...Array.from({ length: 6 }, (_, i): [Buf, number, number][] => { const f = 1050 - i * 95 + between(-20, 20); return [[hit(0.06, [[f, 1, 0.012], [f * 1.63, 0.6, 0.009], [f * 2.41, 0.3, 0.006]], 0.0008), 0.08 + i * 0.1, 0.55 + i * 0.07], [tick(700, 1000, 0.01), 0.1 + i * 0.1, 0.3]]; }).flat()),
  // a swing that lets somebody go: two dry hooks, and a long soft breath of air that goes away
  swoosh: () => M([u(creak(HI, 0.22, [0, 210, 1, 330], [0, 0, 0.2, 1, 1, 0], [[820, 1, 0.012], [1900, 0.5, 0.008]], 0.3)), 0, 0.5], [air(0.7, [0, 0, 0.2, 1, 0.6, 0.5, 1, 0], [0, 420, 0.3, 1100, 1, 500], 0.9), 0.06, 0.75]),
  // a manhole lid on the boil: iron on iron, small and quick; and the steam under it, let go
  lidrattle: () => M(...Array.from({ length: 6 }, (_, i): [Buf, number, number] => [hit(0.05, by(IRON, 1.6, 0.08), 0.001), i * 0.07 + between(0, 0.012), 0.25 + i * 0.09])),
  puff: () => M([air(0.55, [0, 0, 0.06, 1, 0.4, 0.55, 1, 0], [0, 900, 0.15, 2600, 1, 1300], 0.7), 0, 0.8], [air(0.3, [0, 0, 0.05, 1, 1, 0], [0, 180, 1, 120], 0.9), 0, 0.6]),
  // a bundle of newspapers on the pavement: all of it at once, flat, and the string
  bundle: () => M([hit(0.11, [[105, 1, 0.04], [190, 0.6, 0.025]], 0.003), 0, 0.9], [air(0.12, [0, 0, 0.05, 1, 0.4, 0.4, 1, 0], [0, 1500, 1, 700], 0.8, 40), 0.002, 0.7]),
  // another Hik: the same accident in another throat, narrower and more surprised. It glides, so it is no note
  otherhic: () => M([tick(700, 1000, 0.012), 0, 0.5], [say(0.17, [0, between(250, 270), 0.35, between(480, 520), 1, between(300, 330)], [[0, 520, 0.5, 760, 1, 430], 1500, 2700], [0, 0, 0.08, 1, 0.5, 0.8, 1, 0], { oq: 0.55, tilt: 3000 }), 0.004, 0.9]),
  // the doors of a bus: a dry clapper three times for warning, then air let out, and rubber on rubber
  busdoor: () => M(...[0, 0.14, 0.28].map((t): [Buf, number, number] => [tick(1500, 1900, 0.016), t, 0.7]), [air(0.32, [0, 0, 0.08, 1, 0.5, 0.5, 1, 0], [0, 3600, 1, 1900], 0.9), 0.43, 0.5], [hit(0.09, [[170, 1, 0.03], [310, 0.5, 0.02]], 0.002), 0.56, 0.9]),
  // a drone that has found somebody: small rotors, near, and it settles over him. Air and flutter, no tone
  // the arcade: a big sheet of paper that is turned over with somebody on it
  pageturn: () => M([air(0.42, [0, 0, 0.35, 0.8, 0.6, 1, 1, 0], [0, 900, 0.5, 2600, 1, 1300], 0.7, 60), 0, 0.8], [hit(0.07, [[230, 1, 0.025], [410, 0.5, 0.015]], 0.003), 0.36, 0.6]),
  // a whole queue tuts: six tongues, none of them together
  tuts: () => M(...Array.from({ length: 6 }, (_, i): [Buf, number, number][] => { const t = 0.02 + i * 0.075 + between(0, 0.03), f = between(1500, 2300); return [[tick(f, f * 1.2, 0.014), t, 0.8 - i * 0.05], [tick(f, f * 1.2, 0.014), t + between(0.14, 0.2), 0.6]]; }).flat()),
  // a letter of a neon sign, down on the pavement: tin and glass tube, short; and the current that is still in it. Too rough to be notes
  clang: () => M([hit(0.22, by(IRON, 0.83, 0.35)), 0, 0.9], [hit(0.07, [[205, 1, 0.03], [345, 0.6, 0.02]], 0.002), 0, 0.7], [air(0.16, [0, 0, 0.2, 1, 1, 0], [0, 3400, 1, 2500], 2, 108), 0.08, 0.35]),
  zap: () => M([air(0.12, [0, 0, 0.1, 1, 0.5, 0.2, 0.7, 1, 1, 0], [0, 3000, 1, 2300], 2.2, 108), 0, 0.7], [air(0.09, [0, 0, 0.2, 1, 1, 0], [0, 2600, 1, 3200], 2.2, 108), 0.2, 0.6]),
  // two hind hooves against nothing at all, and one of them on stone afterwards
  clop: () => M([air(0.12, [0, 0, 0.3, 1, 1, 0], [0, 700, 1, 1600], 1.2), 0, 0.6], [hit(0.09, by(WOOD, 1.55, 0.6)), 0.1, 1], [hit(0.08, by(WOOD, 1.42, 0.6)), 0.19, 0.6]),
  // chewing gum: it stretches, longer and higher, and lets go
  stretch: () => M([u(creak(HI, 0.2, [0, 90, 0.7, 170, 1, 260], [0, 0, 0.3, 0.8, 1, 0], [[520, 1, 0.012], [1300, 0.6, 0.008]], 0.3)), 0, 0.55], [say(0.16, [0, 520, 0.25, 300, 1, 150], [[0, 1200, 1, 500], 1900], [0, 0, 0.05, 1, 0.5, 0.5, 1, 0], { oq: 0.6 }), 0.2, 0.8], [tick(900, 1300, 0.012), 0.2, 0.6]),
  // an owl, once: a short one and a long one, round, from the bottom of a jug. Both slide down, so neither is a note
  hoot: () => { const one = (f: number, d: number): Buf => say(d, [0, f * 0.94, 0.2, f, 1, f * 0.86], [[0, 380, 1, 330], 760], [0, 0, 0.2, 1, 0.6, 0.8, 1, 0], { oq: 0.8, tilt: 900, br: 0.08 }); return M([one(348, 0.16), 0, 0.7], [one(338, 0.42), 0.24, 1]); },
  // a corner where it is winter: four winds that meet, and somebody's teeth
  shiver: () => M([air(0.9, [0, 0, 0.25, 1, 0.6, 0.5, 1, 0], [0, 900, 0.3, 1500, 0.6, 1100, 1, 1700], 3), 0, 0.7], ...[0.3, 0.37, 0.44, 0.52, 0.59].map((t, i): [Buf, number, number] => [tick(2200, 3200, 0.011), t + between(0, 0.012), 0.42 - i * 0.05])),
  // band I. A concertina that takes a long breath: leather and reeds that are not sounding yet. It slides, so it is no note
  wheeze: () => M([air(0.5, [0, 0, 0.3, 0.7, 0.8, 1, 1, 0], [0, 700, 1, 1500], 1.1, 52), 0, 0.6], [u(creak(HI, 0.4, [0, 120, 1, 175], [0, 0, 0.4, 1, 1, 0], [[640, 1, 0.012], [1500, 0.5, 0.008]], 0.4)), 0.05, 0.4]),
  hover: () => M([air(1.5, [0, 0, 0.15, 0.9, 0.35, 0.6, 0.8, 0.5, 1, 0], [0, 900, 0.2, 1250, 0.5, 1080, 1, 1300], 1.5, 88), 0, 0.6], [air(1.5, [0, 0, 0.2, 0.8, 0.8, 0.5, 1, 0], [0, 260, 0.3, 330, 1, 290], 1.2, 44), 0, 0.45]),
  // a garage door on its way: a slow motor, and the slats going over the roll one after the other. Not a note
  roller: () => M([u(creak(HI, 1.1, [0, 34, 0.5, 40, 1, 33], [0, 0, 0.1, 1, 0.8, 0.8, 1, 0], [[310, 1, 0.012], [760, 0.6, 0.01], [1700, 0.3, 0.006]], 0.35)), 0, 0.8], [air(1.1, [0, 0, 0.12, 1, 0.8, 0.7, 1, 0], [0, 210, 0.5, 260, 1, 200], 1.4, 34), 0, 0.4]),
  // a robot lawn-mower drives out: a small electric motor, soft and rough, with a click of its wheels at each end. Not a note: it wanders
  whirr: () => M([u(creak(HI, 0.5, [0, between(120, 135), 0.3, between(165, 180), 0.8, between(150, 165), 1, between(95, 110)], [0, 0, 0.12, 1, 0.75, 0.8, 1, 0], [[640, 1, 0.01], [1500, 0.5, 0.008], [2700, 0.25, 0.006]], 0.3)), 0, 0.8], [tick(1300, 1700, 0.01), 0.02, 0.4], [tick(1100, 1500, 0.01), 0.46, 0.3]),
  // band F, from 2500 m. A moving walkway: rubber going over rollers, for as long as it has him
  belt: () => M([air(1.0, [0, 0, 0.1, 1, 0.8, 0.8, 1, 0], [0, 260, 0.5, 330, 1, 280], 1.2, 70), 0, 0.8], ...Array.from({ length: 8 }, (_, i): [Buf, number, number] => [hit(0.035, [[between(620, 760), 1, 0.014], [between(1300, 1500), 0.4, 0.009]], 0.002), 0.06 + i * 0.112 + between(0, 0.012), 0.35])),
  // a red carpet that unrolls: soft thumps, quicker and quicker, and the end of it laid down
  unroll: () => M(...Array.from({ length: 9 }, (_, i): [Buf, number, number] => [hit(0.07, [[between(105, 125), 1, 0.045], [between(210, 240), 0.5, 0.03]], 0.006), i * 0.13 - i * i * 0.004, 0.5 + i * 0.05]), [air(0.9, [0, 0, 0.3, 0.5, 0.9, 1, 1, 0], [0, 420, 1, 900], 1.1, 60), 0, 0.35], [air(0.12, [0, 1, 1, 0], [0, 1500, 1, 700], 1), 0.88, 0.5]),
  // a plank over a hole lets go of somebody: wood that swings, slower and slower
  twang: () => M(...[0, 0.11, 0.23, 0.37].map((t, i): [Buf, number, number] => [knock(1.25 - i * 0.12), t, 0.9 - i * 0.2])),
  // a soap bubble takes him up: something wet and round that goes up without a sound of its own, nearly
  blop: () => M([say(0.16, [0, 210, 1, 520], [[0, 420, 1, 900], 1500], [0, 0, 0.25, 1, 1, 0], { oq: 0.75, br: 0.05 }), 0, 0.8], [air(0.35, [0, 0, 0.3, 1, 1, 0], [0, 900, 1, 2400], 2.2), 0.08, 0.3]),
  // a marching band is coming: boots, a drum, and somebody who only has two notes and slides between them
  pah: () => M(...[0, 0.34, 0.68].map((t, i): [Buf, number, number] => [hit(0.12, [[between(88, 98), 1, 0.08], [176, 0.4, 0.05]], 0.004), t, 0.9 - i * 0.1]), ...[0.17, 0.51].map((t, i): [Buf, number, number] => [say(0.12, [0, 128 - i * 9, 1, 104 - i * 9], [[0, 380, 1, 300], 900, 1700], [0, 0, 0.15, 1, 0.8, 0.8, 1, 0], { oq: 0.4, tilt: 1500 }), t, 0.6]), ...[0, 0.34, 0.68].map((t): [Buf, number, number] => [air(0.05, [0, 1, 1, 0], [0, 1500, 1, 800], 1), t, 0.25])),
  // a bouncy castle takes him: air that is pressed together, and thinks better of it
  bouncy: () => M([u(creak(HI, 0.3, [0, 46, 0.35, 78, 1, 52], [0, 0, 0.12, 1, 0.6, 0.7, 1, 0], [[185, 1, 0.03], [390, 0.6, 0.02], [820, 0.3, 0.012]], 0.12)), 0, 0.9], [air(0.24, [0, 0, 0.2, 1, 1, 0], [0, 300, 1, 700], 1), 0.02, 0.4]),
  // a feather has found his nose: somebody who does not want to laugh, three times
  tehee: () => { const f = between(300, 330); return M(...[0, 0.13, 0.25].map((t, i): [Buf, number, number] => [say(0.09, [0, f * (1.25 + i * 0.12), 1, f * (1 + i * 0.1)], [[0, 420, 1, 340], 1900, 2900], [0, 0, 0.2, 1, 1, 0], { br: 0.4, oq: 0.6 }), t, 0.8 - i * 0.12])); },
  // a revolving door: one wing after another goes past, with felt along its edge
  revolve: () => M(...[0, 0.3, 0.6].map((t, i): [Buf, number, number] => [air(0.2, [0, 0, 0.5, 1, 1, 0], [0, 380, 0.5, 760, 1, 420], 1.1), t, 0.8 - i * 0.12]), [knock(0.75), 0.02, 0.3]),
  // a stone frog lets go of what it had in its cheeks
  jet: () => M([air(0.6, [0, 0, 0.08, 1, 0.7, 0.8, 1, 0], [0, 1600, 0.3, 3400, 1, 2500], 0.7, 340), 0, 0.8], [hit(0.05, [[310, 1, 0.03], [520, 0.5, 0.02]], 0.004), 0, 0.4]),
  // a shoe with a spring under it: wire that is pressed together and jumps out again. It slides all the way, so it is no note
  boink: () => M([u(creak(HI, 0.26, [0, between(210, 235), 0.2, between(330, 360), 1, between(150, 170)], [0, 0, 0.06, 1, 0.4, 0.5, 1, 0], [[980, 1, 0.02], [1730, 0.6, 0.015], [2900, 0.3, 0.01]], 0.18)), 0, 0.7], [tick(1500, 2000, 0.01), 0, 0.4]),
  // a lamp post that has been shouted at stands up straight and clears its throat
  ahem: () => { const k = between(0.95, 1.1), f = 205 * k; return M([u(creak(HI, 0.16, [0, 70, 1, 260], [0, 0, 0.3, 1, 1, 0], by(LAMP, 1.3, 0.25), 0.2)), 0, 0.7], [hit(0.3, by(LAMP, 1.6, 0.35)), 0.15, 0.25],
    [u(through(HI, M([say(0.09, [0, f * 1.1, 1, f * 0.95], mm, [0, 0.2, 0.2, 1, 1, 0], { br: 0.35, tr: [38, 0.6] }), 0, 0.8], [say(0.2, [0, f * 1.25, 0.6, f * 1.2, 1, f], [[0, 420, 1, 280], 1100, 2300], [0, 0.2, 0.15, 1, 0.7, 0.8, 1, 0], { br: 0.25, tr: [44, 0.35] }), pick([0.13, 0.17]), 1]), LAMP.map(([a, b]) => [a, b, 0.05]), 0.5)), between(0.4, 0.5), 1]); },
  ...RATTLES,
  ...VOICES,
} satisfies Record<string, () => Buf>;
export type Name = keyof typeof KIT | keyof typeof MORE;
