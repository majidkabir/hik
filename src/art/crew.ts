// The crew: the metres he has walked too far. Every figure of the number is somebody (docs/V12.md).
//
// HOW TO CALL IT (stable, also for the picture that is sent):
//
//   drawCrew(p, { n: 397, lang: 'en', x: 195, y: 700, h: 80, mood: 'walk', t: seconds, seed: 7 });
//
//   p      any Pen. Its ink, paper, mono and amp are used as they are (ballpoint, chalk), its halo is not: the crew brings its own rim of paper.
//   n      whole number, 0 and up. lang: 'fa' gets the Persian figures. Always the biggest figure at the left.
//   x, y   the middle of the number, and the line they stand on. h: from the soles to the top of the tallest. All in the units of p.ctx.
//   mood   walk, stand, jump, look, scared, heap, proud, asleep, lift, point, dance.
//   t      seconds, for everything that moves by itself. The same t is the same picture. phase: steps, if they are to go with somebody else's.
//   hold   0..1 through the mood where it has an end: jump (0.5 is the top), heap (1 lies still, the default), dance, lift (how high the arms are, 1 is the default).
//   at     [x, y], in the same units: what they look at, or point at. Otherwise up at him, or to the right.
//   unit   true: the "m" comes too, small, at the end of the number. It is not counted in x.
//   each   (i, figure) => a mood of its own, for one that does something else. Undefined: like the others.
//   small  how tightly they stand, 1 is ordinary.
//
//   crewAt({ the same }) says where everybody is, without drawing: figure, x, w, foot, head (top of it), handL, handR, turn, one for each figure from the left.
//   crewWidth(n, lang, h) how wide they are side by side.
//
// To put somebody on top: mood 'lift', and his back on the hands: Math.min(...crewAt(o).map((q) => q.handL[1])).
import type { Lang } from '../contract';
import { drawText, measureText } from './lettering';
import { canvas, circle, clamp, type Ctx, hash, lerp, moved, noodle, Pen, ribbon, S, Shelf, smooth } from './pen';

export type Mood = 'walk' | 'stand' | 'jump' | 'look' | 'scared' | 'heap' | 'proud' | 'asleep' | 'lift' | 'point' | 'dance';
export interface CrewOptions {
  n: number; lang: Lang; x: number; y: number; h: number; mood: Mood; t: number; seed?: number; hold?: number;
  phase?: number; at?: readonly [number, number]; unit?: boolean; small?: number;
  each?: (i: number, figure: string) => Mood | undefined;
  /** Everybody gets a place as wide as this, in hundredths of h, so that nobody moves when a figure changes. */
  slot?: number; unitDx?: number;
  /** Moves one of them, in hundredths of h: for the walk, where they come and go. */
  shift?: (i: number, figure: string) => Shift | undefined;
}
export interface Shift { dx?: number; dy?: number; rot?: number; sx?: number; sy?: number; legs?: number; run?: boolean; still?: boolean; eyes?: Eyes; hide?: boolean; /** 1: he has only just come, 0: he has been here for a while. Each has one small thing that is late. */ comes?: number }
export interface Member { figure: string; x: number; w: number; foot: [number, number]; head: [number, number]; handL: [number, number]; handR: [number, number]; turn: number }
type Eyes = 'open' | 'pop' | 'shut' | 'proud' | 'tired' | 'cross' | 'peek' | 'squeeze' | 'happy';
type Mouth = '' | 'smile' | 'flat' | 'o' | 'pant' | 'wavy' | 'grin' | 'zip';

// ---------- who they are. 100 is their height: 22 of leg, 78 of figure. y up, 0 is where the figure begins ----------
interface Who {
  s: string; w: number; fat?: number;               // the strokes, and how wide
  eye: [x: number, y: number, r: number, gap: number]; mouth: [number, number];
  hips: [number, number, number]; arms: [number, number, number, number]; // left hip, right hip, height; left and right shoulder
  step?: number; lift?: number; pace?: number;      // his way of walking
  shoe: string; face?: Eyes; says?: Mouth;
}
const SHOE = { blue: '#2742e8', green: '#00884f', orange: '#ff5b04', pink: '#ff8ab3', yellow: '#ffc21a', white: '#ffffff', sky: '#5bc8ff' };
const LATIN: Record<string, Who> = {
  0: { s: '32,78 11,68 1,42 9,13 31,0 54,12 63,40 54,67 30,78', w: 64, eye: [32, 70, 9, 10], mouth: [32, 40], hips: [24, 40, 4], arms: [4, 40, 60, 40], shoe: SHOE.sky, says: 'o' },
  1: { s: '3,57 21,78! 21,40 21,0', w: 30, eye: [20, 67, 7.6, 7.4], mouth: [21, 47], hips: [18, 24, 2], arms: [15, 38, 27, 38], step: 7, lift: 5, shoe: SHOE.white, says: 'flat' },
  2: { s: '9,56 11,70 27,79 42,68 38,48 20,26 4,5! 28,2 56,6', w: 58, eye: [20, 71, 8, 9], mouth: [4, 58], hips: [20, 40, 1], arms: [30, 34, 40, 50], step: 13, lift: 3, shoe: SHOE.orange },
  3: { s: '5,67 25,79 46,66 41,49 23,42! 45,34 50,16 30,0 3,10', w: 53, eye: [31, 73, 8.4, 9], mouth: [40, 6], hips: [22, 36, 1], arms: [44, 28, 46, 22], shoe: SHOE.green },
  4: { s: '40,79 19,50 2,24! 30,23 62,25|45,50 45,24 45,-17', w: 64, eye: [28, 64, 8, 9], mouth: [30, 23], hips: [45, 45, -18], arms: [6, 25, 60, 25], shoe: SHOE.blue, says: 'wavy' },
  5: { s: '50,77 14,76! 11,45! 29,51 48,38 49,14 29,0 5,8', w: 54, eye: [21, 63, 8.2, 9], mouth: [30, 48], hips: [20, 38, 1], arms: [14, 44, 47, 32], shoe: SHOE.yellow, says: 'smile' },
  6: { s: '46,75 24,64 7,34 11,8 30,0 49,11 49,30 31,43 11,30', w: 54, eye: [28, 38, 8.4, 9.4], mouth: [30, 6], hips: [22, 38, 1], arms: [8, 26, 50, 22], step: 6, lift: 1.5, shoe: SHOE.pink, face: 'tired', says: 'wavy' },
  7: { s: '2,75 52,78! 35,42 24,0|17,40 47,42', w: 52, eye: [28, 74, 8, 9], mouth: [35, 45], hips: [22, 28, 1], arms: [24, 40, 40, 42], step: 9, shoe: SHOE.white, face: 'tired', says: 'smile' },
  8: { s: '29,42 12,54 13,70 30,79 47,69 45,54 29,42 9,28 6,10 29,0 52,10 49,28 29,42', w: 58, eye: [30, 71, 8.4, 9.2], mouth: [29, 46], hips: [21, 38, 1], arms: [10, 28, 49, 28], step: 8, pace: 1.5, shoe: SHOE.green, says: 'pant' },
  9: { s: '46,55 31,38 12,45 6,63 24,79 43,72 47,55 42,24 27,0', w: 52, eye: [24, 72, 8, 9.4], mouth: [27, 41], hips: [25, 31, 1], arms: [40, 30, 45, 34], step: 8, lift: 9, shoe: SHOE.orange, face: 'proud', says: 'smile' },
};
const PERSIAN: Record<string, Who> = {
  '۰': { s: '17,33 4,27 1,14 8,2 21,1 31,10 30,24 15,33', w: 32, eye: [17, 22, 7.6, 8.6], mouth: [17, 6], hips: [11, 21, 1], arms: [3, 14, 30, 14], pace: 2, step: 9, lift: 7, shoe: SHOE.sky, says: 'o' },
  '۱': { s: '3,78! 15,48 17,0', w: 24, eye: [9, 68, 7.6, 7.6], mouth: [15, 47], hips: [14, 20, 1], arms: [12, 36, 20, 36], step: 7, lift: 5, shoe: SHOE.white, says: 'flat' },
  '۲': { fat: 12, s: '12,79! 15,46 18,0|14,65 24,55 37,56 46,73', w: 52, eye: [19, 28, 7.6, 8.4], mouth: [18, 11], hips: [15, 21, 1], arms: [15, 16, 22, 16], shoe: SHOE.orange, says: 'smile' },
  '۳': { fat: 11.5, s: '3,79! 16,46 18,0|10,62 20,45 33,49 38,77! 43,48 57,48 65,78', w: 70, eye: [19, 28, 7.6, 8.4], mouth: [18, 11], hips: [15, 21, 1], arms: [15, 16, 22, 16], shoe: SHOE.green, says: 'grin' },
  '۴': { fat: 12, s: '3,79! 15,46 18,0|58,74 40,79 28,64 18,42! 38,33 60,39', w: 62, eye: [19, 24, 7.6, 8.4], mouth: [18, 9], hips: [15, 21, 1], arms: [15, 14, 22, 14], shoe: SHOE.blue, says: 'pant' },
  '۵': { fat: 12, s: '33,79 13,54 2,24 9,3 25,3 34,21! 43,3 58,2 66,25 54,54 31,79', w: 68, eye: [34, 66, 8.2, 9], mouth: [16, 5], hips: [15, 51, 1], arms: [4, 28, 64, 28], shoe: SHOE.pink, says: 'smile' },
  '۶': { fat: 12.5, s: '50,71 27,79 8,63 14,44 47,42! 27,24 13,0', w: 52, eye: [25, 74, 8, 9], mouth: [24, 44], hips: [11, 17, 1], arms: [20, 14, 29, 24], step: 6, lift: 1.5, shoe: SHOE.pink, face: 'tired', says: 'wavy' },
  '۷': { fat: 13, s: '2,76 16,44 29,0! 42,42 56,76', w: 58, eye: [29, 18, 8, 9], mouth: [29, 34], hips: [1, 57, 76], arms: [21, 14, 37, 14], shoe: SHOE.yellow, says: 'grin' },
  '۸': { fat: 13, s: '2,-17 15,30 29,79! 43,32 58,-17', w: 60, eye: [29, 58, 8, 9], mouth: [29, 74], hips: [2, 58, -18], arms: [20, 44, 38, 44], shoe: SHOE.green, says: 'smile' },
  '۹': { s: '41,49 21,40 6,54 13,73 32,79 42,62! 43,28 49,0', w: 52, eye: [23, 72, 8, 9.4], mouth: [21, 42], hips: [45, 51, 1], arms: [42, 24, 47, 28], step: 8, lift: 9, shoe: SHOE.orange, face: 'proud', says: 'smile' },
};
export const FIGURES: Readonly<Record<string, { w: number }>> = { ...LATIN, ...PERSIAN };
/** The pen strokes of a figure, y up, and how thick the pen is: so that a test can lay two of them on each other. */
export const inkOf = (f: string): { lines: number[][]; fat: number; w: number } => { const k = whoIs(f); return { lines: k.s.split('|').map((l) => [...S(l).p]), fat: k.fat ?? FAT, w: k.w }; };
const whoIs = (f: string): Who => LATIN[f] ?? PERSIAN[f]!;
const LEG = 22, FAT = 14.5, GAP = 13, U = 'm';
export const figuresOf = (n: number, lang: Lang): string[] => [...String(Math.max(0, Math.floor(n)))].map((d) => (lang === 'fa' ? '۰۱۲۳۴۵۶۷۸۹'[+d]! : d));

// ---------- what they do ----------
interface Act {
  dx: number; dy: number; rot: number; sx: number; sy: number; spin: number; // dy up. spin: only the figure, about its middle
  feet: 'walk' | 'stand' | 'air' | 'sit' | 'kick'; ph: number; kick: number; step: number; legs: number;
  L?: [number, number]; R?: [number, number];                                  // hands, in the figure's own hundredths. Without: they swing
  eyes: Eyes; mouth: Mouth; look: [number, number]; z: boolean; sweat: number; comes: number; front: boolean; // front: his arms are in front of him
}
const rolls = (f: string): boolean => f === '0', onHands = (f: string): boolean => f === '۷', ownLegs = (f: string): boolean => f === '۸' || f === '4', legless = (f: string): boolean => rolls(f) || onHands(f) || ownLegs(f);

function actOf(f: string, i: number, all: number, o: CrewOptions): Act {
  const k = whoIs(f), mood = o.each?.(i, f) ?? o.mood, seed = (o.seed ?? 1) * 7 + i, own = hash(seed, 3), t = o.t, ph = (o.phase ?? t * 12) * (k.pace ?? 1) + own * 6.28, last = i === all - 1;
  const a: Act = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, spin: 0, feet: 'walk', ph, kick: 0, step: 1, legs: 1, eyes: k.face ?? 'open', mouth: k.says ?? '', look: [0.6, 0], z: false, sweat: 0, comes: 0, front: false };
  if (f === '7') a.rot = 0.13; if (f === '6' || f === '۶') a.rot = 0.07;
  const strut = (): void => { // everybody his own way
    const s = Math.sin(ph), b = Math.abs(Math.cos(ph));
    if (rolls(f)) { a.spin = ph * 0.72; a.dy = b * 1.5; }
    else if (f === '1' || f === '۱') { a.rot += s * 0.05; a.dy = b * 2; }
    else if (f === '2') { a.rot += Math.sin(ph * 0.5) * 0.07; a.dy = Math.sin(ph * 0.5 + 1) * 3 - 3; }
    else if (f === '4') { a.dy = b * 11; a.sy = 1 - 0.07 * (1 - b); a.rot += s * 0.07; }
    else if (f === '8') { a.sx = 1 + 0.06 * Math.sin(ph * 1.3); a.dy = b * 2; a.sweat = 1; }
    else if (f === '9' || f === '۹') { a.rot -= 0.05; a.dy = b * 4; }
    else if (f === '6' || f === '۶') { a.sy = 0.96; a.dy = b * 1.2; a.rot += s * 0.03; }
    else if (f === '۸') { a.sx = 0.74 + 0.3 * b; a.sy = 1.03 - 0.06 * b; }
    else if (f === '۷') { a.rot += s * 0.1; a.dy = b * 3; }
    else if (f === '۰') { a.dy = b * 5; }
    else { a.rot += s * 0.06; a.dy = b * 3.4; }
  };
  const gaze = (from: readonly [number, number]): void => { const at = o.at; if (!at) { a.look = [from[0], from[1]]; return; } const x = at[0] - (o.x + (i - (all - 1) / 2) * 0.5 * o.h), y = o.y - 0.7 * o.h - at[1], l = Math.hypot(x, y) || 1; a.look = [x / l, y / l]; };
  switch (mood) {
    case 'walk': strut(); gaze([0.7, 0]); break;
    case 'stand': a.feet = 'stand'; gaze([0.5, 0.2]); if (rolls(f)) a.spin = 0; break;
    case 'look': strut(); gaze([0.35, 0.95]); a.eyes = 'pop'; a.mouth = 'o'; if (i % 2 === 0) a.R = [k.w + 9, k.eye[1] + 12]; else a.L = [-9, k.eye[1] + 6]; break;
    case 'jump': {
      const q = o.hold !== undefined ? clamp(o.hold * 1.35 - (all - 1 - i) * 0.35 / Math.max(1, all - 1)) : (t * 1.6 + own * 0.25) % 1, up = Math.sin(clamp(q) * Math.PI);
      a.feet = 'air'; a.dy = up * (19 + 9 * own); a.sy = 1 + 0.14 * Math.sin(clamp(q) * Math.PI * 2 + 0.6) * (q < 1 ? 1 : 0); a.sx = 2 - a.sy; a.rot += (own - 0.5) * 0.36 * up; a.eyes = 'pop'; a.mouth = 'o'; gaze([0.2, 0.95]);
      a.L = [k.arms[0] - 15, k.arms[1] + 24]; a.R = [k.arms[2] + 15, k.arms[3] + 24]; break;
    }
    case 'scared': {
      const way = f === '0' || f === '۰' ? 2 : Math.floor(hash(seed, 5) * 3); a.front = true; a.feet = 'stand'; a.mouth = 'wavy'; a.rot = 0; a.dx = Math.sin(t * 46 + i) * 0.9;
      const [ex, ey, r, g] = k.eye; if (way === 0) { a.eyes = 'peek'; a.L = [ex - g + 1, ey]; a.R = [ex + g + 1, ey - 5]; } else if (way === 1) { a.eyes = 'squeeze'; a.L = [ex - g - 8, ey + 9]; a.R = [ex + g + 8, ey + 9]; a.sy = 0.8; a.sx = 1.08; } else { a.eyes = 'pop'; a.look = [0, 0]; a.sy = 0.88; a.sx = 1.05; a.L = [ex - 5, ey - r - 9]; a.R = [ex + 6, ey - r - 9]; }
      break;
    }
    case 'heap': {
      const q = clamp((o.hold ?? 1) * 1.5 - (all - 1 - i) * 0.5 / Math.max(1, all - 1)), fall = q * q * (3 - 2 * q), bump = Math.sin(clamp((q - 0.75) * 4) * Math.PI) * 6; // the first one stops, and everybody behind him does not
      const lean = (legless(f) ? 0.2 : last ? 0.34 : i % 2 ? 0.16 : 0.27) + (hash(seed, 8) - 0.5) * 0.06; /* all the same way, like dominoes, or two of them become one letter */ a.feet = 'sit'; a.rot = lean * fall; a.dy = -(legless(f) ? 0 : LEG * 0.86) * fall + bump + (i % 2 && !last && !legless(f) ? 8 : 0) * fall; a.dx = (i - (all - 1) / 2) * 7 * fall;
      a.eyes = (['cross', 'pop', 'squeeze', 'tired'] as const)[Math.floor(hash(seed, 9) * 4)]!; a.look = [hash(seed, 1) * 2 - 1, -0.7]; a.mouth = i % 2 ? 'wavy' : 'o';
      a.L = [k.arms[0] - 17, k.arms[1] - 14]; a.R = [k.arms[2] + 13, k.arms[3] + 17]; if (fall < 0.35) { a.feet = 'air'; a.L = [k.arms[0] - 16, k.arms[1] + 22]; a.eyes = 'pop'; } break;
    }
    case 'proud': a.front = true; a.feet = 'stand'; a.eyes = 'proud'; a.mouth = 'smile'; a.rot = -0.06; a.sy = 1.05 + 0.015 * Math.sin(t * 3 + i); a.L = [k.arms[0] - 6, k.arms[1] - 15]; a.R = [k.arms[2] + 6, k.arms[3] - 15]; break;
    case 'asleep': a.feet = 'sit'; a.dx = (i - (all - 1) / 2) * 7; a.dy = legless(f) ? 0 : -LEG * 0.86; a.rot = (i % 2 ? -0.12 : 0.15); a.sy = 0.97 + 0.025 * Math.sin(t * 2 + i); a.eyes = 'shut'; a.mouth = i % 2 ? 'o' : ''; a.z = last || all > 2 && i === 0; a.L = [k.arms[0] - 7, k.arms[1] - 24]; a.R = [k.arms[2] + 7, k.arms[3] - 24]; break;
    case 'lift': { const q = clamp(o.hold ?? 1); strut(); a.rot *= 0.3; if (!rolls(f)) a.dy *= 0.4; else a.spin = 0; a.eyes = i % 3 === 1 ? 'pop' : 'squeeze'; a.mouth = 'zip'; a.look = [0, 1]; a.sweat = 1; const top = 92 / a.sy; a.L = [lerp(k.arms[0] - 9, -8, q), lerp(k.arms[1], top, q)]; a.R = [lerp(k.arms[2] + 9, k.w + 8, q), lerp(k.arms[3], top, q)]; break; }
    case 'point': { strut(); gaze([1, 0.25]); a.eyes = 'pop'; a.mouth = 'grin'; const l = Math.hypot(a.look[0], a.look[1]) || 1; a.R = [k.arms[2] + 27 * a.look[0] / l, k.arms[3] + 6 + 27 * a.look[1] / l]; if (a.look[0] < -0.2) { a.L = [k.arms[0] + 27 * a.look[0] / l, k.arms[1] + 6 + 27 * a.look[1] / l]; a.R = undefined; } break; }
    case 'dance': { // a chorus line. One of them always kicks the other way
      const beat = (o.hold !== undefined ? o.hold * 4 : t * 2.6), side = Math.floor(beat) % 2 ? 1 : -1, q = Math.sin((beat % 1) * Math.PI), wrong = all > 1 && i === Math.floor(hash(o.seed ?? 1, 77) * all) ? -1 : 1;
      a.feet = 'kick'; a.kick = q * side * wrong; a.rot = -0.1 * side * wrong * q; a.dy = q * 8; a.eyes = wrong < 0 ? 'pop' : 'happy'; a.mouth = wrong < 0 ? 'wavy' : 'grin'; a.look = [i ? -1 : 1, -0.2]; a.L = [-GAP - 7, 50]; a.R = [k.w + GAP + 7, 50]; break;
    }
  }
  if (f === '2' || f === '3') a.mouth = ''; // one has a beak, the other is all tongue
  const s = o.shift?.(i, f); if (s) { a.dx += s.dx ?? 0; a.dy += s.dy ?? 0; a.rot += s.rot ?? 0; a.sx *= s.sx ?? 1; a.sy *= s.sy ?? 1; a.legs = s.legs ?? 1; if (s.comes) { a.comes = s.comes; if ('06۰۳'.includes(f) && s.comes > 0.35) a.eyes = 'shut'; } if (s.eyes) a.eyes = s.eyes; if (s.still) { a.feet = 'stand'; a.look = [0, 0]; a.rot = 0; a.dy = 0; } if (s.run) { a.feet = 'walk'; a.ph = t * 34; a.step = 1.7; a.L = [k.arms[0] - 18, k.arms[1] + 10]; a.R = [k.arms[2] + 15, k.arms[3] + 12]; a.mouth = 'pant'; a.sweat = 1; if (rolls(f)) a.spin = t * 16; } }
  return a;
}

// ---------- where they are ----------
interface Spot { f: string; k: Who; a: Act; x: number; i: number }
const widthOf = (fs: string[], tight = 1): number => fs.reduce((s, f) => s + whoIs(f).w, 0) + GAP * tight * (fs.length - 1);
export const crewWidth = (n: number, lang: Lang, h: number, small = 1): number => widthOf(figuresOf(n, lang), small) * h / 100;
function spots(o: CrewOptions): Spot[] {
  const fs = figuresOf(o.n, o.lang), tight = o.small ?? 1; if (o.slot) return fs.map((f, i) => ({ f, k: whoIs(f), a: actOf(f, i, fs.length, o), x: (i + 0.5 - fs.length / 2) * o.slot! - whoIs(f).w / 2, i })); let x = -widthOf(fs, tight) / 2;
  return fs.map((f, i) => { const s = { f, k: whoIs(f), a: actOf(f, i, fs.length, o), x, i }; x += s.k.w + GAP * tight; return s; });
}
/** From the figure's own hundredths to where it is: turned about its feet, stretched from its soles. */
function place(s: Spot, x: number, y: number): [number, number] { const { a, k } = s, mx = (k.hips[0] + k.hips[1]) / 2, X = (x - mx) * a.sx, Y = (y + LEG * a.legs) * a.sy, c = Math.cos(a.rot), n = Math.sin(a.rot); return [s.x + mx + a.dx + X * c + Y * n, a.dy + Y * c - X * n]; }
export function crewAt(o: CrewOptions): Member[] {
  const u = o.h / 100, to = ([x, y]: [number, number]): [number, number] => [o.x + x * u, o.y - y * u];
  return spots(o).map((s) => { const { a, k } = s, [L, R] = handsOf(s); return { figure: s.f, x: o.x + (s.x + a.dx) * u, w: k.w * u, foot: to([s.x + k.w / 2 + a.dx, Math.max(0, a.dy)]), head: to(place(s, k.eye[0], Math.max(...tops(k)))), handL: to(place(s, ...L)), handR: to(place(s, ...R)), turn: a.rot }; });
}
const tops = (k: Who): number[] => S(k.s.replace(/\|.*/, '')).p.filter((_, i) => i % 2).map((y) => y + (k.fat ?? FAT) / 2);
function handsOf({ a, k }: Spot): [[number, number], [number, number]] { const s = Math.sin(a.ph) * 9; return [a.L ?? [k.arms[0] - 9 + s, k.arms[1] - 14], a.R ?? [k.arms[2] + 9 + s, k.arms[3] - 14]]; }

// ---------- how they look ----------
const bodies = new Shelf<{ c: HTMLCanvasElement }>(4e6), BOX = { l: 16, r: 24, t: 14, b: 32 };
export const clearCrew = (): void => bodies.clear();
/** The figure itself, without face and legs. Small ones are made once and kept as pictures. */
function figure(p: Pen, f: string, k: Who, i: number, t: number): void {
  const c = p.ctx, px = scale, v = p.amp ? (Math.floor(t * 6) + i) % 3 : 0;
  if (px > 2.6 || p.fine > 1) { body(p, k, f, v); return; }
  const z = Math.ceil(px * 16) / 16, key = `${f}|${v}|${z}|${p.ink}|${p.mono}|${p.paper}`; let img = bodies.get(key)?.c;
  if (!img) { img = canvas((k.w + BOX.l + BOX.r) * z, (78 + BOX.t + BOX.b) * z); const g = img.getContext('2d')!; g.scale(z, z); g.translate(BOX.l, 78 + BOX.t); p.ctx = g; body(p, k, f, v); p.ctx = c; bodies.put(key, { c: img }); }
  c.drawImage(img, -BOX.l, -78 - BOX.t, img.width / z, img.height / z);
}
/** Shoes, hands and eyes are the same few pictures again and again: made once, and put where they belong. */
function stamp(p: Pen, name: string, x: number, y: number, rot: number, draw: () => void, half = 22): void {
  const c = p.ctx, put = (): void => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); };
  if (scale > 2.6 || p.fine > 1) { put(); draw(); c.restore(); return; }
  const z = Math.ceil(scale * 16) / 16, key = `${name}|${z}|${p.ink}|${p.mono}|${p.paper}`; let img = bodies.get(key)?.c;
  if (!img) { img = canvas(half * 2 * z, half * 2 * z); const g = img.getContext('2d')!; g.scale(z, z); g.translate(half, half); p.ctx = g; const { amp } = p; p.amp = 0; draw(); p.amp = amp; p.ctx = c; bodies.put(key, { c: img }); }
  put(); c.drawImage(img, -half, -half, img.width / z, img.height / z); c.restore();
}
let scale = 1; // pixels of the picture for one hundredth of h, in the drawing that is being made
const flipped = new Map<string, number[][]>();
const strokesOf = (s: string): number[][] => { let q = flipped.get(s); if (!q) { q = s.split('|').map((l) => S(l).p.map((v, i) => (i % 2 ? -v : v))); flipped.set(s, q); } return q; };
function body(p: Pen, k: Who, f: string, v: number): void {
  const c: Ctx = p.ctx, fat = k.fat ?? FAT, seed = (f.codePointAt(0)! % 97) * 5 + v * 3, amp = p.amp ? 0.7 : 0, q = strokesOf(k.s); c.fillStyle = p.paper; for (const l of q) ribbon(c, l, false, fat + 6, seed, amp, 0.9);
  c.fillStyle = p.mono || p.ink; q.forEach((l, i) => ribbon(c, l, false, fat, seed + i, amp, 0.82));
}
const dot = (p: Pen, x: number, y: number, r: number, col: string): void => p.fill(circle(x, y, r), col);
function eyes(p: Pen, k: Who, a: Act, blink: boolean): void {
  const [ex, ey, r, g] = k.eye, kind = blink && a.eyes === 'open' ? 'shut' : a.eyes;
  for (const s of [-1, 1]) {
    const x = ex + s * g, y = -ey + (s > 0 ? -1 : 0), R = (kind === 'pop' ? 1.22 : 1) * r * (s > 0 ? 1.06 : 0.96), ring = R.toFixed(1);
    stamp(p, `eye${ring}`, x, y, 0, () => p.shape(circle(0, 0, R, R * 1.06), '#fff', 2.6, p.ink, 0, 0));
    const lx = clamp(a.look[0], -1, 1), ly = -clamp(a.look[1], -1, 1);
    if (kind === 'shut') p.line({ closed: false, p: [x - R * 0.7, y, x, y + R * 0.4, x + R * 0.7, y] }, 2.8);
    else if (kind === 'proud' || kind === 'happy') p.line({ closed: false, p: [x - R * 0.7, y + 2, x, y - R * 0.45, x + R * 0.7, y + 2] }, 2.8);
    else if (kind === 'cross') { p.line({ closed: false, p: [x - R * 0.5, y - R * 0.5, x, y, x + R * 0.5, y + R * 0.5] }, 2.8); p.line({ closed: false, p: [x + R * 0.5, y - R * 0.5, x, y, x - R * 0.5, y + R * 0.5] }, 2.8); }
    else if (kind === 'squeeze') p.line({ closed: false, p: [x - s * R * 0.6, y - R * 0.55, x + s * -0.1 * R + s * R * 0.4, y, x - s * R * 0.6, y + R * 0.55] }, 2.8);
    else { dot(p, x + lx * R * 0.45, y + ly * R * 0.45, R * (kind === 'pop' ? 0.34 : 0.46), p.ink); if (kind === 'tired') { const lid = circle(x, y, R, R * 1.06), cut = y + R * 0.05; p.fill({ closed: true, p: lid.p.map((v, i) => (i % 2 ? Math.min(v, cut) : v)) }, p.ink); } }
  }
}
function mouth(p: Pen, k: Who, a: Act, t: number): void {
  const [x, my] = k.mouth, y = -my, pale = '#fff'; if (p.halo > 0) return;
  const curve = (...q: number[]): void => p.line({ closed: false, p: q }, 3, p.mono ? p.paper : pale, 0.8), was = p.mono, light = (f: () => void): void => { if (was) p.mono = p.paper; f(); p.mono = was; };
  switch (a.mouth) {
    case 'smile': light(() => curve(x - 6, y - 1, x, y + 3, x + 6, y - 2)); break;
    case 'flat': light(() => curve(x - 5, y, x, y, x + 5, y)); break;
    case 'zip': light(() => { curve(x - 6, y, x, y + 0.5, x + 6, y); curve(x - 3, y - 3, x - 3, y, x - 3, y + 3); curve(x + 3, y - 3, x + 3, y, x + 3, y + 3); }); break;
    case 'wavy': light(() => curve(x - 7, y, x - 3.5, y - 2.5, x, y + 1.5, x + 3.5, y - 2.5, x + 7, y)); break;
    case 'grin': p.shape(circle(x, y, 7, 4.6), '#fff', 1.6, p.ink, 0, 0); p.line({ closed: false, p: [x - 6, y, x, y + 0.4, x + 6, y] }, 1.6); break;
    case 'o': p.shape(circle(x, y, 4.6, 5.6), '#ff4b6e', 2.2, '#fff', 0, 0); break;
    case 'pant': { const l = 5 + 2.5 * Math.sin(t * 15); p.shape(circle(x, y, 6, 4.4), '#5c0a2c', 1.8, '#fff', 0, 0); p.shape(circle(x + 1, y + l, 3.8, l), '#ff4b6e', 1.6, p.ink, 0, 0); break; }
    default:
  }
}
/** The one thing that each of them has on. */
function wears(p: Pen, f: string, k: Who, a: Act, t: number): void { // and when he has just come, it comes a moment after him: a hat that lands, a tie that is still turning, a tongue that is not out yet
  const lw = 2.4, d = a.comes, tie = (s: string, x: number, y: number): void => p.shape(moved(moved(S(s), -x, -y), x, y, d * 2.2), SHOE.blue, lw), hat = (s: string): void => { p.shape(moved(S(s), 0, -11 * d), SHOE.green, lw); p.shape(moved(S('4,-83 24,-86 44,-86 44,-90 24,-90 4,-88 z'), 0, -11 * d), SHOE.green, lw * 0.8); };
  switch (f) {
    case '1': tie('21,-34 10,-40! 10,-28! 21,-34! 32,-40! 32,-28! 21,-34 z', 21, -34); break;
    case '2': { const g = Math.max(0, Math.sin(t * 9)) * 3 + d * 7; p.shape(S('9,-66! -13,-55! 7,-52! z'), SHOE.orange, lw); p.shape(moved(S('7,-54! -9,-50! 8,-46! z'), 0, g), SHOE.orange, lw); break; }
    case '3': { const g = a.eyes === 'shut' ? 0 : Math.sin(t * 17) * 4; const out = S('27,-45 16,-47 6,-43 5,-39 14,-36.5 27,-38 z'); p.shape(moved({ ...out, p: out.p.map((v, i) => (i % 2 ? v : 27 - (27 - v) * (1 - 0.75 * d))) }, -3, g * 0.5, g * 0.03), '#ff4b6e', lw); break; }
    case '5': p.shape(moved(S('12,-80! 14,-91 26,-97 37,-90 39,-80! z'), 0, -10 * d), SHOE.blue, lw); p.shape(circle(26, -98 - 14 * d, 4), '#fff', lw * 0.8); break;
    case '6': p.shape(moved(S('-8,-4! 8,-4! 8,4! -8,4! z'), 24, -62, -0.9), '#ffc2a0', 1.8); p.line(moved(S('-2,-1 2,1'), 24, -62, -0.9), 1.4); break;
    case '8': if (p.mono) break; dot(p, 13, -55, 4.6 + 3 * d, '#f5222d'); dot(p, 46, -55, 4.6 + 3 * d, '#f5222d'); break;
    case '9': hat('12,-86! 14,-103! 34,-105! 36,-88! z'); break;
    case '۹': hat('12,-86! 15,-103! 35,-105! 36,-88! z'); break;
    case '۱': tie('17,-32 6,-38! 6,-26! 17,-32! 28,-38! 28,-26! 17,-32 z', 17, -32); break;
    case '۵': if (p.mono) break; dot(p, 17, -54, 4.4 + 3 * d, '#f5222d'); dot(p, 51, -54, 4.4 + 3 * d, '#f5222d'); break;
    default:
  }
  void k;
}
function shoe(p: Pen, x: number, y: number, col: string, rot = 0): void { stamp(p, `shoe${col}`, x, y - 5, rot, () => p.shape(S('-7,-6! 2,-7! 6,-3 13,-1 14,5! -7,5! z'), col, 2.4)); }
function legs(p: Pen, f: string, k: Who, a: Act, own = false): void { // from the hips down to the line; the figure is drawn over them
  if ((rolls(f) && a.feet !== 'kick') || ownLegs(f) !== own) return;
  const [l, r, hy] = k.hips, floor = LEG * a.legs, reach = k.step ?? 10, up = k.lift ?? 6;
  if (onHands(f)) { // he walks on his hands, and his feet have never had it so good
    for (const [x, s] of [[l, -1], [r, 1]] as const) { const y = -hy - 14 + Math.sin(a.ph * 0.5 + s) * 2, X = x + s * 3 - (s < 0 ? 9 * a.comes : 0); p.line(noodle(x, -hy, X, y, s * 2), 5.8); shoe(p, X, y + 6, k.shoe, -0.25); }
    for (const s of [-1, 1]) { const q = a.feet === 'walk' ? a.ph + (s > 0 ? Math.PI : 0) : 1.57, x = 29 + s * 7 + Math.cos(q) * 6, y = floor - (a.feet === 'air' ? 6 : Math.max(0, Math.sin(q)) * 5 * (a.feet === 'walk' ? 1 : 0)); p.line(noodle(29 + s * 4, -4, x, y - 4, s * 3), 5.4); p.shape(circle(x, y - 4, 5.4, 4), '#fff', 2.2, p.ink, 0, 0); } return;
  }
  if (ownLegs(f)) { if (f === '4') { shoe(p, 46 - 13 * a.comes, floor, k.shoe, a.feet === 'air' ? 0.5 : 0); if (a.feet === 'kick') { p.line(noodle(45, -8, 45 + a.kick * 22, 6, 4), 5.2); shoe(p, 45 + a.kick * 24, 8, k.shoe, -a.kick * 0.7); } } else for (const x of [l, r]) shoe(p, x + 1 - (x === l ? 13 * a.comes : 0), floor, k.shoe, a.feet === 'air' ? 0.5 : 0); return; }
  for (const s of [-1, 1]) {
    const hx = s < 0 ? l : r; let x = hx, y = floor, rot = 0, bend = -3;
    if (a.feet === 'walk') { const q = a.ph + (s > 0 ? Math.PI : 0); x += Math.cos(q) * reach * a.step - (s < 0 ? 11 * a.comes : 0); y -= Math.max(0, -Math.sin(q)) * up * a.step; rot = Math.max(0, -Math.sin(q)) * 0.5; }
    else if (a.feet === 'air') { x += s * 7 - 3; y -= 5; rot = 0.6; bend = s * 5; }
    else if (a.feet === 'sit') { x += s < 0 ? -15 : 20; y = 4 - a.dy * 0.2; rot = s < 0 ? -1.2 : -0.9; bend = 4; }
    else if (a.feet === 'kick' && a.kick * s > 0) { const q = Math.abs(a.kick); x += s * 26 * q; y -= 24 * q; rot = -s * 0.9 * q; bend = 0; }
    else x += s * 2;
    p.line(noodle(hx, -hy, x, y - 6, bend), 5.6); shoe(p, x, y, k.shoe, rot);
  }
}
function hands(p: Pen, s: Spot, front: boolean): void {
  const { a, k, f } = s; if (onHands(f) || front !== a.front) return; const [L, R] = handsOf(s);
  for (const [[x, y], sx, sy, b] of [[L, k.arms[0], k.arms[1], 4], [R, k.arms[2], k.arms[3], -4]] as const) { if (y === -999) continue; const hold = noodle(sx, -sy, x, -y, b); p.tube(hold, 3.6, '#fff', 2.2); stamp(p, 'hand', x, -y, 0, () => p.shape(circle(0, 0, 5.2), '#fff', 2.4, p.ink, 0, 0)); }
}
function drops(p: Pen, k: Who, t: number): void { for (const i of [0, 1]) { const q = (t * 1.7 + i * 0.5) % 1, x = k.eye[0] - 14 - q * 17, y = -k.eye[1] - 12 - Math.sin(q * 3) * 9; p.shape(moved(S('0,-5 3.4,1 0,4.4 -3.4,1 z'), x, y, 0.5), SHOE.sky, 1.5); } }

export function drawCrew(p: Pen, o: CrewOptions): void {
  const c = p.ctx, m = c.getTransform(), { halo, amp, hx, hy, seed } = p, u = o.h / 100, all = spots(o); p.halo = 0; scale = Math.hypot(m.a, m.b) * u; c.save(); c.translate(o.x, o.y); c.scale(u, u); p.amp = amp ? 0.6 : 0;
  for (const s of o.mood === 'heap' ? all : [...all].reverse()) if (!o.shift?.(s.i, s.f)?.hide) one(p, s, o.t, amp ? 1 : 0);
  if (o.unit) unit(p, o, (o.slot ? o.slot * all.length - 6 : widthOf(all.map((s) => s.f), o.small)) / 2);
  c.restore(); Object.assign(p, { halo, amp, hx, hy, seed });
}
function one(p: Pen, s: Spot, t: number, boil: number): void {
  const { a, k, f } = s, c = p.ctx, mx = (k.hips[0] + k.hips[1]) / 2, step = boil ? Math.floor(t * 8) % 3 : 0, fa = f in PERSIAN; c.save();
  c.translate(s.x + mx + a.dx, -a.dy); c.rotate(a.rot); c.scale(a.sx, a.sy); c.translate(-mx, -LEG * a.legs);
  p.begin(s.i * 31 + step * 5 + 3); hands(p, s, false); legs(p, f, k, a);
  c.save(); if (rolls(f)) { if (a.feet !== 'kick') c.translate(0, LEG - 2); c.translate(k.w / 2, -39); c.rotate(a.spin); c.translate(-k.w / 2, 39); }
  figure(p, f, k, s.i, t); legs(p, f, k, a, true); p.begin(s.i * 17 + step * 3 + 1);
  if (rolls(f) && (a.mouth === 'o' && a.eyes === 'pop')) { p.fill(circle(32, -38, 21, 26), '#5c0a2c'); p.fill(circle(33, -23, 14, 10), '#ff4b6e'); }
  wears(p, f, k, a, t); if (!rolls(f)) mouth(p, k, a, t); eyes(p, k, a, boil > 0 && hash(Math.floor(t * 5), s.i, 9) < 0.05); c.restore();
  hands(p, s, true); if (a.sweat && boil) drops(p, k, t + s.i * 0.3); c.restore();
  if (a.z) for (const i of fa ? [0] : [0, 1]) { const q = boil ? (t * 0.4 + i * 0.33) % 1 : 0.3 + i * 0.25, e = place(s, k.eye[0] + 14, fa ? 74 : 80); c.globalAlpha = Math.min(1, 3 * (1 - q)); drawText(c, 'z', e[0] + q * 16, -e[1] - q * 15, (fa ? 20 : 15) + q * 9, { color: p.mono || p.ink, weight: 0.17, halo: p.paper, seed: fa ? Math.floor(t * 0.4) : i }); c.globalAlpha = 1; }
}
/** The m is small, has three legs of its own, and would like to go home. */
/** How much room the unit takes, in hundredths of h. */
export const unitWidth = (lang: Lang): number => (lang === 'fa' ? measureText('متر', 46, { weight: 0.17 }).width + 16 : 74);
const EM = '3,40 7,1|7,27 20,41 31,30 31,1|31,28 44,41 56,29 57,1';
function unit(p: Pen, o: CrewOptions, at: number): void {
  const c = p.ctx, walking = o.mood === 'walk' || o.mood === 'look' || o.mood === 'point' || o.mood === 'lift', ph = (o.phase ?? o.t * 12) * 1.4, hop = o.mood === 'jump' ? Math.sin(clamp(o.hold ?? (o.t * 1.6) % 1) * Math.PI) * 20 : walking ? Math.abs(Math.sin(ph)) * 2 : 0, down = o.mood === 'heap' || o.mood === 'asleep'; c.save(); p.begin(91);
  if (o.lang === 'fa') { const w = measureText('متر', 46, { weight: 0.17 }).width; c.translate(-at - 14 - w + (o.unitDx ?? 0) - (down ? 26 : 0), -hop); stamp(p, 'metre', w / 2, -28, 0, () => drawText(p.ctx, 'متر', -w / 2, 14, 46, { weight: 0.17, color: p.mono || p.ink, halo: p.paper, seed: 3 }), 56); c.restore(); return; }
  c.translate(at + 13 + (down ? 24 : 0), -hop); const q = strokesOf(EM), lift = [0, 1, 2].map((i) => (walking ? Math.max(0, Math.sin(ph + i * 2.1)) * 4 : 0)); c.translate(0, down ? 2 : -5);
  p.line({ closed: false, p: [4, -38, -4, -46 + Math.sin(o.t * 20) * 3, -3, -56] }, 5); stamp(p, 'm', 30, -20, 0, () => { const g = p.ctx; g.translate(-30, 20); for (const l of q) { g.fillStyle = p.paper; ribbon(g, l, false, 17, 3, 0, 0.9); } for (const l of q) { g.fillStyle = p.mono || p.ink; ribbon(g, l, false, 11.5, 3, 0.5, 0.85); } g.translate(30, -20); }, 48);
  [7, 31, 57].forEach((x, i) => { p.shape(moved(S('-6,-5! 2,-6! 6,-3 10,0 10,4! -6,4! z'), x, 1 - lift[i]!, 0), SHOE.white, 2.2); });
  const k: Who = { ...LATIN['1']!, eye: [47, 37, 6, 6.4] }; eyes(p, k, { eyes: o.mood === 'asleep' ? 'shut' : o.mood === 'heap' ? 'cross' : o.mood === 'scared' ? 'squeeze' : 'open', look: [0.6, o.mood === 'look' || o.mood === 'jump' ? 1 : 0] } as unknown as Act, false); c.restore();
}
export { U as UNIT, smooth as ease };
