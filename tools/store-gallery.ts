// The ten pictures of the App Store page: one long street (docs/STOREFRONT.md). Used by store-gallery.py. The paper is tools/store-stage.ts, the big letters are tools/store-letters.ts.
// Units: 440 x 956, the pavement begins at 770. The caption stands where the game writes, too: on the pavement.
import { crewAt } from '../src/art/crew';
import { drawHik, type Pose, stand } from '../src/art/hik';
import { drawText } from '../src/art/lettering';
import { circle, poly, S, spline } from '../src/art/pen';
import { INK, RED } from '../src/art/places';
import { drawGiant, type GiantOptions } from './store-letters';
import { H, Stage, type StreetOptions, W } from './store-stage';

interface Told { lang: string; captions: string[] }
const STEP = W + 18; // from one picture to the next, with the gap that the shop puts between them
const FAR = { tall: 2.1 }; // only the near side of the street
const BOARD = { face: '#fffdf4', mark: '#f1e3c4' };
const on = (o: StreetOptions, scale: number): Stage => new Stage(o, scale);

const FIRST = { top: 798, room: 136 }; // clear of the feet of the letters

const HOLDS: Partial<Pose> = { held: 1, mouth: 'puff', eyes: 'squeeze', body: 47, legs: 14, wide: 1.32, cheekL: 15, cheekR: 14, red: 0.8, hat: [1, 14, 0.12], handL: [-14, 6], handR: [18, 6] };

// ---------- what reaches over from one picture to the next. x is that of the picture where it begins; dx: how far that one is to the left ----------
function running(s: Stage, dx: number): void {
  const h = 276, o = { n: 397, x: 262 + dx, y: 772, h, mood: 'lift' as const, t: 0.37, seed: 7 };
  const top = Math.min(...crewAt({ lang: 'en', ...o }).slice(0, 2).map(q => q.handL[1]));
  s.him(34 + dx, top - 78, 2.75, { eyes: 'shut', mouth: 'sleep', handL: [-22, 26], handR: [36, -4], elbowR: -6, footL: [-17, 4, 0.5], footR: [6, 9, 0.2], legs: 30, lean: 0.03, bend: 0.06, hat: [3, 2, 0.2] }, Math.PI / 2 - 0.12); s.crew(o);
  for (const [i, x, y] of [[0, 316, 268], [1, 352, 216], [2, 384, 154]] as const) drawText(s.ctx, 'z', x + dx, y, 50 + i * 18, { weight: 0.18, color: INK, seed: i, halo: '#fff', rim: 8 });
}
function hammock(s: Stage, dx: number): void {
  const k = 3.4, x = 39 + dx, u = 105; s.thing('hammock', x, 772, k, { w: 2.4, lo: 1.05, hi: 1.7 }, 3.2, { night: 1, guest: () => { const c = s.ctx; c.save(); c.translate(2.4 * 47, -u - 40); c.rotate(1.22); drawHik(s.p, { ...stand(), noMug: true, ...HOLDS, legs: 24, body: 60, eyes: 'wide', cheekL: 14, cheekR: 11, handL: [-14, 6], footL: [-9, 4, 0.5], footR: [11, 8, 0.4], hat: [0, 7, 0.06] }, 2.4); c.restore(); } });
  if (dx === 0) for (const i of [0, 1, 2]) drawText(s.ctx, 'z', 300 + i * 34, 118 - i * 34, 44 + i * 16, { weight: 0.18, color: '#fff8ea', seed: i });
}
/** Yours. */
function thumb(s: Stage, x: number, y: number): void {
  const { p, ctx } = s; ctx.save(); ctx.translate(x, y); ctx.rotate(0.06); const t = S('-90,-620! -80,-260 -92,-170 -96,-90 -74,-24 -28,2 24,4 72,-18 98,-82 96,-166 84,-250 96,-620! z'); p.halo = 3; p.begin(60); p.shape(t, '#ffd23c', 7, INK); p.halo = 0; p.begin(60); p.shape(t, '#ffd23c', 7, INK);
  p.shape(S('-52,-44 -62,-100 -44,-140 0,-152 44,-140 62,-98 52,-40 0,-30 z'), '#fff3c4', 5, INK); p.line(S('-30,-118 -8,-130 14,-130'), 6, '#fff'); for (const q of [-218, -236]) p.line(S(`-44,${q} 0,${q + 9} 40,${q - 2}`), 5); ctx.restore();
}
function flag(s: Stage, x: number, y: number): void { // his sock. It is all he has
  const { p } = s; p.begin(72); p.line({ closed: false, p: [x, y + 96, x + 4, y + 10, x + 8, y - 78] }, 9, '#b9773c', 1); const cloth = (a: number): number[][] => [0, 1, 2, 3, 4].map(i => [x + 8 - i * 34, y - 74 + a + Math.sin(i * 1.5) * 9]);
  p.shape(spline([...cloth(0).map((q, i) => [...q, i % 4 ? 0 : 1]), ...cloth(74).reverse().map((q, i) => [...q, i % 4 ? 0 : 1])], true), '#fff', 5, INK); for (const a of [16, 57]) p.line(spline(cloth(a), false), 9, '#00884f', 0.95);
}
function plane(s: Stage, dx: number): void {
  const { p, ctx } = s; ctx.save(); ctx.translate(dx + 222, 648); ctx.rotate(-0.17); p.halo = 0;
  p.begin(70); p.shape(poly([-206, -6, 262, -28, -60, 96]), '#cfd8e6', 6, INK);
  if (!dx) { const o = { n: 397, x: -4, y: 2, h: 208, mood: 'stand' as const, t: 0.2, seed: 5, shift: (i: number) => ({ eyes: (['pop', 'squeeze', 'pop'] as const)[i]! }) }, on = crewAt({ lang: 'en', ...o })[1]!; s.him(on.head[0] + 18, on.head[1] + 2, 2.35, { eyes: 'proud', mouth: 'smug', handL: [-34, 20], handR: [26, 40], elbowR: -6, footL: [-46, 22, 1.1], footR: [4, 0, 0], legs: 32, lean: 0.06, hat: [-3, 6, -0.12] }, 0.17); flag(s, on.head[0] + 158, on.head[1] - 300); s.crew(o); }
  p.begin(71); p.shape(poly([-212, 2, 262, -28, -150, 62]), '#ffffff', 6, INK); p.line(poly([-180, 30, 0, 6, 258, -27], false), 3.4, '#9fb0c8'); ctx.restore();
  if (!dx) for (const [x, y] of [[30, 726], [70, 748], [24, 770]] as const) s.dash(x + 50, y - 10, Math.PI - 0.17, 46, 5);
}
function poster(s: Stage, t: Told, k: number): void {
  const { p, ctx } = s, lines = t.captions[8]!.split('\n'); ctx.save(); ctx.translate(222, 366); ctx.rotate(-0.06); const paper = poly([-188, -334, 188, -338, 192, 318, 60, 326, -186, 322]); ctx.save(); ctx.translate(9, 11); p.begin(80); p.fill(paper, 'rgba(23,19,31,.3)'); ctx.restore(); p.begin(80); p.shape(paper, '#fdf7e6', 5.5, INK);
  s.caption(lines[0]!, { x: 0, top: -322, room: 122, wide: 340, most: 150, weight: 0.17 });
  const pic = PICTURES[2]!(k, t), z = 330 / 392; ctx.save(); ctx.beginPath(); ctx.rect(-165, -188, 330, 330); ctx.clip(); ctx.drawImage(pic.c, 44 * k, 196 * k, 392 * k, 392 * k, -165, -188, 392 * z, 392 * z); ctx.restore(); p.begin(81); p.line(poly([-165, -188, 165, -188, 165, 142, -165, 142]), 6, INK);
  s.caption(lines[1]!, { x: 0, top: 158, room: 146, wide: 340, color: '#a80a1c' }); for (const [x, y] of [[-168, -318], [170, -320], [-166, 304]] as const) { p.begin(x); p.shape(circle(x, y, 8, 7), '#8f86ad', 4, INK); } ctx.restore();
  s.him(112, 926, 1.75, { eyes: 'droop', mouth: 'think', lookX: 0.5, lookY: -1.2, handR: [4, 22], elbowR: 14, handL: [-16, -14], lean: -0.1 }); s.house(326, 926, 0.56, { lookX: 1, lookY: 0.2, lid: 0.1 });
}

type Picture = (k: number, t: Told) => Stage;
const PICTURES: Picture[] = [
  // 1. H. He holds it in, and the letter has to give way
  k => { const s = on({ place: 1, ...FAR }, k), o: GiantOptions = { x: 212, y: 770, h: 640, w: 362, fat: 0.78, bulge: 0.8, at: 0.7, ...BOARD };
    drawGiant(s.p, 'H', o); s.him(216, 478, 3.35, HOLDS); for (const [x, y, a] of [[22, 250, -2.7], [14, 292, 3.1], [22, 334, 2.8], [430, 250, -0.4], [434, 292, 0], [428, 334, 0.35]] as const) s.dash(x, y, a); return s; },
  // 2. I. It gets out. His nose is the dot
  k => { const s = on({ place: 2, ...FAR }, k); s.behind(() => s.him(212, 1030, 6.2, { mouth: 'roar', roar: 1.5, eyes: 'pop', red: 0.4, body: 118, legs: 30, wide: 1.25, hat: [4, 5, 0.16], noArms: true }));
    drawGiant(s.p, 'I', { x: 236, y: 776, h: 306, lean: 0.04, ...BOARD, lw: 10, deep: 0.07 }); return s; },
  // 3. K. He has hit it. Only his hat got home
  k => { const s = on({ place: 3, ...FAR }, k); drawGiant(s.p, 'K', { x: 196, y: 770, h: 640, w: 372, fat: 0.8, ...BOARD });
    s.him(306, 528, 2.6, { eyes: 'cross', mouth: 'wavy', noHat: true, footL: [-30, 12, 0.7], footR: [24, 14, -0.3], handL: [-30, 20], handR: [26, 30], legs: 20 }, 0.3); s.house(166, 770, 0.62, { lookX: -1, lookY: -0.6, lid: 0 }); s.hat(163, 524, 1.75, 0.16); return s; },
  // 4. An endless runner in which everybody runs but him. The 7 is already in the next picture
  k => { const s = on({ place: 1, night: 2, tall: 1.35 }, k); running(s, 0); return s; },
  // 5. One thumb, on his head. No brakes
  k => { const s = on({ place: 2, ...FAR, camX: 23 }, k); running(s, -STEP); s.him(230, 766, 3.3, { ...HOLDS, eyes: 'pop', lookX: 0.1, lookY: 0.9, cheekL: 17, cheekR: 16, body: 48, legs: 12, wide: 1.4, footL: [-34, 0, 0], footR: [34, 0, 0], hat: [0, -4, -0.02], handL: [-30, 2], handR: [30, 2] });
    thumb(s, 226, 486); return s; },
  // 6 and 7. One hammock, two pictures. He sleeps; the other one is about to have the hiccups
  k => { const s = on({ place: 3, night: 2, ...FAR }, k); hammock(s, 0); return s; },
  k => { const s = on({ place: 3, night: 2, ...FAR, camX: 27 }, k); hammock(s, -STEP); return s; },
  // 8. The score is sent, by air. The whole of it is on board
  k => { const s = on({ place: 2, night: 2, ...FAR, wide: 9 }, k); plane(s, 0); return s; },
  // 9. LOST. He has read it, and does not know the man. She is looking on the other side
  (k, t) => { const s = on({ place: 1, ...FAR }, k); poster(s, t, k); plane(s, -STEP); return s; },
  // 10. Home, and past it, out of the picture and into the first one
  (k, t) => { const s = on({ place: 5, tall: 1.75 }, k), first = PICTURES[0]!(k, t), { ctx, p } = s; s.house(138, 772, 0.94, { lookX: 1, lookY: -0.7, lid: 0, door: 1, hop: 0.03 });
    first.caption(t.captions[0]!, FIRST); const z = 0.72, x = 318, y = 44, card = (g: number): void => { ctx.beginPath(); ctx.roundRect(x - g, y - g, W * z + 2 * g, H * z + 2 * g, 26 + g); }; ctx.save(); ctx.translate(0, 0); ctx.fillStyle = '#fff'; card(12); ctx.fill(); card(0); ctx.save(); ctx.clip(); ctx.drawImage(first.c, x, y, W * z, H * z); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 6; card(0); ctx.stroke(); ctx.restore(); // the first picture, as it lies in the shop
    p.begin(90); p.line(spline([[40, 440], [44, 250], [104, 82], [206, 30], [308, 104]], false), 10, RED, 0.8); p.line(spline([[250, 104], [311, 108, 1], [316, 42]], false), 10, RED, 0.8);
    s.him(262, 560, 2.7, { eyes: 'pop', mouth: 'grin', lookX: -0.6, footL: [-26, 10, 0.9], footR: [16, 2, 0.5], handL: [-32, 26], handR: [30, 26], hat: [-4, 12, -0.2], lean: 0.05 }, 0.5); return s; },
];

const shoot = (o: { n: number; scale: number } & Told): string => { const s = PICTURES[o.n - 1]!(o.scale, o); if (o.n !== 9) s.caption(o.captions[o.n - 1]!, o.n < 4 ? FIRST : {}); return s.png(); };

Object.assign(window, { shoot, count: PICTURES.length, ready: true });
