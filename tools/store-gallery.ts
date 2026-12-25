// The ten pictures of the App Store page: one long street (docs/STOREFRONT.md). Used by store-gallery.py. The paper is tools/store-stage.ts, the big letters are tools/store-letters.ts.
// Units: 440 x 956, the pavement begins at 770. The caption stands where the game writes, too: on the pavement.
import type { GameView } from '../src/contract';
import { find, type Moment, type Wanted } from './store-moments';
import { crewAt, type Shift } from '../src/art/crew';
import { drawHik, type Pose, stand } from '../src/art/hik';
import { crewOnButton, plane as paperPlane } from '../src/art/boast';
import { translate } from '../src/content/strings';
import { drawText, layout } from '../src/art/lettering';
import { circle, poly, S, type Shape, spline } from '../src/art/pen';
import { INK, RED } from '../src/art/places';
import { drawGiant, type GiantOptions } from './store-letters';
import { H, Stage, type StreetOptions, W } from './store-stage';

interface Told { lang: string; captions: string[] }
const STEP = W + 18; // from one picture to the next, with the gap that the shop puts between them
const FAR = { tall: 2.1 }; // only the near side of the street
const BOARD = { face: '#fffdf4', mark: '#f1e3c4' };
const on = (o: StreetOptions, scale: number): Stage => new Stage(o, scale);

const UP = 76, LOW = { ground: 770 - UP }; // in the first three the street lies higher, so that the metres can walk below what is written
const FIRST = { top: 714, room: 128 }; // clear of the feet of the letters
const PLAY = { top: 706, room: 96 }; // between the street and the metres

const HOLDS: Partial<Pose> = { held: 1, mouth: 'puff', eyes: 'squeeze', body: 47, legs: 14, wide: 1.32, cheekL: 15, cheekR: 14, red: 0.8, hat: [1, 14, 0.12], handL: [-14, 6], handR: [18, 6] };

// ---------- what reaches over from one picture to the next. x is that of the picture where it begins; dx: how far that one is to the left ----------
const clean = (v: GameView): boolean => !v.hik.fall && v.hik.spin === 0 && !v.obstacles.some(q => q.word), ahead = (v: GameView, id: string, lo: number, hi: number): boolean => v.obstacles.some(q => q.id === id && q.ghost === undefined && q.x - v.hik.x > lo && q.x - v.hik.x < hi);
// `seed`: where it was found, so that nobody has to look again. If the rules change, the search goes on from there.
const MOMENTS = {
  bins: { seed: 617, from: 340, to: 400, last: 7, opens: 1, showy: true, is: (v: GameView) => clean(v) && v.hik.mode === 'air' && !v.hik.holding && !v.hik.nearly && v.hik.y > 1.45 && Math.abs(v.hik.vy) < 3 && ahead(v, 'bin', -1.1, 0.4) && ahead(v, 'bin', 0.9, 2) },
  hold: { seed: 18, from: 341, to: 400, opens: 2, is: (v: GameView) => clean(v) && v.hik.mode === 'walk' && v.hik.holding && v.hik.hold > 0.7 && v.hik.hold < 1.1 && ahead(v, 'bin', 0.5, 1.7), on: (v: GameView) => ahead(v, 'bin', 0, 0.44) },
} satisfies Record<string, Wanted & { seed: number }>;
const found = new Map<string, Moment>();
function moment(id: keyof typeof MOMENTS): Moment { let m = found.get(id); if (!m) { m = find(MOMENTS[id], 0, MOMENTS[id].seed); found.set(id, m); } return m; }
const lift = (s: Stage): void => { s.ctx.save(); s.ctx.translate(0, -UP); };
/** So far. Three has to keep his tongue in: this is a shop window. */
const TIDY = (_i: number, f: string): Shift | undefined => (f === '3' ? { comes: 0.95, eyes: 'pop' } : undefined);
function score(s: Stage, n: number, mood: 'walk' | 'look' | 'scared'): void { s.crew({ n, x: 178, y: 947, h: 82, mood, t: 0.37, seed: 7, unit: true, slot: 80, at: [230, 400], shift: TIDY }); }
/** The metres, where they walk in the game, only larger: over the gap into the next picture. */
function metres(s: Stage, dx: number): void { s.crew({ n: 397, x: 286 + dx, y: 934, h: 102, mood: 'walk', t: 0.37, seed: 7, unit: true, slot: 150, unitDx: -44, shift: (i, f) => (i === 2 ? { run: true, eyes: 'pop' } : TIDY(i, f)) }); }
/** Where he has been, in dashes, or where he is going, in dots. */
function trail(s: Stage, way: [number, number][], been: boolean): void {
  const { p } = s, from = been ? [...way].reverse() : way; const paint = (w: number, c: string): void => { for (let d = 118; d < far - 14; d += been ? 52 : 27) { const a = at(d), b = at(d + 30); if (been) p.line({ closed: false, p: [a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[0], b[1]] }, w, c, 0.9); else if (w > 10) p.shape(circle(a[0], a[1], 7.5, 7.5), RED, 3, '#fff'); } }; let far = 0; const line = from.map((q, i) => { if (i) far += Math.hypot(q[0] - from[i - 1]![0], q[1] - from[i - 1]![1]); return [...q, far] as const; }), at = (d: number): readonly [number, number, number] => line.find(q => q[2] >= d) ?? line[line.length - 1]!; p.begin(been ? 41 : 42);
  paint(17, '#fff'); if (been) paint(9, INK);
}
function hammock(s: Stage, dx: number): void {
  const k = 3.4, x = 39 + dx, u = 105; s.thing('hammock', x, 772, k, { w: 2.4, lo: 1.05, hi: 1.7 }, 3.2, { night: 1, guest: () => { const c = s.ctx; c.save(); c.translate(2.4 * 47, -u - 40); c.rotate(1.22); drawHik(s.p, { ...stand(), noMug: true, ...HOLDS, legs: 24, body: 60, eyes: 'wide', cheekL: 14, cheekR: 11, handL: [-14, 6], footL: [-9, 4, 0.5], footR: [11, 8, 0.4], hat: [0, 7, 0.06] }, 2.4); c.restore(); } });
  if (dx === 0) for (const i of [0, 1, 2]) drawText(s.ctx, 'z', 300 + i * 34, 118 - i * 34, 44 + i * 16, { weight: 0.18, color: '#fff8ea', seed: i });
}
/** The button that comes after a fall (src/art/boast.ts, .boast.row.fresh in ui.css). */
function button(s: Stage, x: number, y: number, w: number, h: number, lang: string): void {
  const { p, ctx } = s, rag = [1, 4, 38, 1, 71, 4, 100, 0, 98.5, 52, 100, 97, 60, 95, 27, 100, 0, 96, 2, 48], sheet = (g: number): Shape => ({ closed: true, p: rag.map((q, i) => (i % 2 ? y - g + (q / 100) * (h + 2 * g) : x - g + (q / 100) * (w + 2 * g))) }), word = lang === 'da' ? translate('da', 'showOff') : translate('en', 'showOff'), left = x + w * 0.41, right = x + w - 4;
  p.amp = 0; p.fill(sheet(7), '#fff'); p.fill(sheet(4), INK); p.fill(sheet(0), '#ffe98f'); p.fill(poly([left, y + 8, right, y + 5, right, y + h - 9, left + 2, y + h - 6]), '#ff8ab3'); p.amp = 0.45;
  const crew = crewOnButton({ w, h, n: 397, fresh: true, row: true }, 'en', s.scale), fly = paperPlane(34, s.scale); ctx.drawImage(crew, x, y, w, h);
  const size = Math.min(30, (right - left - 46) / layout(word, 1, { weight: 0.15 }).width); drawText(ctx, word, left + 6, y + h / 2 + size * 0.3, size, { weight: 0.15, color: INK, drunk: 0.4 }); ctx.drawImage(fly, right - 38, y + h / 2 - 18, 34, 34);
}
/** Yours. From below, as on the phone, and what it presses gives way. */
function thumb(s: Stage, x: number, y: number): void {
  const { p, ctx } = s; ctx.save(); ctx.translate(x, y); p.begin(59); for (const [r, a] of [[1, 0.9], [1.32, 0.5]] as const) { ctx.globalAlpha = a; p.line(spline([[-112 * r, 34], [-84 * r, -14 * r], [0, -34 * r], [84 * r, -14 * r], [112 * r, 34]], false), 6, '#fff', 0.8); } ctx.globalAlpha = 1;
  ctx.rotate(-0.1); ctx.scale(0.9, 0.9); const t = S('-86,320! -84,190 -94,120 -92,56 -66,12 -24,-4 26,-3 68,14 94,58 96,122 86,190 90,320! z'); for (const halo of [3, 0]) { p.halo = halo; p.begin(60); p.shape(t, '#ffd23c', 7, INK); } p.halo = 0;
  p.shape(S('-50,46 -34,18 0,10 36,18 52,48 50,100 30,124 -30,124 -50,98 z'), '#fff3c4', 5, INK); p.line(S('-28,32 -8,24 12,24'), 6, '#fff'); ctx.restore();
}
function flag(s: Stage, x: number, y: number): void { // his sock. It is all he has
  const { p } = s; p.begin(72); p.line({ closed: false, p: [x, y + 96, x + 4, y + 10, x + 8, y - 78] }, 9, '#b9773c', 1); const cloth = (a: number): number[][] => [0, 1, 2, 3, 4].map(i => [x + 8 - i * 34, y - 74 + a + Math.sin(i * 1.5) * 9]);
  p.shape(spline([...cloth(0).map((q, i) => [...q, i % 4 ? 0 : 1]), ...cloth(74).reverse().map((q, i) => [...q, i % 4 ? 0 : 1])], true), '#fff', 5, INK); for (const a of [16, 57]) p.line(spline(cloth(a), false), 9, '#00884f', 0.95);
}
function plane(s: Stage, dx: number): void {
  const { p, ctx } = s; ctx.save(); ctx.translate(dx + 222, 648); ctx.rotate(-0.17); p.halo = 0;
  p.begin(70); p.shape(poly([-206, -6, 262, -28, -60, 96]), '#cfd8e6', 6, INK);
  if (!dx) { const o = { n: 397, x: -4, y: 2, h: 208, mood: 'stand' as const, t: 0.2, seed: 5, shift: (i: number, f: string) => ({ ...TIDY(i, f), eyes: (['pop', 'squeeze', 'pop'] as const)[i]! }) }, on = crewAt({ lang: 'en', ...o })[1]!; s.him(on.head[0] + 18, on.head[1] + 2, 2.35, { eyes: 'proud', mouth: 'smug', handL: [-34, 20], handR: [26, 40], elbowR: -6, footL: [-46, 22, 1.1], footR: [4, 0, 0], legs: 32, lean: 0.06, hat: [-3, 6, -0.12] }, 0.17); flag(s, on.head[0] + 158, on.head[1] - 300); s.crew(o); }
  p.begin(71); p.shape(poly([-212, 2, 262, -28, -150, 62]), '#ffffff', 6, INK); p.line(poly([-180, 30, 0, 6, 258, -27], false), 3.4, '#9fb0c8'); ctx.restore();
  if (!dx) for (const [x, y] of [[30, 726], [70, 748], [24, 770]] as const) s.dash(x + 50, y - 10, Math.PI - 0.17, 46, 5);
}
function poster(s: Stage, t: Told, k: number): void {
  const { p, ctx } = s, lines = t.captions[8]!.split('\n'); ctx.save(); ctx.translate(222, 366); ctx.rotate(-0.06); const paper = poly([-188, -334, 188, -338, 192, 318, 60, 326, -186, 322]); ctx.save(); ctx.translate(9, 11); p.begin(80); p.fill(paper, 'rgba(23,19,31,.3)'); ctx.restore(); p.begin(80); p.shape(paper, '#fdf7e6', 5.5, INK);
  s.caption(lines[0]!, { x: 0, top: -322, room: 122, wide: 340, most: 150, weight: 0.17 });
  const pic = PICTURES[2]!(k, t), z = 330 / 392; ctx.save(); ctx.beginPath(); ctx.rect(-165, -188, 330, 330); ctx.clip(); ctx.drawImage(pic.c, 44 * k, (196 - UP) * k, 392 * k, 392 * k, -165, -188, 392 * z, 392 * z); ctx.restore(); p.begin(81); p.line(poly([-165, -188, 165, -188, 165, 142, -165, 142]), 6, INK);
  s.caption(lines[1]!, { x: 0, top: 158, room: 146, wide: 340, color: '#a80a1c' }); for (const [x, y] of [[-168, -318], [170, -320], [-166, 304]] as const) { p.begin(x); p.shape(circle(x, y, 8, 7), '#8f86ad', 4, INK); } ctx.restore();
  s.him(112, 926, 1.75, { eyes: 'pop', mouth: 'dots', lookX: 0.6, lookY: -1.4, handR: [24, 34], handL: [-21, 4], hat: [0, 7, 0.1] }); s.house(326, 926, 0.56, { lookX: 1, lookY: 0.2, lid: 0 });
}

type Picture = (k: number, t: Told) => Stage;
const PICTURES: Picture[] = [
  // 1. H. He holds it in, and the letter has to give way
  k => { const s = on({ place: 1, ...FAR, ...LOW }, k), o: GiantOptions = { x: 212, y: 770, h: 640, w: 362, fat: 0.78, bulge: 0.8, at: 0.7, ...BOARD }; lift(s);
    drawGiant(s.p, 'H', o); s.him(216, 478, 3.35, HOLDS); for (const [x, y, a] of [[22, 250, -2.7], [14, 292, 3.1], [22, 334, 2.8], [430, 250, -0.4], [434, 292, 0], [428, 334, 0.35]] as const) s.dash(x, y, a); s.ctx.restore(); score(s, 41, 'walk'); return s; },
  // 2. I. It gets out. His nose is the dot
  k => { const s = on({ place: 2, ...FAR, ...LOW }, k); lift(s); s.behind(() => s.him(212, 1040, 6, { mouth: 'roar', roar: 1.5, eyes: 'pop', red: 0.4, body: 118, legs: 30, wide: 1.25, hat: [4, 5, 0.16], noArms: true }), 770);
    drawGiant(s.p, 'I', { x: 236, y: 776, h: 306, lean: 0.04, ...BOARD, lw: 10, deep: 0.07 }); s.ctx.restore(); score(s, 42, 'walk'); return s; },
  // 3. K. He has hit it. Only his hat got home
  k => { const s = on({ place: 3, ...FAR, ...LOW }, k); lift(s); drawGiant(s.p, 'K', { x: 196, y: 770, h: 640, w: 372, fat: 0.8, ...BOARD });
    s.him(306, 528, 2.6, { eyes: 'cross', mouth: 'wavy', noHat: true, footL: [-30, 12, 0.7], footR: [24, 14, -0.3], handL: [-30, 20], handR: [26, 30], legs: 20 }, 0.3); s.house(166, 770, 0.62, { lookX: -1, lookY: -0.6, lid: 0 }); s.hat(163, 524, 1.75, 0.16); s.ctx.restore(); score(s, 43, 'scared'); return s; },
  // 4. The game as it is: off the lid of one bin and on to the next. The 7 is already in the next picture
  k => { const s = on({ place: 2 }, k), m = moment('bins'), left = m.view.hik.x - 1.06, wide = 3.08, ppm = W / wide; s.play(m.view, left, wide, 2);
    const at = ([x, y]: [number, number]): [number, number] => [(x - left) * ppm, s.ground - (y + 0.35) * ppm]; trail(s, m.way.map(at), true); trail(s, m.next.map(at), false); metres(s, 0); return s; },
  // 5. And this is all there is to do: a thumb is down, so he holds it in, and there is the bin
  k => { const s = on({ place: 1 }, k), m = moment('hold'), left = m.view.hik.x - 0.525; s.play(m.view, left, 1.42, 1); metres(s, -STEP); thumb(s, 336, 782); return s; },
  // 6 and 7. One hammock, two pictures. He sleeps; the other one is about to have the hiccups
  k => { const s = on({ place: 3, night: 2, ...FAR }, k); hammock(s, 0); return s; },
  k => { const s = on({ place: 3, night: 2, ...FAR, camX: 27 }, k); hammock(s, -STEP); return s; },
  // 8. The score is sent, by air. The whole of it is on board. Under it, the button of the game that does it
  (k, t) => { const s = on({ place: 2, night: 2, ...FAR, wide: 9 }, k); plane(s, 0); button(s, 214, 698, 216, 64, t.lang); return s; },
  // 9. LOST. He has read it, and does not know the man. She is looking on the other side
  (k, t) => { const s = on({ place: 1, ...FAR }, k); poster(s, t, k); plane(s, -STEP); return s; },
  // 10. Home, and past it, out of the picture and into the first one
  (k, t) => { const s = on({ place: 5, tall: 1.75 }, k), first = PICTURES[0]!(k, t), { ctx, p } = s; s.house(138, 772, 0.94, { lookX: 1, lookY: -0.7, lid: 0, door: 1, hop: 0.03 });
    first.caption(t.captions[0]!, { ...FIRST, lead: 1.55 }); const z = 0.72, x = 318, y = 44, card = (g: number): void => { ctx.beginPath(); ctx.roundRect(x - g, y - g, W * z + 2 * g, H * z + 2 * g, 26 + g); }; ctx.save(); ctx.translate(0, 0); ctx.fillStyle = '#fff'; card(12); ctx.fill(); card(0); ctx.save(); ctx.clip(); ctx.drawImage(first.c, x, y, W * z, H * z); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 6; card(0); ctx.stroke(); ctx.restore(); // the first picture, as it lies in the shop
    p.begin(90); p.line(spline([[40, 440], [44, 250], [104, 82], [206, 30], [308, 104]], false), 10, RED, 0.8); p.line(spline([[250, 104], [311, 108, 1], [316, 42]], false), 10, RED, 0.8);
    s.him(262, 560, 2.7, { eyes: 'pop', mouth: 'smile', lookX: -0.6, footL: [-26, 10, 0.9], footR: [16, 2, 0.5], handL: [-32, 26], handR: [30, 26], hat: [-4, 12, -0.2], lean: 0.05 }, 0.5); return s; },
];

const shoot = (o: { n: number; scale: number } & Told): string => { const s = PICTURES[o.n - 1]!(o.scale, o); if (o.n !== 9) s.caption(o.captions[o.n - 1]!, o.n === 1 ? { ...FIRST, lead: 1.55 } : o.n < 4 ? FIRST : o.n === 4 ? PLAY : o.n === 5 ? { ...PLAY, room: 104, x: 134, wide: 236 } : {}); return s.png(); };

Object.assign(window, { shoot, count: PICTURES.length, ready: true });
