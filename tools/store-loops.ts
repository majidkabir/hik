// The two loops of the App Store page (docs/STOREFRONT.md, 2 and 3): 15 seconds each, silent, and the end is the beginning.
//   search  the search result has the hiccups: H, I, K, and he stands in front of the I
//   header  the street that never ends: first he goes over the house, then the house goes over him
// Everything is drawn by the game (src/art) for one moment `t` and nothing else. Made into films by store-loops.py.
import { drawHat, type Pose } from '../src/art/hik';
import type { HousePose } from '../src/art/house';
import { canvas, type Ctx, Pen } from '../src/art/pen';
import { type Look, PAL } from '../src/art/places';
import { drawGiant, giantAt, type Giant, type GiantOptions } from './store-letters';
import { arc, clamp, curve, dash, drawHer, drawHim, him, her, hopping, type Hop, houses, type Keys, lerp, pavement, put, ring, shade, sky, smooth, STEP, wave } from './store-clock';

export const LONG = 15;
const still = (w: number, h: number, q: number, f: (c: Ctx) => void): HTMLCanvasElement => { const c = canvas(w * q, h * q), x = c.getContext('2d')!; x.scale(q, q); f(x); return c; };

// ---------- 1. the search result. One at a time: him, the hat, the house, him again, and then the letters ----------
const BOARD = { face: '#fffdf4', mark: '#f1e3c4' };
const SEARCH = (() => {
  const W = 2880, H = 1920, G = 1650, S = 8.3, HS = 2.75, L = 1320, FAT = 0.82, LOW = 0.095, look: Look = 1, IX = 1428, X0: Record<Giant, number> = { H: 682, I: IX, K: 2166 }, WIDE: Record<Giant, number> = { H: 920, I: 290, K: 920 };
  const HIC = 2.0, OUT = 3.1, HAT = 4.0, BACK = 10.05, HOME = 10.95, FALL = 5600;            // it gets out; he is gone; his hat comes down on the I; he comes down on the H; his hat comes back
  const TURNS: [Giant, number][] = [['I', 11.85], ['K', 12.75], ['H', 13.65]];                // and then it is catching
  const hops: Hop[] = [{ at: 4.55, x: -620 }, { at: 5.1, x: 60 }, { at: 5.65, x: 760 }, { at: 6.2, x: IX }, { at: 8.3, x: 2160 }, { at: 8.72, x: 2820, air: 0.32 }, { at: 9.1, x: 3560, air: 0.32 }];
  const SIT: Partial<Pose> = { eyes: 'pop', mouth: 'smile', lookX: 0.05, lookY: 0.1, legs: 5, footL: [-17, -17, 0.25], footR: [15, -17, 0.1], handL: [-26, 10], handR: [25, 10], hat: [0, 0, 0.12] };
  const FULL: Partial<Pose> = { held: 1, mouth: 'puff', eyes: 'squeeze', body: 47, legs: 14, wide: 1.32, cheekL: 15, cheekR: 14, red: 0.75, hat: [1, 9, 0.12], handL: [-16, 8], handR: [18, 8], footL: [-13, 2, 0.4], footR: [13, 2, 0.4] };
  const LOOKS = (x: number, m: Pose['mouth'] = 'dots', y = -0.2): Partial<Pose> => ({ ...SIT, mouth: m, lookX: x, lookY: y, lean: x * 0.06 });
  const LOUD: Partial<Pose> = { mouth: 'roar', roar: 1.5, eyes: 'pop', red: 0.4, body: 118, legs: 30, wide: 1.25, hat: [4, 5, 0.16], noArms: true };          // as in the second screenshot
  const keys: Keys<Pose> = [
    [0, 0, SIT], [0.42, 0.1, { ...SIT, eyes: 'oneShut', mouth: 'hic', body: 79, hat: [0, 5, 0.1], handL: [-29, 24], handR: [28, 24] }],                       // here it comes
    [0.6, 0.1, { ...FULL, body: 39, legs: 9, wide: 1.2, cheekL: 6, cheekR: 6, red: 0.15, eyes: 'oneShut', hat: [0, 3, 0.1] }], [1.4, 0.8, FULL],
    [1.55, 0.1, { ...FULL, eyes: 'wide', body: 48.5, legs: 15, wide: 1.36, cheekL: 17.5, cheekR: 17, red: 1, hat: [0, 14, 0.04], handL: [-20, 22], handR: [22, 24] }],      // and everything stops
    [HIC, 0.05, { ...FULL, body: 40, legs: 9, wide: 1.5, cheekL: 19, cheekR: 19, red: 1, hat: [0, 5, 0] }], [HIC + 0.14, 0.12, LOUD], [OUT - 0.1, 0.4, { ...LOUD, lookY: -0.4 }], [OUT + 0.05, 0.1, { ...LOUD, body: 150, wide: 0.9 }],
    [8.8, 0, { eyes: 'pop', mouth: 'roar', roar: 0.6, noHat: true, body: 80, legs: 30, handL: [-35, 38], handR: [35, 40], footL: [-24, 10, 0.8], footR: [22, 6, -0.6], lookY: -0.4 }], [BACK - 0.2, 0.25, { eyes: 'pop', mouth: 'hic', noHat: true, legs: 28, handL: [-36, 28], handR: [35, 32], footL: [-20, 6, 0.6], footR: [20, 8, -0.5], lookY: 1 }],
    [BACK + 0.06, 0.06, { noHat: true, body: 38, legs: 6, wide: 1.5, eyes: 'squeeze', mouth: 'wavy', handL: [-27, -5], handR: [27, -5], footL: [-22, -8, 0.3], footR: [22, -8, 0] }], [BACK + 0.34, 0.2, { ...SIT, noHat: true, eyes: 'cross', mouth: 'wavy' }], [HOME - 0.34, 0.1, { ...SIT, noHat: true, mouth: 'dots', lookX: 1, lookY: -0.6 }],
    [HOME, 0, { ...SIT, body: 63, wide: 1.08, eyes: 'squeeze', mouth: 'wavy' }], [HOME + 0.26, 0.16, { ...SIT, eyes: 'proud', mouth: 'smug' }],               // nothing has happened
    [12.05, 0.12, LOOKS(0.8)], [12.95, 0.14, LOOKS(1)], [13.5, 0.14, { ...LOOKS(0, 'flat', 1) }], [13.86, 0.06, { ...LOOKS(0, 'hic', -0.6), body: 80, handL: [-32, 32], handR: [31, 32], hat: [0, 14, 0.1] }], [14.12, 0.12, { ...LOOKS(0, 'dots', 0.3), body: 65 }], [14.6, 0.3, SIT],
  ];
  const herKeys: Keys<HousePose> = [
    [0, 0, { lookX: 1, lookY: 0.4, lid: 0.1 }], [6.55, 0.12, { lookX: -1, lookY: 0.3, lid: 0.1, bend: -0.05 }], [7.05, 0.16, { lookX: 1, lookY: 0.3, lid: 0.1, bend: 0.05 }], [7.5, 0.16, { lookX: 0, lookY: -1, lid: 0, squash: -0.03 }], [7.95, 0.12, { lookX: 1, lookY: 0, lid: 0.3 }],
  ];
  let q = 1, bg: HTMLCanvasElement, way: HTMLCanvasElement;
  const loud = (t: number): number => smooth((t - HIC - 0.02) / 0.15) * (1 - smooth((t - OUT) / 0.14)); // 0..1: how much of the picture is mouth
  const pose = (t: number): Record<Giant, GiantOptions> => {
    const hold = smooth((t - 0.6) / 0.85) * (1 - smooth((t - HIC) / 0.06)), stop = t > 1.5 && t < HIC, seed = stop ? 1 : Math.floor(t * 3) % 3, breath = hold > 0.4 && !stop ? Math.sin(t * 25) * 0.05 * hold : 0, wide = loud(t), o = {} as Record<Giant, GiantOptions>;
    const after = (at: number, fast = 17, dies = 5.5): number => ring(t, at, fast, dies), sag = t > BACK ? Math.exp(-(t - BACK) * 8) * Math.cos((t - BACK) * 24) * 0.05 : 0;
    for (const [ch, side] of [['H', -1], ['I', 0], ['K', 1]] as const) {
      const own = TURNS.find(([c]) => c === ch)![1], up = arc(t, own + 0.12, own + 0.46) * 170 + arc(t, own + 0.47, own + 0.62) * 24, full = smooth((t - own + 0.26) / 0.2) * (1 - smooth((t - own - 0.1) / 0.05)) * 0.55;       // its own hiccup: it holds its breath first
      const land = t > own + 0.46 ? Math.exp(-(t - own - 0.46) * 11) * Math.cos((t - own - 0.46) * 24) * 0.09 : 0, pull = -arc(t, own + 0.1, own + 0.32) * 0.12 + arc(t, own - 0.02, own + 0.14) * 0.08, mine = ch === 'H' ? hold : 0;
      o[ch] = { x: X0[ch] + (ch === 'H' ? -14 : ch === 'I' ? 46 : 34) * hold + side * wide * 158, y: G - up, h: L, w: WIDE[ch], bulge: full + mine * 0.6 + breath * (ch === 'H' ? 1 : 0), at: ch === 'H' ? 0.72 : 0.6, lean: side * wide * 0.07 + (ch === 'H' ? 0 : hold * 0.02) + side * after(OUT + 0.12) * 0.09, sway: side * wide * 0.12 + side * after(OUT + 0.1, 15, 4) * -0.1, squash: land + pull, seed, lw: 21, deep: 0.036, fat: FAT, ...BOARD };
    }
    const duck = smooth((t - HIC - 0.02) / 0.1) * (1 - smooth((t - OUT - 0.02) / 0.16)); o.I.h! *= 1 - 0.52 * duck; o.I.squash! += after(OUT + 0.18, 20, 6) * -0.12 + (t > HAT ? Math.exp(-(t - HAT) * 9) * Math.cos((t - HAT) * 24) * 0.05 : 0); if (duck > 0) o.I.y = G + 24 * duck;
    o.H.drop = LOW + sag; o.H.squash! += sag * 0.5; if (t > HOME - 0.55 && t < HOME + 0.6) o.I.sway = 0.42 * smooth((t - HOME + 0.55) / 0.16) * (1 - smooth((t - HOME + 0.33) / 0.05)) + ring(t, HOME - 0.3, 22, 8) * -0.25; // it throws him his hat
    return o;
  };
  const seat = (o: GiantOptions): [number, number] => giantAt('H', o, 0.5, 0.5 - LOW + 0.098 * FAT);
  const hatAt = (t: number, o: Record<Giant, GiantOptions>): [number, number, number] | undefined => {
    if (t < OUT + 0.3 || t > HOME) return undefined; const [x, y] = giantAt('I', o.I, 0.5, 1), tilt = 0.06 + (o.I.sway ?? 0) * 0.6;
    if (t < HAT) { const k = (t - OUT - 0.4) / (HAT - OUT - 0.4); return k <= 0 ? undefined : [lerp(1270, x, k), lerp(-330, y - 14, k * k), lerp(-6.4, tilt, k)]; }
    if (t < HOME - 0.3) return [x, y - 14 - arc(t, HAT + 0.01, HAT + 0.24) * 60 - arc(t, 6.2, 6.4) * 26, tilt + ring(t, HAT + 0.02, 17, 5) * 0.25];
    const k = (t - HOME + 0.3) / 0.3, [hx, hy] = seat(o.H); return [lerp(x, hx + 7, k), lerp(y - 14, hy - 71 * S, k) - 4 * k * (1 - k) * 150, lerp(tilt, 0.12 - Math.PI * 2, k)];
  };
  return {
    W, H, prepare(scale: number): void { q = scale; bg = still(W, H, q, (c) => { c.drawImage(sky(look, W, G, q), 0, 0, W, G + 8 * (W / 900)); houses(look, [1, 3, 0], 2.7, q)(c, 130, G - 8, W); c.globalAlpha = 0.5; c.fillStyle = PAL[look].sky; c.fillRect(0, 0, W, G); }); way = pavement(look, W, H - G, 2.6, q); },
    draw(c: Ctx, t: number): void {
      const p = new Pen(c), step = t > 1.5 && t < HIC ? 13 : Math.floor(t / STEP), o = him(keys, t), l = pose(t), big = loud(t), [sx, sy] = seat(l.H), kick = ring(t, HIC + 0.12, 30, 6) * 24 + ring(t, BACK, 34, 10) * 14;
      const swell = 1 + 0.04 * smooth((t - 0.7) / 0.8), huge = 13.6, pave = (): void => { c.drawImage(way, 0, G - 30, W, H - G + 30); };
      c.save(); c.drawImage(bg, 0, 0, W, H); c.translate(0, kick);
      const front = t < HIC + 0.03 || t > 9; // giant, he is behind the letters, and the I stands in his mouth
      if (!front && t < OUT + 0.4) { const g = smooth((t - HIC - 0.02) / 0.15), out = clamp((t - OUT) / 0.3); drawHim(p, lerp(sx, IX, g), lerp(sy, 2150, g) - out * out * 3600, lerp(S * swell, huge * (1 + 0.012 * Math.sin((t - HIC) * 40) * Math.exp(-(t - HIC) * 3)), g), o, step, 0, 2, 3.4); }
      pave(); for (const ch of ['H', 'I', 'K'] as const) shade(c, look, l[ch].x + 40, G + 4, WIDE[ch] * 1.02, 1 - clamp((G - l[ch].y) / 260) * 0.35, 2.6);
      for (const ch of ['H', 'I', 'K'] as const) drawGiant(p, ch, l[ch]);
      if (t > 4.6 && t < 9.12) { const h = hopping(hops, t), k = her(herKeys, t); shade(c, look, h.x, G + 40, 900, 1 - h.y * 0.5, 2.6); drawHer(p, h.x, G + 48, HS, { ...k, hop: h.y, squash: k.squash + h.flat, tilt: h.y * 0.09 }, t, step, look); }
      if (front) {
        const top = 100, y = t > 9 && t < BACK ? top - (FALL / 2) * (BACK - Math.sqrt((2 * top) / FALL) - t) ** 2 : 0, jolt = arc(t, 13.78, 14.12) * 190, shake = t > 0.7 && t < 1.5 ? Math.sin(t * 70) * 6 * smooth((t - 0.7) / 0.7) : 0;
        if (y > -2000) { if (t < 0.3 || t > 11.3) o.lean += wave(t, 3.75) * 0.012; drawHim(p, sx + shake, sy + 8 - y - jolt, S * swell ** (t < 3 ? 1 : 0), o, step, t > 9 && t < BACK ? curve([[9.2, -0.4], [BACK - 0.25, 0.16], [BACK, 0]], t) : 0, 2.6, 3.6); }
      }
      const hat = hatAt(t, l); if (hat) put(p, hat[0], hat[1], S, step, 2.6, () => drawHat(p, 0, 0, 0, 3.6), hat[2]);
      const tight = t > 0.95 && t < HIC ? 0.5 + 0.25 * Math.sin(Math.floor(t * 9) * 2) : 0; if (tight) for (const d of [-1, 1]) dash(p, sx, 720, 560, 0.34 + tight * 0.1, d < 0 ? Math.PI * 0.94 : -Math.PI * 0.06, d < 0 ? Math.PI * 1.1 : Math.PI * 0.1 - 0.05, d < 0 ? 3 : 0, 20);
      for (const [ch, at] of TURNS) dash(p, l[ch].x, G + 6, 420, (t - at - 0.12) / 0.34, Math.PI * 1.04, Math.PI * 1.96, 7, 24); dash(p, sx, sy, 430, (t - BACK) / 0.34, Math.PI * 1.05, Math.PI * 1.95, 8, 24);
      c.restore();
    },
  };
})();

// ---------- 2. the header of the page: no letters, so that one serves everybody ----------
const HEADER = (() => {
  const W = 3840, H = 1646, G = 1106, S = 3.05, HS = 1.68, look: Look = 2, NEAR = 1.75, SETS = [1, 2, 0], ROUND = 2700 * NEAR, STREET = Math.round((ROUND * 1.34) / 100) * 100, V = STREET / LONG; // the houses go round once in the film, and so does the pavement
  const HIC = 3.15, DOWN = 4.35, HERS = 10.6, LANDS = 11.75, SIDE = 170;
  // where she comes down: seconds, and how far from the left edge at that moment. She stands on the street, so between two jumps she goes with it
  const screen = (q: [number, number, number?, number?][]): Hop[] => q.map(([at, x, up, air]) => ({ at, x: x + V * at, up: up ?? 0.3, air: air ?? 0.34 }));
  const first = screen([[-1.2, -900], [-0.75, -420], [-0.3, 60], [0.15, 470], [0.6, 800], [1.05, 1030], [1.5, 1180, 0.22], [1.95, 1290, 0.18], [2.4, 1370, 0.14], [2.85, 1420, 0.12], [3.86, 2480, 0.34, 0.46], [4.95, 2500, 0.3], [5.75, 2560], [6.15, 3000, 0.4], [6.5, 3560, 0.4], [6.85, 4250, 0.4]]);
  const second = screen([[7.2, -800], [7.65, -300, 0.4], [8.05, 230, 0.4], [8.45, 660, 0.4], [8.9, 960], [9.35, 1130, 0.2], [9.8, 1210, 0.14], [10.25, 1250, 0.1], [LANDS, 2690, 3.05, LANDS - HERS], [12.6, 2900, 0.35], [12.98, 3420, 0.4], [13.34, 4200, 0.4]]);
  const S0: Partial<HousePose> = { lookX: 1, lookY: 0.75, lid: 0.16 };
  const herKeys: Keys<HousePose> = [
    [-2, 0, S0], [2.2, 0.3, { ...S0, backDoor: 0.35, bend: 0.03, lid: 0 }], [2.75, 0.3, { ...S0, backDoor: 1, bend: 0.06, lid: 0 }], [3.4, 0.2, { lookX: 1, lookY: 0.4, backDoor: 1, bend: -0.05, lid: 0, squash: 0.16 }], [3.72, 0.2, { lookX: 1, lookY: 0.4, backDoor: 1, bend: 0.12, lid: 0, squash: 0.2 }],
    [3.98, 0.06, { lookX: 0, lookY: 0.2, lid: 0.72, squash: 0.05 }],                                     // shut. She has got him
    [4.72, 0.12, { lookX: 0, lookY: 1, lid: 0.1 }], [5.12, 0.14, { lookX: 0.9, lookY: 1, lid: 0, backDoor: 0.9 }], [5.55, 0.12, { lookX: 1, lookY: 0, lid: 0 }],  // has she
    [7, 0, { lookX: 1, lookY: 0.5, lid: 0 }], [8.8, 0.2, { ...S0 }], [9.35, 0.3, { ...S0, breath: 0.55, lookY: 0 }], [10.2, 0.7, { ...S0, breath: 1.25 }], [HERS, 0.16, { ...S0, breath: 1.5, squash: 0.2 }], [HERS + 0.1, 0.08, { breath: 0.2, squash: -0.2, lid: 0, lookY: -1 }],
    [HERS + 0.5, 0.2, { lookX: 0, lookY: 1, lid: 0, squash: -0.04 }], [LANDS + 0.08, 0.06, { lookX: 0, lookY: 0.6, lid: 0.3, squash: 0.16 }], [LANDS + 0.3, 0.16, { lookX: 0.2, lookY: 0.2, lid: 0 }], [LANDS + 0.55, 0.1, { lookX: 1, lookY: 0.1, lid: 0 }],  // she looks everywhere but behind her
  ];
  const WALK: Partial<Pose> = { eyes: 'pop', mouth: 'smile', lookX: 0.5, lookY: 0.05, handL: [-24, 10], handR: [22, 10] };
  const HELD: Partial<Pose> = { held: 1, cover: 1, mouth: 'puff', eyes: 'squeeze', body: 50, legs: 17, wide: 1.3, cheekL: 13.5, cheekR: 13, red: 0.6, hat: [0, 9, 0.1], handL: [-14, 6], handR: [20, 30], elbowR: 14 };
  const keys: Keys<Pose> = [
    [0, 0, WALK], [1.5, 0.1, { ...WALK, eyes: 'oneShut', mouth: 'hic', body: 79, legs: 31, hat: [0, 5, 0.1] }], [1.68, 0.1, { ...HELD, cheekL: 5, cheekR: 5, red: 0.15, eyes: 'oneShut', body: 42, legs: 13, wide: 1.15 }], [2.6, 0.9, HELD],
    [2.76, 0.1, { ...HELD, eyes: 'wide', cheekL: 16.5, cheekR: 16.5, red: 1, wide: 1.36, hat: [0, 16, 0.05] }], [HIC, 0.05, { ...HELD, body: 42, legs: 10, wide: 1.5, cheekL: 18, cheekR: 18, red: 1 }],
    [HIC + 0.07, 0.05, { eyes: 'pop', mouth: 'roar', roar: 1, body: 112, legs: 34, wide: 0.82, handL: [-34, 38], handR: [34, 42], hat: [0, 14, 0.1], lookY: -1, footL: [-12, 0, 0.5], footR: [12, 0, -0.3] }],
    [HIC + 0.4, 0.3, { eyes: 'pop', mouth: 'hic', body: 74, legs: 30, handL: [-36, 24], handR: [35, 30], hat: [2, 9, 0.3], lookX: 0.2, lookY: 1, footL: [-22, 9, 0.8], footR: [21, 5, -0.6] }], [DOWN - 0.05, 0.3, { eyes: 'pop', mouth: 'dots', body: 78, legs: 34, handL: [-32, 42], handR: [32, 42], hat: [0, 22, 0.1], lookY: 1 }],
    [DOWN + 0.05, 0.06, { eyes: 'squeeze', mouth: 'wavy', body: 40, legs: 10, wide: 1.45, handL: [-26, -4], handR: [26, -4], hat: [0, 14, 0] }], [DOWN + 0.35, 0.2, { ...WALK, eyes: 'pop', mouth: 'dots', lookX: 0.8, hat: [0, 0, 0.2] }], [5.6, 0.2, { ...WALK, lookX: 0.9 }],
    [7.0, 0.15, { ...WALK, eyes: 'proud', mouth: 'smug' }], [10.85, 0.12, { ...WALK, eyes: 'pop', mouth: 'dots', lookX: 0, lookY: -1 }], [11.2, 0.15, { ...WALK, eyes: 'pop', mouth: 'hic', lookX: 0.3, lookY: -1, lean: -0.12 }],
    [LANDS + 0.05, 0.08, { ...WALK, eyes: 'wide', mouth: 'hic', handL: [-32, 30], handR: [31, 32], hat: [0, 14, 0.1] }], [LANDS + 0.6, 0.15, { ...WALK, eyes: 'pop', mouth: 'dots', lookX: 1 }], [13.2, 0.15, { ...WALK, eyes: 'pop', mouth: 'dots', lookX: -1, lookY: -0.1, lean: -0.08 }], [14.1, 0.2, WALK],
  ];
  const where: [number, number][] = [[0, 2060], [1.4, 2100], [HIC, 2020], [DOWN, 1500], [6, 1540], [9.5, 1830], [12, 1800], [15, 2060]];
  const foot = (a: number, amp: number): [number, number, number] => { a -= Math.floor(a / (Math.PI * 2)) * Math.PI * 2; if (a < Math.PI) return [lerp(amp, -amp, a / Math.PI), 0, 0]; const k = (a - Math.PI) / Math.PI; return [lerp(-amp, amp, smooth(k)) + Math.sin(k * Math.PI) * 5, Math.sin(k * Math.PI) * 13, lerp(0.7, -0.45, k) * Math.sin(k * Math.PI)]; };
  const AMP = 24, turns = Math.round(((V * LONG) / S / (4 * AMP))); let q = 1, far: HTMLCanvasElement, row: ReturnType<typeof houses>, way: HTMLCanvasElement;
  return {
    W, H, prepare(scale: number): void { q = scale; far = sky(look, W, G, q); row = houses(look, SETS, NEAR, q); way = pavement(look, STREET, H - G, 2.3, q); },
    draw(c: Ctx, t: number): void {
      const p = new Pen(c), step = Math.floor(t / STEP), t1 = t > 13.5 ? t - LONG : t, s1 = t1 < 7, hop = hopping(s1 ? first : second, s1 ? t1 : t), hx = SIDE + hop.x - V * (s1 ? t1 : t), kick = ring(t, LANDS, 32, 9) * 16;
      c.save(); c.drawImage(far, 0, 0, W, G + 8 * (W / 900)); c.translate(0, kick); row(c, (ROUND * t) / LONG, G - 4, W); c.globalAlpha = 0.4; c.fillStyle = PAL[look].sky; c.fillRect(0, 0, W, G - 100 * NEAR); c.globalAlpha = 1; const sc = (V * t) % STREET; c.fillStyle = PAL[look].pave; c.fillRect(0, G + 4, W, H - G + 20); for (let x = -sc; x < W; x += STREET) c.drawImage(way, x, G - 30, STREET + 1, H - G + 30);
      const x = SIDE + curve(where, t), up = arc(t, HIC + 0.05, DOWN) * 640 + arc(t, LANDS + 0.02, LANDS + 0.34) * 130, o = him(keys, t), s = (t / LONG) * turns * Math.PI * 2, held = o.held;
      if (!up) { const b = Math.abs(Math.cos(s)) ** 1.4; o.footL = foot(s, AMP * (1 - 0.3 * held)); o.footR = foot(s + Math.PI, AMP * (1 - 0.3 * held)); if (o.body > 60 && o.body < 74) { o.legs -= b * 4; o.lean += 0.05 + Math.sin(s) * 0.04; o.hat = [o.hat[0], o.hat[1] + Math.max(0, Math.sin(s * 2 + 0.6)) * 2.4, o.hat[2] + Math.sin(s - 0.6) * 0.06]; o.handL = [o.handL[0] + Math.sin(s + 0.6) * 7, o.handL[1] + Math.cos(s) * 6]; o.handR = [o.handR[0] - Math.sin(s) * 5, o.handR[1] - Math.cos(s) * 6]; } }
      if (hx > -500 && hx < W + 500) { const k = her(herKeys, s1 ? t1 : t), high = hop.y * 100 * HS; shade(c, look, hx, G + 14, 620, clamp(1 - high / 1500, 0.35), 1.8); drawHer(p, hx, G + 20, HS, { ...k, hop: hop.y, squash: k.squash + hop.flat, tilt: hop.y > 1 ? Math.sin((t - HERS) * 5.4) * 0.07 : hop.y * 0.14 }, s1 ? t1 : t, step, look); }
      shade(c, look, x, G + 18, 190, clamp(1 - up / 1100, 0.4), 1.6); const big = 1 + 0.24 * smooth((t - 1.75) / 0.85) * (1 - smooth((t - HIC - 0.06) / 0.16)); drawHim(p, x, G + 24 - up, S * big, o, t > 2.72 && t < HIC ? 0 : step, up > 200 ? Math.sin((t - HIC) * 5) * -0.16 : 0, 3.4, 3.8);
      dash(p, SIDE + curve(where, HIC) - V * (t - HIC) * 0.9, G + 14, 260, (t - HIC - 0.04) / 0.4, Math.PI * 1.05, Math.PI * 1.95, 9, 13); dash(p, SIDE + 1250 - V * (t - 10.25), G + 14, 420, (t - HERS) / 0.45, Math.PI * 1.03, Math.PI * 1.97, 10, 16); dash(p, SIDE + 2690 - V * (t - LANDS), G + 14, 420, (t - LANDS) / 0.36, Math.PI * 1.03, Math.PI * 1.97, 9, 15);
      c.restore();
    },
  };
})();

const FILMS = { search: SEARCH, header: HEADER } as Record<string, { W: number; H: number; prepare(q: number): void; draw(c: Ctx, t: number): void }>;
const el = document.createElement('canvas'); document.body.append(el); const ctx = el.getContext('2d', { alpha: false })!; let film = SEARCH as (typeof FILMS)[string];
Object.assign(window, {
  /** wide: how many pixels the picture is wide */
  open: (name: string, wide: number): [number, number] => { film = FILMS[name]!; const q = wide / film.W; el.width = wide; el.height = Math.round(film.H * q); film.prepare(q); return [el.width, el.height]; },
  frame: (t: number, png = false): string => { const q = el.width / film.W; ctx.setTransform(q, 0, 0, q, 0, 0); film.draw(ctx, t); return el.toDataURL(png ? 'image/png' : 'image/jpeg', 0.94).split(',')[1]!; }, ready: true,
});
