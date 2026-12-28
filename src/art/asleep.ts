// Whoever fell on tonight's street sleeps in what felled him (docs/BOARD.md). Each is a picture made once and then only moved: a phone draws forty of them for the price of one Hik.
// Local units are centimetres as everywhere: origin on the pavement under the middle of the picture, y down. `stir`: the second drawing, in which he turns over.
import type { ObstacleId, ObstacleView } from '../contract';
import { SIZE } from '../core/tuning';
import { C, limb, zzz } from './further/kit';
import { hole } from './ground';
import { drawHat, drawHik, drawMug, HC, type Pose, sit, stand } from './hik';
import { canvas, circle, type Ctx, hash, moved, Pen, poly, S, Shelf, spline } from './pen';
import { INK, RED } from './places';
import { preben } from './swap';
import { cone, drawObstacle, type Env } from './things';

export interface Rest { p: Pen; c: Ctx; lw: number; env: Env; stir: boolean; key: number }
/** l, r, t: what the picture covers, in cm to the left, to the right and upwards. zx, zy: where his z's leave him. */
interface Scene { l: number; r: number; t: number; z: [x: number, y: number]; draw(k: Rest): void }

const F = (k: Rest, s: string, col: string, dx = 0, dy = 0, r = 0, w = 1): void => k.p.shape(moved(S(s), dx, dy, r), col, k.lw * w), L = (k: Rest, s: string, w = 1, col?: string, dx = 0, dy = 0, r = 0): void => k.p.line(moved(S(s), dx, dy, r), k.lw * w, col);
const within = (k: Rest, x: number, y: number, turn: number, f: () => void): void => { k.c.save(); k.c.translate(x, y); k.c.rotate(turn); f(); k.c.restore(); };
const dozing = (over: Partial<Pose> = {}): Pose => ({ ...stand(), eyes: 'shut', mouth: 'sleep', mug: 0, ...over });
/** When he turns over one eye comes open. It does not see anything. */
const him = (k: Rest, o: Pose): void => { if (k.stir) { o.eyes = 'oneShut'; o.mouth = 'wavy'; o.lookX = -0.5; } drawHik(k.p, o, k.lw); };
const thing = (k: Rest, id: ObstacleId, x: number, over: Partial<ObstacleView> = {}): void => { const s = SIZE[id]; within(k, x, 0, 0, () => drawObstacle(k.p, { key: 3, id, x: 0, w: s.w, lo: s.lo, hi: s.hi, t: 0.4, act: 0, ...over }, k.env)); };

/** Asleep on the pavement, on his side. head 1: at the right. y: how high he lies. */
function lies(k: Rest, x: number, y = 0, head: 1 | -1 = 1, over: Partial<Pose> = {}): void {
  const h = k.stir ? -head as 1 | -1 : head; within(k, x, -y - 25, 0, () => { k.c.scale(h, 1); k.c.rotate(Math.PI / 2 - 0.06); k.c.translate(0, 58); him(k, dozing({ legs: 24, body: 68, lean: 0, bend: 0.12, footL: [-9, 3, 0.5], footR: [14, -2, 0.3], handL: [-6, 34], elbowL: 9, handR: [20, 18], elbowR: -8, noMug: true, hat: [-2, 0, -0.1], ...over })); });
}
/** Over something, on his stomach, and everything hangs down. y: the top of it. */
function hangs(k: Rest, x: number, y: number, over: Partial<Pose> = {}): void {
  within(k, x, -y - 20, 0, () => { k.c.rotate(Math.PI / 2 + (k.stir ? 0.16 : 0.03)); k.c.translate(0, 62); him(k, dozing({ legs: 26, body: 68, bend: 1.05, lean: 0.1, footL: [22, -2, 1.3], footR: [40, -8, 1.3], handL: [52, -12], elbowL: 6, handR: [40, -8], elbowR: 4, noMug: true, hat: [1, 0, 0.12], ...over })); });
}
/** Sits against it, as he always has. */
function leans(k: Rest, x: number, over: Partial<Pose> = {}): void { const o = dozing(); sit(o, 0, true); Object.assign(o, { eyes: 'shut', mouth: 'sleep', lean: -0.2, bend: -0.22, hat: [-2, 0, -0.05], handL: [-13, -29], handR: [13, -18], lookX: 0, ...over }); within(k, x, 0, 0, () => { if (k.stir) k.c.scale(-1, 1); him(k, o); }); }
const beside = (k: Rest, x: number): void => drawMug(k.p, x, -14, 0, k.lw); // it stands, and it is full. It always is
const ground = (k: Rest, a: number, b: number): void => k.p.line({ closed: false, p: [a, 1, (a * 2 + b) / 3, 0, (a + b * 2) / 3, 2, b, 0] }, k.lw * 1.1);

const SCENES: Partial<Record<ObstacleId, Scene>> = {
  // head first. The lid hangs open, and it has the look of somebody who has had enough to eat
  bin: { l: 62, r: 62, t: 168, z: [10, -118], draw(k) {
    const kick = k.stir ? 13 : 0; k.c.save(); k.c.beginPath(); k.c.rect(-120, -400, 240, 312); k.c.clip(); within(k, 0, -146, Math.PI, () => { k.c.translate(0, 0); drawHik(k.p, dozing({ legs: 30, body: 66, wide: 1.04, noArms: true, noMug: true, noHat: true, footL: [-15 - kick, 2, 0.5], footR: [10, 9 + kick, -0.5] }), k.lw); }); k.c.restore();
    F(k, '-29,-86! 29,-86! 24,-8! -24,-6! z', '#12a5a0'); L(k, '-11,-78 -10,-14', 0.9, '#0b6f76'); L(k, '10,-78 8,-14', 0.9, '#0b6f76'); F(k, '-18,-56! 17,-56! 15,-34! -16,-33! z', '#fff', 0, 0, 0, 0.7); L(k, '-10,-48 -7,-46 -4,-48', 0.8); L(k, '4,-48 7,-46 10,-48', 0.8); L(k, '-6,-40 1,-36.5 8,-41', 0.8);
    k.p.shape(circle(-19, -7, 8), '#3a3550', k.lw); within(k, 33, -84, 1.35, () => F(k, '-3,2! -2,-6 14,-13 52,-13 66,-5 67,2! z', '#0b7f86')); drawHat(k.p, -47, -6, 0.1, k.lw * 0.9);
  } },
  kerb: { l: 84, r: 84, t: 78, z: [52, -66], draw(k) { thing(k, 'kerb', -22); lies(k, 0, 12, 1, { lean: 0.12, handL: [-2, 44], mouth: 'sleep' }); } },
  lamp: { l: 80, r: 96, t: 352, z: [62, -328], draw(k) { thing(k, 'lamp', -72, { act: 0, lo: 2.6 }); hangs(k, 8, 268); within(k, -58, 0, 0, () => beside(k, 0)); } },
  // on the line with the others, by the ears of his hat if it had any
  washing: { l: 100, r: 100, t: 190, z: [16, -170], draw(k) {
    for (const [x, d] of [[-88, -1], [88, 1]] as const) k.p.tube(poly([x, 0, x + d * 2, -90, x - d * 2, -172], false), 5, '#a8673a', k.lw * 0.9);
    k.p.line(spline([[-88, -166], [-40, -157], [2, -150], [44, -157], [88, -166]], false), k.lw * 0.9);
    F(k, '-74,-162! -36,-157! -34,-104 -37,-92! -54,-97 -72,-90! z', '#fff'); L(k, '-60,-152 -59,-104', 0.8, '#7d95ff'); F(k, '46,-158! 58,-160! 57,-128 66,-122 62,-114 44,-116 z', '#fff', 0, 0, 0, 0.9); L(k, '46,-146 58,-147', 1.2, HC.green); L(k, '45,-134 57,-135', 1.2, HC.green); F(k, '66,-161! 80,-163! 78,-122! 66,-120! z', '#ff7a00', 0, 0, 0, 0.9);
    within(k, 4, -14, k.stir ? 0.16 : -0.05, () => him(k, dozing({ footL: [-10, -3, 0.9], footR: [9, -6, 0.8], legs: 30, body: 74, wide: 0.92, handL: [-13, 97 - 42], elbowL: 8, handR: [12, 97 - 38], elbowR: -8, noMug: true, hat: [-3, -1, -0.3], lean: 0 })));
    for (const x of [-30, 36]) F(k, '-3,-9! 3,-9! 4,9! -4,9! z', '#ffcc00', x, -154, x * 0.004, 0.7);
  } },
  bikes: { l: 118, r: 118, t: 118, z: [34, -108], draw(k) { within(k, -118, 0, 0, () => { k.c.scale(0.79, 0.79); thing({ ...k, lw: k.lw * 1.2, env: { ...k.env, lw: k.lw * 1.2 } }, 'bikes', 0, { fallen: [1, 1, 1, 1, 1, 1], act: 1 }); }); lies(k, 0, 40, 1); } },
  // he has taken the hammock with him, stripes and all
  hammock: { l: 92, r: 92, t: 82, z: [58, -70], draw(k) {
    lies(k, 0, 2, 1, { noArms: true }); const s = k.stir ? -1 : 1; k.c.save(); k.c.scale(s, 1); k.p.shape(spline([[-86, -8, 1], [-52, -44], [-6, -58], [18, -56, 1], [22, -30], [20, -3, 1], [-30, 2], [-62, -2]], true), '#f5222d', k.lw * 1.05); for (const x of [-50, -30, -10, 8]) k.p.line({ closed: false, p: [x, -46 - (x + 50) * 0.16, x + 4, -24, x + 2, -4] }, k.lw * 1.4, '#fff'); k.p.line(spline([[-86, -8], [-96, -20], [-90, -2]], false), k.lw * 0.9); k.c.restore();
  } },
  // there is a hole, and at the edge of it there is a hat
  undrawn: { l: 82, r: 82, t: 74, z: [26, -48], draw(k) {
    hole(k.c, k.p, -62, 62, 0, 0, 44, INK, 1.5); k.c.save(); k.c.beginPath(); k.c.rect(-120, -200, 240, 214); k.c.clip(); within(k, k.stir ? -14 : 6, 40, 0, () => him(k, dozing({ legs: 0, body: 60, noArms: true, noMug: true, hatOver: true, mouth: 'dots' }))); k.c.restore();
    limb(k.p, -30, 20, -52, -3, -6, 6.2, HC.pink, k.lw); F(k, '-8,2 -9,-4 -3,-7 5,-6 8,0 3,4 z', HC.pink, -56, -3); beside(k, 74); ground(k, -92, -62); ground(k, 62, 92);
  } },
  cone: { l: 74, r: 92, t: 142, z: [-22, -128], draw(k) { leans(k, -22, { hats: [[0, 0.02], [0, -0.12]] }); within(k, 40, 0, 0, () => cone(k.p, { act: 0, t: 0.4 }, k.env, true)); } },
  barrier: { l: 88, r: 96, t: 206, z: [40, -196], draw(k) { thing(k, 'barrier', -12); hangs(k, 0, 150); } },
  crossout: { l: 90, r: 86, t: 156, z: [-40, -108], draw(k) { thing(k, 'crossout', -22); leans(k, -38); for (const [a, b] of [[-74, -10], [-10, -74]]) k.p.line({ closed: false, p: [a!, -100, (a! + b!) / 2 + 3, -52, b!, -6] }, k.lw * 1.7, RED, 0.6); } },
  ducks: { l: 104, r: 104, t: 104, z: [66, -58], draw(k) { lies(k, 0, 0, 1); within(k, k.stir ? 6 : -4, -47, 0, () => { k.c.scale(0.82, 0.82); thing({ ...k, lw: k.lw * 1.15, env: { ...k.env, lw: k.lw * 1.15 } }, 'ducks', -88, { act: 0 }); }); } },
  // she did stop. Afterwards
  jogger: { l: 84, r: 90, t: 78, z: [56, -62], draw(k) { lies(k, 0, 0, 1, { eyes: 'cross' }); if (k.p.halo <= 0) for (const [x, y, r] of [[-36, -34, 0.3], [-6, -18, 0.1], [20, -40, 0.35]]) within(k, x!, y!, r!, () => { k.c.scale(1.35, 1.35); k.p.fill(S('-11,-3 -5,-6 6,-5 12,0 6,5 -5,5 -11,3 z'), '#7a1648'); for (const q of [-6, 0, 6]) k.p.line({ closed: false, p: [q, -3, q + 0.6, 0, q + 0.4, 3] }, k.lw * 0.6, '#ffc2d8'); }); drawHat(k.p, -62, -6, -0.12, k.lw * 0.9); } },
  cat: { l: 84, r: 84, t: 98, z: [58, -60], draw(k) { lies(k, 0, 0, 1); within(k, k.stir ? -18 : -30, -45, 0, () => thing(k, 'cat', 0)); } },
  sprinkler: { l: 96, r: 96, t: 96, z: [54, -58], draw(k) { k.p.fill(circle(0, 2, 92, 11), '#58b7ff'); lies(k, 0, -4, 1); if (k.p.halo <= 0) for (const [x, y] of [[-52, 5], [30, 8], [66, 2]]) L(k, '-9,0 0,-2 9,0', 0.8, '#fff', x, y); thing(k, 'sprinkler', -82, { beat: 0.5, act: 1 }); } },
  steam: { l: 80, r: 80, t: 128, z: [54, -104], draw(k) { thing(k, 'steam', -35); for (const [x, y, r] of [[-40, -30, 18], [-8, -34, 22], [26, -31, 19], [0, -16, 15]]) k.p.shape(circle(x!, y!, r!, r! * 0.78), '#fff', k.lw * 0.8); lies(k, 0, 46, 1); } }, // it is warm there
  cement: { l: 84, r: 84, t: 112, z: [10, -98], draw(k) { F(k, '-78,2 -60,-12 -10,-16 48,-14 78,0 60,10 -30,12 z', '#c9ccd6'); k.c.save(); k.c.beginPath(); k.c.rect(-120, -300, 240, 292); k.c.clip(); within(k, 0, 34, k.stir ? -0.14 : 0.1, () => him(k, dozing({ handL: [-26, 6], handR: [25, 20] }))); k.c.restore(); L(k, '-30,-7 -14,-4 6,-7 28,-3', 1); L(k, '-56,2 -44,4', 0.8); } },
  hose: { l: 86, r: 86, t: 76, z: [58, -62], draw(k) { lies(k, 0, 0, 1); for (const x of [-34, -18, -2, 14]) k.p.tube(spline([[x - 5, 1], [x - 9, -28], [x + 2, -54], [x + 9, -26], [x + 5, 2]], false), 3.6, '#00a86b', k.lw * 0.7); k.p.tube(spline([[16, 2], [42, 6], [70, -2], [84, 4]], false), 3.6, '#00a86b', k.lw * 0.7); } },
  trolley: { l: 72, r: 72, t: 138, z: [10, -124], draw(k) { within(k, 0, -34, 0.04, () => him(k, dozing({ legs: 4, body: 64, footL: [26, 6, -0.5], footR: [36, 12, -0.8], handL: [-22, -4], handR: [26, -2], noMug: true, lean: -0.1 }))); thing(k, 'trolley', -47); } },
  paperboy: { l: 84, r: 84, t: 72, z: [58, -60], draw(k) { lies(k, 0, 0, 1); for (const [x, y, r, w] of [[-40, -26, 0.1, 40], [-8, -30, -0.12, 44]] as const) within(k, x, y, r, () => { k.p.shape(poly([-w / 2, -26, w / 2, -24, w / 2 + 2, 27, -w / 2 + 1, 26]), '#fffdf4', k.lw * 0.8); if (k.p.halo <= 0) for (const q of [-14, -6, 2, 10]) k.p.line({ closed: false, p: [-w / 2 + 6, q, 0, q + 1, w / 2 - 6, q] }, k.lw * (q < -10 ? 1.3 : 0.55), '#3a3550'); }); } }, // warmest at the sports pages
};
SCENES.puddle = SCENES.sprinkler; SCENES.newspaper = SCENES.paperboy; SCENES.gnomes = { l: 100, r: 100, t: 118, z: [50, -60], draw(k) { within(k, -96, 0, 0, () => { k.c.scale(0.64, 0.64); thing({ ...k, lw: k.lw * 1.45, env: { ...k.env, lw: k.lw * 1.45 } }, 'gnomes', 0); }); lies(k, 6, 0, 1); } };

// washing day: whoever is not on the line is in the basket, or has been folded with the rest
const LINEN: Record<string, Scene> = {
  basket: { l: 78, r: 84, t: 122, z: [-22, -108], draw(k) { within(k, -10, -22, k.stir ? 0.1 : -0.12, () => him(k, dozing({ legs: 6, body: 66, noArms: true, noMug: true, footL: [30, 8, -0.4], footR: [44, 12, -0.6] }))); F(k, '20,-50 34,-74 52,-70 58,-48 z', '#ffd400'); F(k, '-62,-48 -54,-64 -40,-60 -34,-46 z', '#2742e8'); F(k, '44,-46! 60,-50! 70,-22 60,-16 50,-26 z', '#fff'); L(k, '48,-40 61,-43', 1.1, HC.green); L(k, '51,-32 64,-35', 1.1, HC.green);
    F(k, '-70,-48! 70,-48! 60,-4 0,0 -60,-4 z', '#d99a4e'); for (const y of [-36, -24, -12]) L(k, `${-68 - y * 0.12 - 4},${y} 0,${y + 3} ${64 + y * 0.12 + 3},${y}`, 0.7, '#a8673a'); for (const x of [-44, -22, 0, 22, 44]) L(k, `${x},-46 ${x * 0.94},-24 ${x * 0.88},-4`, 0.6, '#a8673a'); L(k, '-74,-49 0,-46 74,-49', 1.8); } },
  pile: { l: 84, r: 84, t: 138, z: [54, -124], draw(k) { [['#fff', '#9db7ea'], ['#ffd400', '#e0a800'], ['#ff8ab3', '#e8427c'], ['#bfe8ff', '#7db4d8']].forEach(([col, line], i) => { const y = -14 - i * 15, x = [0, 5, -4, 3][i]!; F(k, `${x - 62},${y + 14}! ${x - 65},${y + 4} ${x - 61},${y}! ${x + 61},${y - 1}! ${x + 65},${y + 6} ${x + 62},${y + 14}! z`, col!); L(k, `${x - 58},${y + 7} ${x},${y + 8} ${x + 60},${y + 7}`, 0.6, line); }); lies(k, 0, 56, 1, { mouth: 'smile' }); } },
};
const TALLER: Partial<Record<ObstacleId, number>> = { football: 210, crossing: 300, swing: 270, balloons: 300, bucket: 330 };
const BARS: readonly ObstacleId[] = ['watchman', 'boom', 'crossing', 'gate', 'swing', 'seesaw', 'mower', 'letterbox', 'trampoline', 'sofa', 'mattress'];
/** For everything else: he sits against it; or he went over it; or it stands where he lies, and only his feet are to be seen. */
function plain(id: ObstacleId): Scene {
  const s = SIZE[id] ?? SIZE.bin, wide = Math.min(s.w, 5.2) * 100, high = Math.min(s.hi > 3 ? 2.6 : s.hi, 2.6) * 100, z = Math.min(1, 150 / wide), W = wide * z, tall = TALLER[id] ?? 0, own = (k: Rest, x: number): void => within(k, x, 0, 0, () => { k.c.scale(z, z); const lw = k.lw / Math.max(z, 0.62); thing({ ...k, lw, env: { ...k.env, lw } }, id, 0); });
  if (BARS.includes(id) && high >= 30) { const top = Math.min(high, 150) * z; return { l: Math.max(80, W / 2 + 20), r: Math.max(92, W / 2 + 34), t: Math.max(top + 70, high * z + 40, tall), z: [44, -top - 48], draw(k) { own(k, -W / 2); hangs(k, 0, top - 4); } }; }
  if (high > 85 && wide > 90) return { l: W / 2 + 66, r: W / 2 + 40, t: Math.max(high * z + 60, tall), z: [-W / 2 - 20, -66], draw(k) { lies(k, -W / 2 + 6, 0, k.stir ? 1 : -1, {}); own(k, -W / 2 + 14); } };
  return { l: 74, r: W + 46, t: Math.max(128, high * z + 40, tall), z: [-22, -112], draw(k) { leans(k, -20); own(k, 26); } };
}
const kept = new Map<string, Scene>();
export function sceneOf(by: string): Scene { let s = kept.get(by); if (!s) { if (LINEN[by]) return LINEN[by]; const id = (Object.hasOwn(SIZE, by) ? by : 'bin') as ObstacleId; s = SCENES[id] ?? plain(id); kept.set(by, s); } return s; }

/** Not over somebody who hangs, floats, or is only a hat. */
export const canCover = (by: string): boolean => sceneOf(by).t < 116 && !['undrawn', 'cement', 'sprinkler', 'puddle', 'hammock', 'gnomes', 'bikes'].includes(by);
/** Somebody has been round with blankets. */
function blanket(k: Rest, s: Scene): void {
  const sits = s.z[0] < 0, top = sits ? -30 : -50, from = sits ? -34 : -78, to = sits ? 44 : 2, cols = [['#7a4be0', '#ffd400'], ['#12a5a0', '#fff'], ['#ff7a00', '#fff3cf']][k.key % 3]!; k.c.save(); if (k.stir) k.c.scale(-1, 1); // up to his chin, and his face looks out
  k.p.shape(spline([[from + 4, top * 0.55, 1], [from + 22, top], [(from + to) / 2, top - 3], [to - 4, top + 2, 1], [to + 4, top * 0.5], [to - 2, 3, 1], [(from + to) / 2, 1], [from - 6, 4, 1], [from - 2, top * 0.3]], true), cols[0]!, k.lw); if (k.p.halo <= 0) for (const f of [0.34, 0.68]) k.p.line({ closed: false, p: [from, top * (1 - f) * 0.62 + 2, (from + to) / 2, top * (1 - f) - 1, to, top * (1 - f) * 0.9] }, k.lw * 1.5, cols[1]!); k.c.restore();
}

// ---------- the beds of the first three ----------
/** 1 the hammock, 2 the bench, 3 the bath. */
export const BEDS: Record<1 | 2 | 3, Scene> = {
  1: { l: 170, r: 172, t: 196, z: [44, -126], draw(k) {
    for (const [x, d] of [[-128, -1], [128, 1]] as const) { F(k, '-9,0! -6,-90 -8,-166 8,-166 7,-90 11,0! z', '#a8673a', x); k.p.shape(spline([[x - 38, -150], [x - 44, -176], [x - 14, -196], [x + 20, -192], [x + 42, -170], [x + 32, -146], [x, -138]], true), '#00904f', k.lw); if (k.p.halo <= 0) k.p.scrib(poly([x + d * 6, -188, x + 32, -170, x + 26, -150, x - 6, -146]), '#006b3c', k.lw, 10, -1, 6); }
    k.p.line(poly([-120, -112, -84, -96], false), k.lw); k.p.line(poly([120, -112, 84, -96], false), k.lw); lies(k, 2, 46, k.stir ? -1 : 1, { mouth: 'smile', hat: [-3, 2, -0.2] });
    k.p.shape(spline([[-86, -98, 1], [-60, -66], [0, -52], [60, -66], [86, -98, 1], [66, -46], [0, -26], [-66, -46]], true), '#f5222d', k.lw * 1.05); if (k.p.halo <= 0) for (const x of [-50, -30, -10, 10, 30, 50]) k.p.line({ closed: false, p: [x, -58 + Math.abs(x) * -0.12, x + 1, -42, x + 1, -32 - Math.abs(x) * 0.12] }, k.lw * 1.4, '#fff');
  } },
  2: { l: 112, r: 112, t: 126, z: [58, -116], draw(k) {
    for (const y of [-92, -76]) k.p.shape(poly([-96, y, 96, y + 1, 95, y + 10, -95, y + 9]), '#00a86b', k.lw * 0.9); for (const x of [-80, 80]) k.p.tube(poly([x, 0, x, -50, x + 2, -96], false), 5, '#3a3550', k.lw * 0.8); lies(k, 0, 46, 1, { mouth: 'smile' }); k.p.shape(poly([-100, -46, 100, -45, 98, -34, -98, -35]), '#00a86b', k.lw); if (k.p.halo <= 0) for (const [x, l] of [[-60, 13], [-20, 20], [34, 11], [72, 17]]) k.p.line({ closed: false, p: [x!, -36, x! + 0.5, -36 + l! / 2, x!, -36 + l!] }, k.lw * 1.3, '#00a86b', 0.9); // it is still wet
  } },
  3: { l: 112, r: 116, t: 138, z: [-34, -118], draw(k) {
    within(k, -36, -26, 0, () => him(k, dozing({ legs: 10, body: 66, lean: -0.2, noArms: true, noMug: true, mouth: 'smile' }))); k.p.tube(poly([50, -60, 58, -66, 66, -58], false), 6.4, HC.pink, k.lw); F(k, '-7,-7! 4,-8! 9,-2 19,0 21,7! -8,7! z', HC.shoe, 62, -72, -1.3); // one shoe on. He had not decided yet
    for (const [x, r] of [[-60, 9], [-14, 11], [4, 8], [22, 12], [40, 9]]) k.p.shape(circle(x!, -66, r!), '#fff', k.lw * 0.7); F(k, '-12,4 -11,-6 -3,-7 -2,-16 7,-18 12,-10 9,-4 12,3 z', '#ffd400', 14, -76); F(k, '-1,0! 9,-1 1,4! z', '#ff7a00', 25, -88, 0, 0.7); k.p.fill(circle(21, -89, 1.8), INK);
    F(k, '-98,-66! 98,-66! 90,-26 66,-12 -66,-12 -90,-26 z', '#fff', 0, 0, 0, 1.1); L(k, '-102,-66 0,-64 102,-66', 2); L(k, '-78,-46 -70,-28', 1, '#c9d6ea'); for (const x of [-60, 60]) F(k, '-8,-14! 8,-14! 10,-2 0,1 -11,-2 z', '#ffcc00', x, 0); k.p.tube(spline([[96, -70], [100, -92], [88, -96], [84, -86]], false), 5, '#c9ccd6', k.lw * 0.8);
  } },
};
/** Preben. It is his hammock. He is not angry; he has only got up. t: seconds; look: -1..1. */
export function drawPreben(p: Pen, lw: number, t: number, still: boolean): void {
  const c = p.ctx, tap = still ? 0 : Math.max(0, Math.sin(t * 5)) * 2; preben(p, lw, { awake: true, folded: true, look: Math.sin(t * 0.7) > 0.4 ? 0.9 : -0.9 }); c.save();
  for (const [a, b] of [[-19, 13], [19, -13]] as const) { p.tube(spline([[a, -78], [a * 1.36, -64], [b, -62 - (a > 0 ? 5 : 0)]], false), 7, '#ffd400', lw * 0.85); p.shape(circle(b, -62 - (a > 0 ? 5 : 0), 5.4), '#c98a5a', lw * 0.75); } p.shape(poly([4, -4 - tap, 26, -3 - tap * 2.2, 26, 3 - tap * 2, 3, 3]), '#c98a5a', lw * 0.7); // arms folded, and one foot that taps
  L({ p, c, lw } as Rest, '-14,-123 -4,-120', 1.1); L({ p, c, lw } as Rest, '7,-120 17,-123', 1.1); c.restore();
}

// ---------- pictures ----------
export type Ink = 'full' | 'pale' | 'bronze'; // on the board; on the pavement while somebody else walks; as a statue
const INKS: Record<Exclude<Ink, 'full'>, [ink: string, paper: string]> = { pale: ['#6f7fa6', '#d9e0f0'], bronze: ['#1f4a43', '#7fb8a4'] };
export interface Picture { c: HTMLCanvasElement; x: number; y: number; w: number; h: number; z: [number, number] } // in cm, from the pavement under his middle
const pictures = new Shelf<Picture>(26e6);
export const clearSleepers = (): void => pictures.clear();
/** k: pixels for a centimetre, as they are on the screen. */
export function picture(by: string, bed: 0 | 1 | 2 | 3, stir: boolean, key: number, k: number, ink: Ink = 'full', cover = false): Picture {
  const s = bed ? BEDS[bed] : sceneOf(by), id = `${bed || by}|${stir}|${ink}|${cover ? key % 3 : '-'}|${k.toFixed(3)}`, had = pictures.get(id); if (had) return had;
  const pad = 14, W = s.l + s.r + pad * 2, H = s.t + 60, c = canvas(W * k, H * k), g = c.getContext('2d')!, p = new Pen(g), lw = 4.3;
  g.scale(k, k); g.translate(s.l + pad, s.t + 14); p.amp = 0.5;
  const env: Env = { lw, t: 0.4, step: 0, calm: true, night: 1, hikDx: 1, tr: x => x, ink: INK, biro: false }, rest: Rest = { p, c: g, lw, env, stir, key };
  const all = (seed: number): void => { p.begin(seed); s.draw(rest); if (cover && !bed) blanket(rest, s); };
  if (ink === 'full') { p.halo = 1.6; p.hx = -1.1; p.hy = 0.6; p.paper = '#fff'; all(91); p.halo = 0; all(91); } else { const [line, paper] = INKS[ink]; p.ink = p.mono = env.ink = line; p.paper = paper; env.biro = true; all(91); }
  return pictures.put(id, { c, x: -s.l - pad, y: -s.t - 14, w: W, h: H, z: s.z });
}
export { zzz, hash, C };
