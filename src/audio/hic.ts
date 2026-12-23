// The hiccup. A real one is a gasp that the throat slams shut on, so every one here has the same five parts:
// (lips burst) - gasp - voice leaps and breaks - throat shuts - whatever is left falls out afterwards.
import { between, mix, noise, pick, rnd, sing, strike, unit, type Curve, type Modes } from './dsp';

export type How = 'own' | 'let' | 'slip' | 'after' | 'house' | 'cone';

interface Mouth { name: string; f1: Curve; f2: Curve; tail: 'k' | 'p' | 'n' }
const MOUTHS: Mouth[] = [
  { name: 'hik', f1: [0, 480, 1, 380], f2: [0, 1700, 0.5, 2350, 1, 2500], tail: 'k' },
  { name: 'hup', f1: [0, 700, 1, 460], f2: [0, 1350, 1, 850], tail: 'p' },
  { name: 'hek', f1: [0, 620, 1, 640], f2: [0, 1650, 1, 2050], tail: 'k' },
  { name: 'hyuk', f1: [0, 330, 0.35, 420, 1, 520], f2: [0, 2500, 0.4, 1900, 1, 1000], tail: 'k' },
  { name: 'hunk', f1: [0, 760, 0.6, 600, 1, 320], f2: [0, 1500, 1, 1250], tail: 'n' },
];

const CHEST: Modes = [[165, 1, 0.09], [255, 0.8, 0.07], [430, 0.55, 0.05], [690, 0.25, 0.03]];
const PLASTIC: Modes = [[505, 1, 0.05], [1010, 0.7, 0.04], [1540, 0.5, 0.03], [2110, 0.35, 0.025], [2900, 0.2, 0.02]];
const HOUSE: Modes = [[118, 1, 0.3], [187, 1, 0.22], [298, 0.9, 0.16], [421, 0.9, 0.12], [563, 0.7, 0.1], [790, 0.5, 0.07], [1170, 0.3, 0.05]];

/** What the voice does on its way up: [x, share of the climb, x, share...], and how loud, on the same x. */
type Shape = 'leap' | 'crack' | 'flip' | 'stairs' | 'croak' | 'twice';
const SHAPES: Shape[] = ['leap', 'crack', 'flip', 'stairs', 'croak', 'twice'];
let bag: Shape[] = [], lastMouth = -1, count = 0;
/** For measuring: the same seed gives the same hiccups again. */
export const forgetHiccups = (): void => { bag = []; lastMouth = -1; count = 0; };
/** Every shape once before any comes back, so a hundred hiccups are never a sample being replayed. */
const nextShape = (): Shape => {
  if (!bag.length) { bag = [...SHAPES, 'leap', 'crack']; for (let i = bag.length; i--;) { const j = Math.floor(rnd() * (i + 1)), a = bag[i]!; bag[i] = bag[j]!; bag[j] = a; } }
  return bag.pop()!;
};

/** One gasp-leap-stop. Everything else is made of these. */
function gulp(sr: number, d: number, lo: number, hi: number, m: Mouth, size: number, press: number, breath: number, shape: Shape = 'crack'): Float32Array {
  const k = between(0.36, 0.55), h = (x: number): number => lo * (hi / lo) ** x;
  const [f0, a]: [number[], number[]] = {
    leap: [[0, h(0), 0.3, h(0.35), 0.8, h(1.04), 1, h(0.98)], [0, 0.05, 0.12, 0.85, 0.9, 1, 0.985, 0.15, 1, 0]],
    crack: [[0, h(0), k, h(0.42), k + 0.02, h(0.72), 0.86, h(1), 1, h(0.94)], [0, 0.05, 0.14, 0.8, k - 0.02, 1, k + 0.03, 0.5, k + 0.12, 1, 0.9, 1, 0.985, 0.15, 1, 0]],
    flip: [[0, h(0.15), 0.42, h(1.08), 0.55, h(1), 1, h(0.45)], [0, 0.1, 0.12, 1, 0.55, 1, 0.92, 0.8, 1, 0]],
    stairs: [[0, h(0), 0.28, h(0.08), 0.3, h(0.5), 0.55, h(0.55), 0.57, h(1), 1, h(1.03)], [0, 0.1, 0.1, 0.8, 0.27, 0.8, 0.3, 0.3, 0.38, 0.9, 0.54, 0.9, 0.57, 0.35, 0.66, 1, 0.97, 1, 1, 0]],
    croak: [[0, h(-0.55), 0.4, h(-0.5), 0.42, h(0.55), 0.9, h(1.02), 1, h(1)], [0, 0.4, 0.38, 0.7, 0.42, 0.4, 0.5, 1, 0.97, 1, 1, 0]],
    twice: [[0, h(0.1), 0.3, h(0.62), 0.32, h(0.2), 0.5, h(0.3), 0.88, h(1.06), 1, h(1)], [0, 0.2, 0.08, 0.8, 0.27, 0.8, 0.31, 0, 0.44, 0, 0.5, 0.9, 0.95, 1, 1, 0]],
  }[shape] as [number[], number[]];
  return unit(sing(sr, {
    d: shape === 'twice' || shape === 'croak' ? d * 1.4 : shape === 'stairs' ? d * 1.2 : d, f0, a,
    f: [scale(m.f1, size), scale(m.f2, size), 2950 * size, 3900 * size],
    bw: [90, 110, 170, 260], br: [0, 0.5 * breath, 0.2, 0.28 * breath, 0.9, 0.1, 1, 0], oq: press, tilt: 5200, jit: 0.02, drive: 1.6,
  }));
}
const scale = (c: Curve, k: number): Curve => (typeof c === 'number' ? c * k : c.map((v, i) => (i % 2 ? v * k : v)));

function stop(sr: number, tail: Mouth['tail'], size: number): Float32Array {
  if (tail === 'k') return unit(noise(sr, 0.034, [0, 1, 0.25, 0.7, 1, 0], [0, 2300 * size, 1, 1500 * size], 2.2));
  if (tail === 'p') return unit(mix(sr, [[unit(strike(sr, 0.05, [[520 * size, 1, 0.03], [980 * size, 0.6, 0.02]])), 0, 1], [unit(noise(sr, 0.02, [0, 1, 1, 0], 900, 0.8)), 0, 0.5]]));
  return unit(sing(sr, { d: 0.09, f0: [0, 300 * size, 1, 210 * size], a: [0, 0.8, 1, 0], f: [270 * size, 1100 * size, 2300 * size], tilt: 1800 }));
}

/** power 0..1 */
export function hiccup(sr: number, how: How, power: number, itself = false): Float32Array {
  // At the door the house joins in: his biggest one, and a wooden answer with every window in it. Once, in one gag, it is the house's own.
  if (how === 'house') return itself ? houseHic(sr) : mix(sr, [[unit(hiccup(sr, 'let', 1)), 0, 0.8], [unit(houseHic(sr)), 0.1, 1]]);
  if (how === 'cone') return coneHic(sr);
  count++;
  let i = Math.floor(rnd() * MOUTHS.length);
  if (i === lastMouth) i = (i + 1) % MOUTHS.length;
  lastMouth = i;
  const m = MOUTHS[i]!, shape = nextShape(), parts: [Float32Array, number, number][] = [];

  if (how === 'after') {
    // Swallowed: the mouth stays shut, so it goes off in the nose and the stomach.
    const f = between(250, 330);
    parts.push([unit(sing(sr, { d: 0.1, f0: [0, f, 0.6, f * 1.55, 1, f * 1.2], a: [0, 0.1, 0.2, 1, 0.85, 0.9, 1, 0], f: [300, 1050, 2200], tilt: 2200, oq: 0.5, br: 0.06 })), 0, 1]);
    parts.push([unit(strike(sr, 0.12, CHEST, 0.002)), 0.085, 0.55]);
    if (rnd() < 0.4) parts.push([unit(noise(sr, 0.09, [0, 0, 0.3, 1, 1, 0], [0, 1300, 1, 2100], 3)), 0.15, 0.14]);
    return mix(sr, parts);
  }

  const p = how === 'own' ? Math.min(power, 0.35) : power;
  // Lower and rounder for the small ones; the big ones leap well over an octave. It always jumps past G.
  const lo = (how === 'own' ? 245 : 215 + 40 * p) * between(0.86, 1.12);
  const hi = (how === 'own' ? 430 : 440 + 520 * p) * between(0.88, 1.12);
  const d = (how === 'own' ? 0.105 : 0.115 + 0.085 * p) * between(0.8, 1.25);
  let t = 0;

  if (how === 'let' && p > 0.12) {
    // The cheeks were full. They go first.
    const b = 0.022 + 0.02 * p;
    parts.push([unit(noise(sr, b, [0, 0.3, 0.2, 1, 1, 0], [0, 500, 1, 1300], 1.2)), 0, 0.35 + 0.25 * p]);
    t = b * 0.8;
  }
  if (how === 'slip') {
    // It gets out between the lips: a leak that flutters faster and faster, then two hiccups fighting for the door.
    const l = between(0.13, 0.18);
    parts.push([unit(sing(sr, { d: l, f0: [0, 340, 1, 470], a: [0, 0.2, 0.7, 1, 1, 0.3], f: [420, 1150, 2500], br: 0.3, tr: [between(26, 34), 0.95], tilt: 3500 })), 0, 0.5]);
    t = l * 0.92;
  }
  parts.push([unit(noise(sr, 0.03, [0, 0, 0.5, 1, 1, 0], [0, 900, 1, 1900], 1.4)), t, 0.22 + 0.15 * p]);
  t += 0.016;
  const hi1 = how === 'slip' ? hi * 0.72 : hi, d1 = how === 'slip' ? d * 0.6 : d;
  const main = gulp(sr, d1, lo, hi1, m, between(1, 1.16), 0.5 - 0.12 * p, between(0.6, 1.6), how === 'slip' ? 'croak' : shape);
  parts.push([main, t, 1]);
  parts.push([unit(strike(sr, 0.14, CHEST, 0.0015)), t + d1 * 0.1, 0.35 + 0.4 * p]);
  t += main.length / sr;
  if (how === 'slip') {
    parts.push([gulp(sr, d * 0.85, hi * 0.5, hi * 1.18, pick(MOUTHS), 1.08, 0.36, 1.2), t + 0.022, 1]);
    t += 0.022 + d * 0.85;
  }
  parts.push([stop(sr, m.tail, 1.05), t + between(0.006, 0.02), 0.5]);
  t += 0.03;

  if (how === 'slip') {
    // spinning: his voice goes round with him
    parts.push([unit(sing(sr, { d: 0.5, f0: [0, 620, 1, 330], a: [0, 0, 0.08, 1, 0.6, 0.6, 1, 0], f: [[0, 420, 1, 330], [0, 900, 1, 720], 2400], tr: [7.5, 0.85], br: 0.05, tilt: 2200 })), t + 0.05, 0.28]);
  } else if (how === 'let' && p > 0.55 && rnd() < 0.78) {
    // On the way up there is time to be surprised.
    const o = between(0.9, 1.1), up = rnd() < 0.35;
    parts.push([unit(sing(sr, { d: 0.2 + 0.24 * p, f0: up ? [0, 420 * o, 0.7, 640 * o, 1, 700 * o] : [0, 660 * o, 0.3, 610 * o, 1, 300 * o], a: [0, 0, 0.12, 1, 0.5, 0.7, 1, 0], f: [[0, 520, 1, 350], [0, 1050, 1, 760], 2500], br: 0.06, tilt: 2400, jit: 0.02 })), t + 0.045, 0.2 + 0.14 * p]);
  } else if (count > 3 && rnd() < 0.2) {
    // Now and then, an opinion about it.
    const kind = Math.floor(rnd() * 4);
    if (kind === 0) for (const k of [0, 0.09]) parts.push([unit(strike(sr, 0.03, [[1250 + k * 2500, 1, 0.012], [2300, 0.5, 0.009]])), t + 0.13 + k, 0.2]); // smacks his lips
    if (kind === 1) parts.push([unit(sing(sr, { d: 0.17, f0: [0, 300, 0.4, 270, 1, 340], a: [0, 0, 0.2, 1, 1, 0], f: [280, 1050, 2200], tilt: 1500 })), t + 0.1, 0.3]); // "mm?"
    if (kind === 2) parts.push([unit(noise(sr, 0.12, [0, 0, 0.6, 1, 1, 0], [0, 1500, 1, 2700], 3)), t + 0.12, 0.2]); // sniff
    if (kind === 3) parts.push([gulp(sr, 0.05, hi * 0.9, hi * 1.35, MOUTHS[0]!, 1.2, 0.5, 1), t + 0.1, 0.35]); // a very small one that was behind it
  }
  return mix(sr, parts);
}

function houseHic(sr: number): Float32Array {
  // Same five parts, but the mouth is a front door and the throat is a staircase.
  const f = between(0.94, 1.06), parts: [Float32Array, number, number][] = [];
  parts.push([unit(noise(sr, 0.11, [0, 0, 0.7, 1, 1, 0], [0, 260, 1, 620], 2)), 0, 0.4]);
  parts.push([unit(sing(sr, {
    d: 0.23, f0: [0, 92 * f, 0.42, 128 * f, 0.44, 158 * f, 0.88, 232 * f, 1, 205 * f],
    a: [0, 0.1, 0.12, 0.9, 0.42, 1, 0.46, 0.5, 0.56, 1, 0.95, 1, 1, 0],
    f: [[0, 330, 1, 430], [0, 820, 1, 1180], 1650, 2300], bw: [70, 90, 120, 200], oq: 0.42, br: 0.08, tilt: 3800, jit: 0.02, drive: 2,
  })), 0.08, 1]);
  parts.push([unit(strike(sr, 0.45, HOUSE, 0.001)), 0.09, 0.6]);
  parts.push([unit(strike(sr, 0.4, HOUSE.map(([a, b, c]) => [a * 1.13, b, c * 0.8]), 0.0004)), 0.325, 0.95]); // the door slams on it
  parts.push([unit(noise(sr, 0.05, [0, 1, 1, 0], 1100, 1)), 0.325, 0.35]);
  let t = 0.37, gap = between(0.03, 0.036), a = 0.42;
  for (let i = 0; i < 13; i++) { // windows, each pane with its own pitch, slowing down as they settle
    const g = pick([1870, 2240, 2610, 3150]) * between(0.98, 1.02);
    parts.push([unit(strike(sr, 0.09, [[g, 1, 0.05], [g * 1.63, 0.5, 0.03], [710, 0.55, 0.02]])), t, a]);
    t += gap * between(0.75, 1.25); gap *= 1.09; a *= 0.86;
  }
  parts.push([unit(strike(sr, 0.12, [[610, 1, 0.05], [1320, 0.7, 0.04], [2050, 0.4, 0.03]])), t + 0.09, 0.26]); // letter box, last
  return mix(sr, parts);
}

function coneHic(sr: number): Float32Array {
  const f = between(0.92, 1.1), d = between(0.06, 0.08), m = rnd() < 0.5 ? MOUTHS[0]! : MOUTHS[1]!;
  return mix(sr, [
    [gulp(sr, d, 520 * f, 1240 * f, m, 1.5, 0.35, 0.7), 0, 0.8],
    [unit(sing(sr, { d, f0: [0, 505, 1, 1010], a: [0, 0.3, 0.5, 1, 1, 0], f: [1010, 2020, 3030], bw: [60, 80, 120], drive: 6, oq: 0.25 })), 0, 0.35],
    [unit(strike(sr, 0.1, PLASTIC.map(([a, b, c]) => [a * f, b, c]))), d + 0.004, 0.75],
    [unit(strike(sr, 0.06, PLASTIC.map(([a, b, c]) => [a * f * 1.12, b, c * 0.6]))), d + 0.075, 0.25],
  ]);
}
