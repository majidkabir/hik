// Nearly is funny (docs/STORY.md 18): over the top on his stomach, a waltz, nothing under his feet, ducks that duck. How each looks; how long it takes is in the rules.
import type { HikView, NearlyView, ObstacleView } from '../contract';
import { drawHat, drawHik, type Pose, stand } from './hik';
import { HAT_SIZE, hatFace } from './juice';
import { circle, lerp, noodle, type Pen, poly, S, seg, smooth, spline } from './pen';

const wave = (t: number, n: number): number => Math.sin(t * Math.PI * 2 * n), bump = (t: number, a: number, b: number): number => Math.sin(seg(t, a, b) * Math.PI);
const put = (o: Pose, a: Partial<Pose>): void => { Object.assign(o, a); };
const plain = (o: Pose): void => put(o, { ...stand(), sandwich: o.sandwich, carry: o.carry, shoes: o.shoes, specs: o.specs, hats: o.hats, hatLook: o.hatLook, face: o.face, join: 1 });

/** What he looks like while it is done to him, and for a while after, when that was the plan all along. */
export function nearlyPose(o: Pose, v: HikView, calm: boolean): void {
  const n = v.nearly;
  if (v.over !== undefined && !v.fall && v.mode === 'walk') { strolls(o, v.over); return; }
  if (!n) return;
  if (n.p < 1) { if (n.id === 'belly') onHisStomach(o, n, calm); if (n.id === 'duckling') overDucks(o, n); return; }
  if (v.holding || v.fall || n.after === undefined) return;
  after(o, n, v);
}

// ---------- over the top, on his stomach ----------
const HAT_OFF = 0.555; // from here on it is on its own, and all that came with it
/** Four ways of lying across something. All of them end head first, and with a roll. */
function onHisStomach(o: Pose, n: NearlyView, calm: boolean): void {
  const p = n.p, hit = 1 - seg(p, 0.02, 0.1), lies = seg(p, 0.09, 0.5), tip = smooth(seg(p, 0.48, 0.66)), roll = smooth(seg(p, 0.8, 1)), t = calm ? 0.2 : lies, kick = calm ? 0 : wave(p, 9);
  plain(o);
  put(o, { pivot: 45, legs: 34, body: 70, rot: 1.42, bend: 1, eyes: 'pop', mouth: 'hic', lookX: 0.9, lookY: 0.1, handL: [10, 30], elbowL: 8, handR: [24, 22], elbowR: -6, hat: [2, 1, 0.1], footL: [-15, -4, 0.9], footR: [8, -4, 0.9] });
  if (n.way === 0) { const a = calm ? 0.2 : lies * 3.6; put(o, { footL: [-4 + wave(a, 1) * 27, -4 + Math.max(0, wave(a + 0.25, 1)) * 15, 1.1], footR: [0 - wave(a, 1) * 27, -4 + Math.max(0, -wave(a + 0.25, 1)) * 15, 1.1], eyes: 'level', mouth: 'smile', lookX: 0.9 }); } // he walks on. That there is no pavement has nothing to do with him
  if (n.way === 1) { const k = (1 - Math.cos(t * 2 * Math.PI * 2)) / 2; put(o, { rot: 1.5, handL: [lerp(4, -36, k), lerp(50, 6, k)], elbowL: 4, handR: [lerp(8, 38, k), lerp(46, 6, k)], elbowR: -4, footL: [lerp(-6, -32, k), lerp(-10, 14, k), 0.3], footR: [lerp(6, 30, k), lerp(-10, 14, k), 0.3], bend: 0.3, eyes: 'proud', mouth: k > 0.5 ? 'puff' : 'hic' }); o.cheekL = o.cheekR = k > 0.5 ? 9 : 0; } // he swims
  if (n.way === 2) { o.rot = 1.5 + (calm ? 0 : Math.sin(lies * Math.PI * 3) * 0.5) * (1 - tip); put(o, { bend: 0.1, footL: [-11, -8, 0.3], footR: [10, -8, 0.3], handL: [-26, 20], handR: [28, 18], eyes: 'pop', mouth: 'dots', lookY: 0.7 }); } // up, down, up
  if (n.way === 3) { put(o, { bend: 1.5, footL: [8, 4, 1.4], footR: [26, 2, 1.4], handL: [34, 10], elbowL: 3, handR: [38, 6], elbowR: -3, eyes: 'shut', mouth: 'sleep' }); } // it is not uncomfortable
  if (hit > 0) { o.body = lerp(o.body, 48, hit); o.wide = 1 + 0.4 * hit; o.eyes = 'squeeze'; o.mouth = 'wavy'; }
  if (p < 0.4 && n.way !== 3) { o.spill = seg(p, 0, 0.4); o.splash = 34; }
  if (tip > 0) { o.rot = lerp(o.rot, Math.PI, tip); o.bend = lerp(o.bend, 0, tip); if (tip > 0.4) put(o, { eyes: 'pop', mouth: 'dots', lookX: 0, lookY: -0.2, handL: [-26, 26], elbowL: -8, handR: [25, 30], elbowR: 8, footL: [-9 - 9 * kick, -4, 0.5], footR: [9 - 9 * kick, -4, 0.2] }); onHisHead(o, n.way, p, calm); } // straight down, and standing on his head, he looks at us
  if (p >= HAT_OFF) put(o, { noHat: true, hats: [] });
  if (roll > 0) { const b = Math.sin(roll * Math.PI); put(o, { rot: lerp(Math.PI, Math.PI * 2, roll), pivot: lerp(45, 33, b), body: 70 - 26 * b, wide: 1 + 0.26 * b, legs: 34 - 20 * b, eyes: 'squeeze', mouth: 'wavy', cover: 0, cheekL: 0, cheekR: 0, handL: [-13, 4], handR: [16, 8], footL: [-10, 12 * b, 0.9 * b], footR: [14, 9 * b, 0.6 * b] }); }
}
/** The other way up he goes on with whatever he was doing. */
function onHisHead(o: Pose, way: number, p: number, calm: boolean): void {
  const a = calm ? 0.2 : p * 5;
  if (way === 0) put(o, { footL: [-2 + 25 * wave(a, 1), -4 + 13 * Math.max(0, wave(a + 0.25, 1)), 0.3], footR: [2 - 25 * wave(a, 1), -4 + 13 * Math.max(0, -wave(a + 0.25, 1)), 0.3], mouth: 'smile' });
  if (way === 1) put(o, { cover: 1, cheekL: 10, cheekR: 10, footL: [-6, -8, 0.9], footR: [7, -8, 0.9] }); // he has seen how one dives
  if (way === 2) put(o, { rot: o.rot + (calm ? 0 : 0.22 * wave(a, 0.7)), legs: 24, footL: [-40, 4, -0.5], footR: [40, 6, -0.9] });
  if (way === 3) put(o, { eyes: 'shut', mouth: 'sleep', footL: [6, -6, 0.6], footR: [-5, -9, 0.6] });
}
/** His hat goes first, stands where he will come up, and he comes up under it. In metres from his feet; nothing while it is on his head. */
export function hatAhead(v: HikView): { x: number; y: number; turn: number } | undefined {
  const n = v.nearly; if (n?.id !== 'belly' || n.p < HAT_OFF || n.p >= 1) return undefined;
  const k = seg(n.p, 0.52, 0.76), to = n.x + n.w + 0.85, from = n.x + n.w + 0.35, y = lerp(n.top + 0.1, 0, k * k), up = seg(n.p, 0.88, 1);
  return { x: lerp(lerp(from, to, k), n.x + n.w + 0.62, up) - v.x, y: y + Math.sin(up * 2) * 1.05 - v.y, turn: (1 - k) * 2.6 };
}

// ---------- after it ----------
function after(o: Pose, n: NearlyView, v: HikView): void {
  const t = n.after!, k = smooth(t / 0.08) * (1 - smooth((t - 0.95) / 0.3)); if (k <= 0) return;
  if (n.id === 'look') { if (v.mode === 'air') overIt(o, n.way, smooth(seg(t, 0, 0.14)) * (v.vy > 0 ? 1 : seg(v.y, 0.1, 0.45))); return; }
  if (v.mode !== 'walk') return;
  if (n.id === 'belly') { put(o, { eyes: 'proud', mouth: 'smug', lean: o.lean * 0.3 - 0.07, bend: 0 }); o.handL = t < 0.62 ? [-1 + 5 * Math.sin(t * 34), 2 - 10 * Math.abs(Math.sin(t * 17))] : [-1, -20]; o.elbowL = -19; } // dusts off his front
  if (n.id === 'waltz') { const b = bump(t, 0.05, 0.8); put(o, { lookX: -1, lookY: 0, eyes: 'droop', mouth: 'smile', handL: [-27, 24 + 8 * Math.sin(t * 16)], elbowL: 8 }); if (n.way % 2) { o.noHat = b > 0.2; o.hatHand = b > 0.2; o.handR = [24, 34 * b]; } o.red = 0.35 * k; } // he waves after her
  if (n.id === 'duckling') { const b = bump(t, 0, 0.75); o.lean = -0.2 * b; put(o, { eyes: 'droop', lookX: -1, lookY: 0.7, mouth: 'wavy' }); if (n.way) { o.noHat = b > 0.15; o.hatHand = b > 0.15; } else o.handL = [-27, 14]; } // she is right, of course
}

/** What one does with a hole that is none of one's business. */
function overIt(o: Pose, way: number, k: number): void {
  put(o, { legs: 28, body: 71, wide: 1, bend: 0, lean: 0, roar: 0, cheekL: 0, cheekR: 0, hat: [0, 0, 0.1] });
  if (way === 0) put(o, { hat: [0, -25 * k, 0.04], eyes: 'shut', mouth: 'wavy', handL: [lerp(-19, -4, k), lerp(24, 8, k)], elbowL: -15, legs: lerp(28, 18, k), footL: [-13, 8 * k, 0.5 * k], footR: [13, 10 * k, 0.3 * k] }); // as long as he does not look
  if (way === 1) put(o, { rot: -1.15 * k, pivot: 48, eyes: 'proud', mouth: 'smug', handL: [lerp(-19, -8, k), lerp(24, 27, k)], elbowL: -14, footL: [lerp(-12, 15, k), 5 * k, 0.9 * k], footR: [lerp(12, -4, k), -5 * k, 0.6 * k] }); // much more comfortable than a pavement
  if (way === 2) put(o, { eyes: 'wide', mouth: 'flat', lookX: 0, lookY: 0, noHat: k > 0.3, hatHand: k > 0.3, noMug: k > 0.3, mugL: k > 0.3, handR: [lerp(20, -21, k), lerp(14, -31, k)], elbowR: 13, handL: [-22, 14] }); // that was somebody's hole
}

// ---------- nothing under his feet ----------
function strolls(o: Pose, p: number): void { put(o, { eyes: 'proud', mouth: 'smile', lookY: -0.6 }); o.dy += 2 * Math.sin(p * 9); }
export const LOOKS = 0.8; // seconds before he goes
/** Down. Then at us. Then he goes, and his hat takes a moment longer to understand. */
export function looksDown(o: Pose, t: number, way: number, calm: boolean): void {
  plain(o);
  put(o, { footL: [-13, 3, 0.35], footR: [12, 1, 0.35], handL: [-22, 8], handR: [20, 12], hat: [0, 0, 0.1] });
  if (t < 0.1) { put(o, { eyes: 'proud', mouth: 'smile' }); return; }
  if (t < 0.4) { const tap = calm ? 0 : Math.max(0, wave(t, 6)); put(o, { eyes: 'pop', lookX: -0.1, lookY: 1.3, mouth: 'dots', lean: 0.12, bend: 0.35 }); o.footR = [16, 1 - 8 * tap, 0.3 + 0.3 * tap]; return; } // he feels for it with one foot
  put(o, { eyes: 'wide', mouth: 'flat', lean: 0, bend: 0 });
  if (way === 0) o.handL = [-20, 32 + (calm ? 0 : 7 * wave(t, 5))]; // goodbye
  if (way === 1) { o.noHat = true; o.hatHand = true; o.handR = [23, 40]; }
  if (way === 2) { o.eyes = 'droop'; o.lookX = o.lookY = 0; o.handL = [-31, 14]; o.handR = [31, 15]; o.mouth = 'wavy'; } // well
  if (t > LOOKS - 0.06) { const k = seg(t, LOOKS - 0.06, LOOKS + 0.16); put(o, { eyes: 'pop', mouth: 'hic', handL: [-13, 44], handR: [13, 44], noHat: false, hatHand: false, legs: 28 + 26 * k, footL: [-7, -26 * k, 0.6], footR: [7, -26 * k, 0.6], hat: [0, 10 + 34 * k, 0.1] }); } // his feet go first
}

// ---------- the last duckling ducks ----------
/** Whatever he does with his feet, they must not come down yet. 0: the splits. 1: he pulls them up with both hands. 2: he runs, on the spot. */
function overDucks(o: Pose, n: NearlyView): void {
  const p = n.p, a = p * 4, k = smooth(seg(p, 0.02, 0.16)) * (1 - smooth(seg(p, 0.72, 0.95)));
  put(o, { eyes: 'pop', mouth: 'hic', lookX: -0.7, lookY: 1, bend: 0 });
  if (n.way === 0) put(o, { legs: lerp(28, 20, k), footL: [lerp(-12, -58, k), lerp(0, 17, k), 0.5 * k], footR: [lerp(12, 56, k), lerp(0, 19, k), -0.5 * k], handL: [-30, 22 + 5 * wave(a, 1)], handR: [32, 24 - 5 * wave(a, 1)], elbowL: 6, elbowR: -6, mouth: 'wavy' });
  if (n.way === 1) put(o, { legs: lerp(28, 9, k), body: lerp(71, 58, k), wide: 1 + 0.16 * k, footL: [-15, lerp(0, 12, k), 0.7 * k], footR: [15, lerp(0, 14, k), 0.4 * k], handL: [lerp(-20, 4, k), lerp(20, -34, k)], elbowL: -16, handR: [22, 26], mouth: k > 0.5 ? 'puff' : 'hic', cheekL: 8 * k, cheekR: 8 * k });
  if (n.way === 2) put(o, { legs: 33, body: 74, wide: 0.94, dy: o.dy + 4 * Math.abs(wave(a, 1)), footL: [-6 + 24 * wave(a, 1), 4 + 16 * Math.max(0, wave(a + 0.25, 1)), 0.7], footR: [6 - 24 * wave(a, 1), 4 + 16 * Math.max(0, -wave(a + 0.25, 1)), 0.7], handL: [-26 + 8 * wave(a, 1), 24], handR: [27 + 7 * wave(a, 1), 26], lean: -0.12 });
}
/** The children who have learnt it. 0: flat, wings over their heads. 1: under the hat. 2: heads down, tails up, as on the lake. */
export function duckling(p: Pen, x: number, i: number, last: boolean, down: number, way: number, w: number, look: number, calm: boolean, usual: () => void): void {
  if (down < 0.05) { usual(); return; }
  const c = p.ctx, yellow = '#ffd400', k = smooth(down), shiver = calm ? 0 : Math.sin(look * 40 + i) * 0.7 * k; c.save(); c.translate(x + shiver, 0); c.scale(1.2, 1.2); w /= 1.2;
  if (way === 2) { // up, and nothing else to be seen
    const up = k; for (const s of [-1, 1]) p.line(spline([[5 + s * 4, -17 * up - 3], [8 + s * 6, -24 * up - 3 + (calm ? 0 : 2 * Math.sin(look * 22 + s))], [13 + s * 6, -25 * up - 2]], false), w * 1.1, '#ff7a00');
    p.shape(spline([[-9, 0, 1], [-10, -10 * up], [-1, -19 * up], [6, -24 * up], [13, -28 * up, 1], [11, -14 * up], [10, 0, 1]], true), yellow, w); p.line(spline([[-3, -4], [1, -11 * up], [7, -13 * up]], false), w * 0.8);
  } else {
    p.shape(spline([[-17, 0, 1], [-16, -8], [-4, -11], [9, -11], [18, -15, 1], [17, -3], [13, 0, 1]], true), yellow, w);
    p.shape(circle(-12, -8, 7, 6.4), yellow, w); p.shape(S('-17,-7 -26,-5 -25,-2 -16,-3 z'), '#ff9a00', w * 0.8);
    if (way === 0) { p.shape(spline([[4, -8, 1], [-3, -17], [-15, -16], [-19, -9, 1], [-12, -11], [-5, -6]], true), '#ffe14d', w * 0.9); p.line(S('-16,-6 -13,-4.6 -10,-6'), w * 0.8); } // a wing over his head
    else if (last) { drawHat(p, -9, -4, -0.05, w * 0.8); for (const s of [-13, -4]) { p.shape(circle(s, -10, 3.4), '#fff', w * 0.5, p.ink, 0, 0); p.fill(circle(s + 0.6, -10.6, 1.4), p.ink); } } // his hat is big enough for this
    else p.line(S('-16,-9 -13,-7.4 -10,-9'), w * 0.8);
  }
  c.restore();
}
/** Their mother has turned round. */
export function motherDuck(p: Pen, x: number, w: number, says: number): void {
  const c = p.ctx, up = 9 * says; c.save(); c.translate(x, 0); c.scale(1.3, 1.3); w /= 1.3; // she makes herself large
  p.line(S('-3,-4 -5,0 -9,0'), w * 0.9, '#ff7a00'); p.line(S('6,-4 5,0 1,0'), w * 0.9, '#ff7a00');
  p.shape(S('-14,-14 -5,-20! 2,-14 16,-17 26,-22! 24,-9 12,-3 -6,-4 z'), '#fff', w); p.shape(spline([[2, -11, 1], [8, -22 - up], [20, -30 - up], [22, -18], [12, -8]], true), '#fff', w * 0.9); // a wing on her hip
  p.shape(spline([[-15, -16, 1], [-13, -30 - up], [-6, -30 - up], [-2, -15, 1]], true), '#fff', w); p.shape(circle(-7, -36 - up, 9.4, 8.6), '#0b7a4b', w);
  const open = 5 * says; p.shape(poly([0, -39 - up, 15, -42 - up - open, 14, -37 - up - open * 0.6, 1, -34 - up]), '#ff9a00', w * 0.85); p.shape(poly([1, -34 - up, 13, -34 - up + open * 0.7, 11, -30 - up + open * 0.6, 0, -31 - up]), '#ff9a00', w * 0.85);
  p.shape(circle(-4.5, -39 - up, 3.6), '#fff', w * 0.5, p.ink, 0, 0); p.fill(circle(-3.2, -38.6 - up, 1.7), p.ink); p.line({ closed: false, p: [-9, -45 - up, -4, -43 - up, 0, -41.5 - up] }, w * 1.3); c.restore(); // and that eyebrow
}

// ---------- the waltz ----------
interface Dance { hx: number; hy: number; turn: number; near: boolean; jx: number; jy: number; jTurn: number; flip: number; k: number }
/** Both of them, seen from the front, in cm from the middle between them. She leads. */
function steps(p: number, way: number, calm: boolean): Dance {
  const a = Math.PI + smooth(seg(p, 0.06, 0.94)) * Math.PI * 3, r = 37, c = Math.cos(a), s = Math.sin(a), beat = calm ? 0 : Math.abs(Math.sin(p * Math.PI * 6)) * 5, d: Dance = { hx: c * r, hy: beat, turn: c * 0.1, near: s > -0.2, jx: -c * r * 0.62, jy: calm ? 0 : Math.abs(Math.cos(p * Math.PI * 6)) * 4, jTurn: -c * 0.08, flip: c < 0 ? 1 : -1, k: 0 }; // k: how far they have got with whatever this is instead of a waltz
  if (way === 1) { const k = d.k = bump(p, 0.3, 0.82) ** 0.6; d.hx = lerp(d.hx, 44, k); d.jx = lerp(d.jx, -26, k); d.hy = lerp(d.hy, 16, k); d.turn = lerp(d.turn, 1.12, k); d.jTurn = lerp(d.jTurn, 0.3, k); if (k > 0.3) { d.flip = -1; d.near = true; } } // and down
  if (way === 2) { const k = d.k = bump(p, 0.12, 0.92) ** 0.5; d.hx = lerp(d.hx, 0, k); d.jx = lerp(d.jx, 0, k); d.hy = lerp(d.hy, 122, k); d.turn = lerp(d.turn, 1.5 * d.flip, k); d.near = true; } // overhead. She does this with weights
  if (way === 3) { const k = d.k = bump(p, 0.08, 0.92) ** 0.5; d.hx = lerp(d.hx, c * 62 + 14, k); d.jx += 14 * k; d.hy = lerp(d.hy, 42, k); d.turn = lerp(d.turn, c * 1.25, k); d.jx *= 0.4; } // his feet are no longer part of it
  return d;
}
/** x of the middle, in cm, is where she was. `hats`: what flew off lands again in another order. */
export function waltz(p: Pen, n: NearlyView, o: Pose, w: number, calm: boolean, jogger: (turned: boolean, arms: boolean) => void, inHerPen = (f: () => void): void => f()): void {
  const d = steps(n.p, n.way, calm), c = p.ctx, hers = n.p > 0.24 && n.p < 0.76 && n.way !== 2;
  const his = (): void => {
    const dance = Math.PI * 6 * n.p, q: Pose = { ...stand(), sandwich: false, carry: o.carry, shoes: o.shoes, specs: o.specs, hatLook: o.hatLook, face: o.face };
    put(q, { eyes: n.p < 0.14 ? 'pop' : n.way === 3 ? 'squeeze' : n.p < 0.42 ? 'wide' : 'proud', mouth: n.p < 0.3 ? 'hic' : n.way === 3 ? 'wavy' : 'smug', red: 0.25, footL: [-12 - 6 * Math.sin(dance), 6 * Math.max(0, Math.cos(dance)), 0.3], footR: [11 + 6 * Math.sin(dance), 6 * Math.max(0, -Math.cos(dance)), 0.1], noHat: true, mug: 0 });
    q.handL = d.hx > d.jx ? [-12, 34] : [-20, 26]; q.handR = d.hx > d.jx ? [22, 26] : [6, 36];
    if (n.way === 1) { const k = bump(n.p, 0.3, 0.82); q.footR = [lerp(q.footR[0], 34, k), lerp(q.footR[1], 40, k), -0.4 * k]; q.handL = [-8, 34 * k + 8]; q.legs = 30; q.bend = 0.25 * k; }
    if (n.way === 2) { put(q, { handL: [-26, 26], handR: [27, 28], footL: [-14, -6 * d.k, 0.4 * d.k], footR: [12, 8 * d.k, 0.2 * d.k] }); }
    if (n.way === 3) { put(q, { footL: [-13, -10 * d.k, 0.4 * d.k], footR: [13, -14 * d.k, 0.4 * d.k], handL: [-3, 40], handR: [12, 38], legs: 28 + 4 * d.k, body: 71 + 5 * d.k, wide: 1 - 0.08 * d.k }); }
    c.save(); c.translate(d.hx, -d.hy); if (n.way === 1) { c.translate(-10, -52); c.rotate(d.turn); c.translate(10, 52); } else { c.translate(0, -50); c.rotate(d.turn); c.translate(0, 50); }
    drawHik(p, q, w); if (!hers && hatBack(n) > 0.99) wornHats(p, o, w, 0, -99, 0, false); c.restore();
  };
  const her = (): void => {
    c.save(); c.translate(d.jx, -d.jy); c.rotate(d.jTurn); jogger(d.flip < 0, true); if (hers && hatBack(n) > 0.99) wornHats(p, o, w, -d.flip, -122, 0, true); c.restore();
  };
  const arms = (): void => { // hands that hold hands: up and out on one side, round his back on the other
    const sx = d.jx, sy = -78 - d.jy, over = n.way === 2, hx = d.hx, hy = -d.hy - 58;
    if (over) { for (const s of [-1, 1]) p.tube(noodle(sx + s * 9, sy, hx + s * 17, -d.hy - 34, s * 6), 5.4, '#8a5a3a', w * 0.85); return; }
    if (d.near && !d.k && Math.abs(hx - sx) < 32) return; // behind his back, for a moment
    const side = hx > sx ? 1 : -1; p.tube(noodle(sx + side * 6, sy + 2, hx - side * 14, hy + 14, side * 7), 5.4, '#8a5a3a', w * 0.85);
    if (n.way === 3) { p.tube(noodle(sx + side * 6, sy - 6, hx - side * 24, hy + 4, -side * 5), 5.4, '#8a5a3a', w * 0.85); return; }
    const dip = n.way === 1 ? d.k : 0; p.tube(noodle(sx - side * 4, sy - 4, lerp(hx - side * 31, (sx + hx) / 2 + side * 30, dip), lerp(-d.hy - 100, Math.min(sy, hy) - 6, dip), -side * 12), 5.4, '#8a5a3a', w * 0.85); // held up between them, with whatever he has in it
  };
  if (d.near) { her(); his(); } else { his(); her(); }
  inHerPen(arms);
  const f = hatBack(n); // in between they are in the air, and take their time
  if (f <= 0.99) { const from: [number, number] = n.p < 0.5 ? [d.hx, -d.hy - 99] : [d.jx, -124], to: [number, number] = n.way === 2 || n.p >= 0.5 ? [d.hx, -d.hy - 99] : [d.jx, -124]; c.save(); c.translate(lerp(from[0], to[0], f), lerp(from[1], to[1], f) - Math.sin(f * Math.PI) * 46); c.rotate(calm ? 0 : f * Math.PI * 2); wornHats(p, o, w, 0, 0, Math.sin(f * Math.PI), n.p < 0.5); c.restore(); }
}
/** 0..1 through a flight of his hats: to her at the beginning, back to him towards the end. 1: they sit on somebody. */
const hatBack = (n: NearlyView): number => (n.p < 0.24 ? seg(n.p, 0.04, 0.24) || 0.001 : n.p > 0.76 && n.way !== 2 ? seg(n.p, 0.76, 0.96) : 1);
/** His own, and those that came along on top, `apart` when they fly. The other way up in the pile on her head. */
function wornHats(p: Pen, o: Pose, w: number, x: number, y: number, apart: number, turned: boolean): void {
  const c = p.ctx, all = [{ s: 1, own: true }, ...o.hats.map((_, i) => ({ s: HAT_SIZE[i]!, own: false }))], list = turned ? [...all].reverse() : all; let up = 0;
  list.forEach(({ s, own }, i) => { c.save(); c.translate(x + apart * 16 * Math.sin(i * 2.1), y - up - apart * i * 12); c.rotate(apart * 0.5 * (i % 2 ? 1 : -1) + 0.06); c.scale(s, s); drawHat(p, 0, 0, 0, w / s, own ? o.hatLook : 0); if (!own) hatFace(p, 'o', w / s); c.restore(); up += 17.5 * s; });
}

// ---------- in its ear ----------
/** 0: it leaves the pavement, foot and all. 1: its neck is a spring. 2: its shade goes up without it. */
export const earOf = (o: ObstacleView): number => (o.nearly?.id === 'ear' ? o.nearly.way : 0);
/** Straight up, down again, and a very small one after that. */
export const leap = (z: number): number => (z < 0.5 ? Math.sin(z / 0.5 * Math.PI) : 0.22 * bump(z, 0.5, 0.75));
/** How far its neck is out, 0..1..0, for the first second. */
export const shock = (z: number): number => (z < 0.05 ? z / 0.05 : Math.exp(-(z - 0.05) * 3.2) * Math.abs(Math.cos((z - 0.05) * 11)));
