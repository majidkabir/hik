// The record as a picture that is sent (docs/V12.md B): the metres themselves, huge, and Hik doing something with them. 360 x 450 units, 1080 x 1350 when it is sent. The words are in src/content/record.ts.
// The number is read first, also at 300 px; the joke is what happens to it. Look at them: python3 tools/record-pictures.py
import type { Lang } from '../contract';
import { createRandom } from '../core/random';
import { crewAt, crewWidth, drawCrew, type CrewOptions, figuresOf, type Member } from './crew';
import { drawHik, type Pose, stand } from './hik';
import { houseBody, restPose } from './house';
import { drawText, layout, needsPersian, type TextOpts } from './lettering';
import { type Ctx, Pen, poly, spline } from './pen';
import { GRID, INK, PAL, PAPER, RED } from './places';

export interface RecordSheet { n: number; lang: Lang; caption: string; line: string; dare: string; title: string; hik: string; turn: number }
export const RECORD_SIZE = { w: 360, h: 450 };
const { w: W, h: H } = RECORD_SIZE, FLOOR = 314, MID = W / 2;

type SceneId = 'carry' | 'hic' | 'nap' | 'hello' | 'wrongWay' | 'chorus' | 'team' | 'balance' | 'lean' | 'peek' | 'heads' | 'held';
interface Scene { id: SceneId; from: number; to: number; sky: [base: string, stripe: string]; ground: string; tall: number; room?: readonly [left: number, right: number]; draw(s: Stage): void }
interface Stage {
  p: Pen; ctx: Ctx; h: number; n: number; all: number; hik: string;
  crew(o: Partial<CrewOptions> & Pick<CrewOptions, 'mood'>): Member[];                            // draws them, and says where they are
  at(o: Partial<CrewOptions> & Pick<CrewOptions, 'mood'>): Member[];                              // only says it
  him(x: number, y: number, k: number, pose: Partial<Pose>, turn?: number): void; // k: units to a centimetre
}
const mid = (q: Member[]): Member => q[Math.floor(q.length / 2)]!;
const ON_HIS_BACK: Partial<Pose> = { eyes: 'shut', mouth: 'smile', handL: [-26, 8], handR: [24, 26], mug: 0, footL: [-15, 5, 0.5], footR: [9, 9, 0.2], legs: 30, hat: [2, 2, 0.25] };

const SCENES: readonly Scene[] = [
  { id: 'carry', from: 10, to: 99999, sky: ['#ffd23c', '#ffe075'], ground: '#d8c0f2', tall: 172, draw(s) { // they carry him; he has been asleep since the bin
    const hold = { mood: 'lift' as const, t: 0.55 }, all = s.at(hold), y = Math.min(...all.map(q => q.handL[1]), ...all.filter(q => q.figure === '9' || q.figure === '۹').map(q => q.head[1] - 0.24 * s.h)), k = Math.min(0.92, s.h * 0.0074); s.him(MID + 60 * k, y - 14 * k, k, ON_HIS_BACK, -Math.PI / 2); s.crew(hold);
  } },
  { id: 'hic', from: 1, to: 99999, sky: ['#9fe8c8', '#bdf2d9'], ground: '#fdeb83', tall: 160, draw(s) { // he hiccups, and they all jump
    word(s, 122, 98, 104, '#5cc79a'); const o = { mood: 'jump' as const, hold: 0.5, y: FLOOR + 4 }; for (const q of s.at(o)) dust(s.p, q.foot[0], FLOOR); s.him(W - 74, 112, 0.74, { eyes: 'pop', mouth: 'hic', handL: [-31, 32], handR: [22, 34], footL: [-23, 9, 0.7], footR: [21, 5, -0.5], hat: [1, 12, 0.35], lean: 0.05 }, 0.16); s.crew(o);
  } },
  { id: 'nap', from: 50, to: 999, sky: ['#b9a4f2', '#c9b8f7'], ground: '#fdeb83', tall: 184, room: [8, 290], draw(s) { // they have fallen asleep where they stood, against each other and all of them on him. Now he dare not move
    const k = 0.92, o = { mood: 'stand' as const, x: W, shift: () => ({ rot: 0.09, eyes: 'shut' as const }) }, q = s.at(o)[s.all - 1]!; moon(s, 78, 58); s.him(W - 45, FLOOR, k, { eyes: 'wide', mouth: 'dots', footL: [-14, 0, 0], footR: [15, 0, 0], handL: [-8, -16], handR: [14, -18], lean: 0.1, noMug: true, hat: [3, 1, 0.3] }); s.crew(o); zzz(s, Math.min(q.head[0] - 6, W - 66), q.head[1] - 14);
  } },
  { id: 'hello', from: 1, to: 99, sky: ['#ff9f7c', '#ffb497'], ground: '#cfe2e8', tall: 200, room: [104, 350], draw(s) { // how do you do
    const o = { mood: 'stand' as const, x: 0, at: [60, 190] as const }; home(s, s.all > 1 ? 284 : 316, s.all > 1 ? 106 : 74, s.all > 1 ? 0.25 : 0.13); const q = s.at(o)[0]!, k = 0.98, x = 58, hand: [number, number] = [q.handL[0] - 2, q.handL[1]];
    s.him(x, FLOOR, k, { eyes: 'droop', mouth: 'grin', lookX: 1, noHat: true, mugL: true, noMug: true, lean: 0.12, bend: 0.16, handL: [-13, 10], handR: [(hand[0] - x) / k - 26, (FLOOR - hand[1]) / k - 63], elbowR: 5 }); s.crew(o);
  } },
  { id: 'wrongWay', from: 150, to: 99999, sky: ['#8fd3f0', '#aee0f6'], ground: '#fdeb83', tall: 158, draw(s) { // home is over there, they all say so
    home(s, 50, 118, 0.2); ledge(s, W - 128, 128); s.him(W - 68, 129, 0.8, { eyes: 'droop', mouth: 'smile', lookX: 1.2, footL: [-20, 4, 0.5], footR: [21, 0, 0], handL: [-26, 10], handR: [18, 20], lean: 0.12 }); s.crew({ mood: 'point', at: [50, 90], t: 0.4, y: FLOOR + 1, each: (_i, f) => (f === '0' ? 'stand' : undefined) });
  } },
  { id: 'chorus', from: 100, to: 99999, sky: ['#ff8ab3', '#ffa3c4'], ground: '#fdeb83', tall: 160, draw(s) { // he has never learnt it, but neither have they
    const o = { mood: 'dance' as const, hold: 0.125, y: FLOOR - 3 }; const top = mid(s.at(o)); s.him(top.head[0], top.head[1] + 2, 0.86, { eyes: 'proud', mouth: 'smug', handL: [-27, 38], handR: [22, 40], footL: [-44, 20, 1.1], footR: [4, 0, 0], legs: 33, lean: 0.06, hat: [2, 5, 0.3] }); s.crew(o);
  } },
  { id: 'team', from: 100, to: 99999, sky: ['#7fc4ff', '#9ed2ff'], ground: '#a8dd9c', tall: 156, draw(s) { // the team, before the match. It was not a match. They stand on a bench, so that nobody stands in front of anybody
    const top = FLOOR - 72; s.p.begin(50); for (const x of [40, W - 48]) s.p.shape(poly([x, top + 4, x + 9, top + 4, x + 10, FLOOR, x - 1, FLOOR]), '#8a5a33', 2.6); s.p.shape(poly([14, top, W - 14, top + 1, W - 14, top + 9, 15, top + 8]), '#b9773c', 2.8);
    s.crew({ mood: 'proud', y: top + 1 }); s.him(MID + 62, FLOOR - 22, 1.08, { eyes: 'proud', mouth: 'smug', handL: [12, 28], elbowL: -14, handR: [2, 24], elbowR: 6, footL: [-8, 2, 0.2], footR: [9, 9, 0.1], lean: 0.05, bend: 0.1, mug: 0, noHat: true, noMug: true }, -1.5);
  } },
  { id: 'balance', from: 1, to: 999, sky: ['#ffd23c', '#ffe075'], ground: '#ffb3cf', tall: 176, draw(s) { // he is quite all right up there. They cannot look
    moon(s, 78, 66); const o = { mood: 'scared' as const, t: 0.1 }, all = s.at(o); const q = all.reduce((a, b) => (b.head[1] < a.head[1] - 6 || (s.all === 1) ? b : a), all[s.all - 1]!); s.him(Math.min(q.head[0], W - 74), q.head[1] + 3, 0.88, { eyes: 'proud', mouth: 'smile', handL: [-36, 14], handR: [28, 20], footL: [-30, 34, 0.9], footR: [3, 0, 0], legs: 34, lean: 0.16, hat: [3, 3, 0.4] }); s.crew(o);
  } },
  { id: 'lean', from: 10, to: 99, sky: ['#c8bbf6', '#d8cdfa'], ground: '#ffcfa6', tall: 176, room: [92, 350], draw(s) { // he only leaned on the first one
    const o = { mood: 'stand' as const, x: 0, y: FLOOR - 4, shift: (i: number) => ({ rot: 0.1 + 0.15 * (i + 1) / s.all, dx: i * 3, eyes: (['squeeze', 'pop', 'cross'] as const)[i % 3]! }) }, all = s.at(o), q = all[0]!, top = all[s.all - 1]!.head, k = 0.98; home(s, 84, 112, 0.25); stars(s.p, Math.min(W - 40, top[0] - 8), top[1] - 26); stars(s.p, Math.min(W - 16, top[0] + 20), top[1] - 14);
    s.him(50, FLOOR, k, { eyes: 'droop', mouth: 'smile', lookX: 0.8, lean: 0.2, footL: [-22, 0, 0], footR: [-3, 9, 0.4], mugL: true, noMug: true, handL: [-12, 18], handR: [Math.max(6, (q.handL[0] - 50) / k - 34), (FLOOR - q.handL[1]) / k - 62], hat: [3, 2, 0.3] }); s.crew(o);
  } },
  { id: 'peek', from: 1, to: 999, sky: ['#ff9f7c', '#ffb497'], ground: '#d8c0f2', tall: 178, draw(s) { // is anybody at home
    const o = { mood: 'stand' as const, t: 0.2, shift: () => ({ eyes: 'pop' as const }) }, all = s.at(o), tall = (f = ''): number => ('59۹۷'.includes(f) ? 70 : 0), low = all.slice(0, -1).map((a, j) => tall(a.figure) + tall(all[j + 1]!.figure) + Math.abs(j + 1 - s.all / 2)), i = Math.max(0, low.indexOf(Math.min(...low))), q = all[i]!, r = all[i + 1], x = r ? (q.x + q.w / 2 + r.x + r.w / 2) / 2 : q.x + q.w / 2, y = r ? Math.min(q.head[1], r.head[1]) + 62 : q.head[1] + 44; s.him(x, y, 1.14, { eyes: 'pop', mouth: 'grin', lookY: 0.9, lookX: -0.1, handL: [-32, 24], handR: [32, 26], noMug: true, legs: 12, footL: [-9, 6, 0.3], footR: [10, 6, -0.3], hat: [1, 5, 0.25] }); s.crew({ ...o, at: [x, 60] });
  } },
  { id: 'heads', from: 300, to: 99999, sky: ['#8fd3f0', '#aee0f6'], ground: '#ffe98f', tall: 172, draw(s) { // over their heads, as he does with bins
    const o = { mood: 'scared' as const, t: 0.7 }, all = s.at(o); moon(s, 66, 70); const a = all[Math.max(0, s.all - 2)]!, b = all[s.all - 1]!, x = Math.min(W - 78, (a.head[0] + b.head[0]) / 2), y = Math.min(a.head[1], b.head[1]) - 6;
    s.him(x, y, 0.84, { eyes: 'proud', mouth: 'smug', handL: [-24, 42], handR: [18, 42], elbowL: 9, elbowR: -9, footL: [-57, 24, 1.3], footR: [50, 12, -0.45], legs: 36, lean: 0.06, hat: [2, 6, 0.3] }); s.crew(o); all.slice(0, -1).forEach((q, i) => puff(s.p, q.head[0] - 14, q.head[1] - (q.figure === '9' || q.figure === '۹' ? 28 : 9), i + 1));
  } },
  { id: 'held', from: 1, to: 99, sky: ['#9fe8c8', '#bdf2d9'], ground: '#ffcfa6', tall: 156, draw(s) { // so small, and already asleep on him
    const y = FLOOR - 84, o = { mood: 'stand' as const, y, shift: (i: number) => ({ rot: i ? 0.06 : -0.04, dx: i ? 5 : -3, eyes: 'shut' as const }) }; s.him(MID, FLOOR, 1.3, { eyes: 'apart', mouth: 'puff', held: 0.2, cheekL: 9, cheekR: 9, red: 0.45, body: 46, legs: 12, wide: 1.36, noHat: true, handL: [-16, 32], handR: [16, 32], noMug: true, footL: [-19, 0, 0], footR: [19, 0, 0], elbowL: -12, elbowR: 12 });
    s.crew(o); const all = s.at(o), q = all[all.length - 1]!; zzz(s, q.head[0] + (s.all === 1 ? 44 : 26), q.head[1] + (s.all === 1 ? 50 : 8));
  } },
];

export const scenesFor = (n: number): SceneId[] => SCENES.filter(s => n >= s.from && n <= s.to).map(s => s.id);
/** The same number always begins with the same scene. `turn`: the next one, until all of them have been. */
export function sceneOf(n: number, turn = 0): SceneId {
  const list = scenesFor(n), r = createRandom(n * 2654435 + 11); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j]!, list[i]!]; }
  return list[turn % list.length]!;
}

// ---------- what stands around ----------
function backdrop(ctx: Ctx, p: Pen, s: Scene): void {
  ctx.fillStyle = s.sky[0]; ctx.fillRect(0, 0, W, H); p.begin(5); p.scrib(poly([-30, -30, W + 30, -30, W + 30, FLOOR, -30, FLOOR]), s.sky[1], 9, 25, 1.98, 12);
}
function street(ctx: Ctx, p: Pen, s: Scene): void {
  const edge = poly([-20, FLOOR, 90, FLOOR + 1.5, 220, FLOOR - 1, W + 20, FLOOR + 1, W + 20, H + 20, -20, H + 20]); p.begin(6); p.fill(edge, s.ground); ctx.globalAlpha = 0.5; p.scrib(poly([-20, FLOOR + 4, W + 20, FLOOR + 4, W + 20, H + 20, -20, H + 20]), '#fff', 5, 34, 1.1, 14); ctx.globalAlpha = 1;
  p.line(poly([-20, FLOOR, 90, FLOOR + 1.5, 220, FLOOR - 1, W + 20, FLOOR + 1], false), 3.4);
}
/** Number 7, a long way off, with the light on. */
function home(s: Stage, x: number, y: number, k: number): void {
  const { ctx, p } = s; p.begin(12); p.shape(spline([[x - 112, y + 40, 1], [x - 66, y + 10], [x - 10, y - 3], [x + 78, y + 14], [x + 104, y + 44, 1]], true), '#bfe39a', 2.2);
  ctx.save(); ctx.translate(x - 1.6 * 100 * k, y); ctx.scale(k, k); p.begin(13); houseBody(p, restPose(), { lw: 9, t: 0, step: 0, calm: true, night: 1, look: 1, hikDx: 1, tr: t => t, ink: INK, biro: false, pal: PAL[1] }); ctx.restore();
}
function ledge(s: Stage, x: number, y: number): void { const { p } = s; p.begin(14); p.shape(spline([[x, y + 34, 1], [x + 14, y + 6], [x + 48, y - 1], [W + 20, y - 3], [W + 20, y + 40, 1]], true), '#bfe39a', 2.2); }
/** What he did not colour: the squares of the exercise book, and the moon in them. */
function moon(s: Stage, x: number, y: number): void {
  const { ctx, p } = s, r = 38; p.begin(40); ctx.fillStyle = PAPER; const at = (dx: number, dy: number): void => { ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 25, 21, 0, 0, 7); ctx.fill(); }; for (const [a, b] of [[-28, 5], [-10, -10], [12, -6], [30, 6], [4, 10], [-14, 11]] as const) at(a, b);
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); for (const [a, b] of [[-28, 5], [-10, -10], [12, -6], [30, 6], [4, 10], [-14, 11]] as const) { ctx.moveTo(x + a + 25, y + b); ctx.ellipse(x + a, y + b, 25, 21, 0, 0, 7); } ctx.clip(); ctx.fillStyle = GRID; for (let i = -r * 2; i < r * 2; i += 11) { ctx.fillRect(x + i, y - r, 0.9, r * 2); ctx.fillRect(x - r * 2, y + i, r * 4, 0.9); } ctx.restore();
  p.shape(spline([[x - 8, y - 17, 1], [x + 9, y - 9], [x + 10, y + 8], [x - 6, y + 17, 1], [x + 1, y + 1]], true), '#ffd23c', 2.4);
}
function word(s: Stage, x: number, y: number, size: number, color: string): void { const o: TextOpts = { weight: 0.13, color, align: 'center', seed: 4 }; if (needsPersian(s.hik)) { drawText(s.ctx, s.hik, x, y, size * Math.min(1, 226 / layout(s.hik, size, o).width), o); return; } [...s.hik].forEach((c, i) => { drawText(s.ctx, c, x + [-62, 2, 62][i]!, y - i * 5, size * (1 + i * 0.08), { ...o, seed: i }); }); }
const dust = (p: Pen, x: number, y: number): void => { p.begin(x); for (const d of [-1, 0, 1]) p.line({ closed: false, p: [x + d * 7, y - 5, x + d * 11, y - 12, x + d * 14, y - 18] }, 2.6); };
const stars = (p: Pen, x: number, y: number): void => { p.begin(x); for (const [a, b] of [[7, 0], [2, 7], [-5, 5]] as const) p.line({ closed: false, p: [x - a, y - b, x, y, x + a, y + b] }, 2.6); };
const zzz = (s: Stage, x: number, y: number): void => { for (const i of [0, 1, 2]) drawText(s.ctx, 'z', x + i * 15, y - i * 19, 17 + i * 6, { weight: 0.17, color: INK, seed: i, halo: PAPER, rim: 7 }); };
/** The red pencil counts, as it does with bins. */
const puff = (p: Pen, x: number, y: number, n: number): void => { drawText(p.ctx, String(n), x, y, 26, { weight: 0.16, color: RED, align: 'center', halo: PAPER, seed: n }); };

const DARE = 419, SIGNED = 442;
export const WHERE = 'majidkabir.github.io/hik';
/** The name, and where he can be found: some chats keep the picture and throw the words away. The address reads from the left in every language. */
export function signature(s: Pick<RecordSheet, 'title'>): { text: string; x: number; size: number; o: TextOpts; w: number }[] {
  const name = { text: s.title, size: needsPersian(s.title) ? 16 : 20, o: { weight: 0.15, seed: 3 } as TextOpts }, at = { text: WHERE, size: 15, o: { weight: 0.125, seed: 6, drunk: 0.3 } as TextOpts }, two = (needsPersian(s.title) ? [at, name] : [name, at]).map(q => ({ ...q, w: layout(q.text, q.size, q.o).width }));
  let x = MID - (two[0]!.w + 10 + two[1]!.w) / 2; return two.map(q => { const r = { ...q, x }; x += q.w + 10; return r; });
}
function words(ctx: Ctx, s: RecordSheet): void {
  const fa = needsPersian(s.caption), row = (text: string, y: number, size: number, o: TextOpts, wide = 324): number => { const q = size * Math.min(1, wide / layout(text, size, o).width); drawText(ctx, text, MID, y, q, { align: 'center', drunk: 0.6, color: INK, ...o }); return q; };
  row(s.caption, 341, fa ? 24 : 25, { weight: 0.15, seed: 2 });
  const line = s.line.replace(/([.?!]) (?=\S)/, '$1\n'), whole = layout(s.line, fa ? 22 : 22.5, { weight: 0.115, seed: 5 }).width <= 316 ? s.line : line; // a line that needs two rows turns at the full stop, so that no number loses its metres
  let size = fa ? 22 : 22.5, o: TextOpts = { weight: 0.115, seed: 5, maxWidth: 316, lineHeight: 1.02 }, L = layout(whole, size, o); while (L.lines.length > 2 && size > 15) { size -= 0.5; L = layout(whole, size, o); }
  if (fa && L.lines.length > 1 && size > 18.5) { size = 18.5; L = layout(whole, size, o); } // two Persian rows need air above and below for their dots
  if (!fa && L.lines.length > 1 && size > 20.5) { size = 20.5; o = { ...o, lineHeight: 1.14 }; L = layout(whole, size, o); } // and two Latin rows for their tails: the g of the second one stood on the red dare
  if (L.lines.length > 1) { let wide = 316; while (layout(whole, size, { ...o, maxWidth: wide - 6 }).lines.length === L.lines.length) wide -= 6; o = { ...o, maxWidth: wide }; } // no lonely last word
  drawText(ctx, whole, MID, (L.lines.length > 1 ? (fa ? 363.5 : 366.5) : 377), size, { ...o, align: 'center', drunk: 0.6, color: INK });
  row(s.dare, fa ? DARE - 2 : DARE, fa ? 23.5 : 26, { weight: 0.17, color: '#a80a1c', seed: 8 });
  signature(s).forEach(q => drawText(ctx, q.text, q.x, SIGNED, q.size, { ...q.o, color: INK }));
}

/** How far each of them reaches, with hands, shoes, beak and tongue. */
export interface Extent { figure: string; left: number; right: number; top: number; bottom: number }
function extents(o: CrewOptions): Extent[] {
  const { h } = o, out = h * (o.mood === 'dance' ? 0.27 : 0.13);
  return crewAt(o).map(q => { const c = Math.cos(q.turn), n = Math.sin(q.turn), xs = [q.handL[0] - 0.07 * h, q.handR[0] + 0.07 * h, q.foot[0] - q.w / 2 - out, q.foot[0] + q.w / 2 + out]; for (const side of [-1, 1]) xs.push(q.foot[0] + side * (q.w / 2 + 0.06 * h) * c + 0.98 * h * n); return { figure: q.figure, left: Math.min(...xs), right: Math.max(...xs), top: Math.min(q.head[1], q.handL[1], q.handR[1]) - 0.04 * h, bottom: q.foot[1] }; });
}

/** Says where they all are, so that somebody can check that nobody has been cut off. */
export function drawRecord(ctx: Ctx, s: RecordSheet, only?: SceneId): Extent[] {
  const id = only ?? sceneOf(s.n, s.turn), scene = SCENES.find(q => q.id === id)!, p = new Pen(ctx); p.amp = 0.45; p.paper = '#fff';
  const one = s.n < 10 ? 1.16 : 1, h = Math.min(scene.tall * one, (W - 28) / crewWidth(s.n, s.lang, 1)), base = { n: s.n, lang: s.lang, x: MID, y: FLOOR, h, t: 0.35, seed: s.n * 13 + s.turn };
  let last: Extent[] = []; const fit = (o: Partial<CrewOptions> & Pick<CrewOptions, 'mood'>): CrewOptions => { // the whole number is on the paper, whatever they do: smaller first, and then aside
    const q: CrewOptions = { ...base, ...o }, [l, r] = scene.room ?? [8, W - 8]; for (let i = 0; i < 3; i++) { const all = extents(q), a = Math.min(...all.map(e => e.left)), b = Math.max(...all.map(e => e.right)); q.h *= Math.min(1, (r - l) / (b - a)); } const all = extents(q), a = Math.min(...all.map(e => e.left)), b = Math.max(...all.map(e => e.right)); q.x += a < l ? l - a : b > r ? r - b : 0; return q;
  };
  const stage: Stage = {
    p, ctx, h, n: s.n, all: figuresOf(s.n, s.lang).length, hik: s.hik,
    at: o => crewAt(fit(o)), crew: o => { const q = fit(o); p.begin(21); drawCrew(p, q); last = extents(q); return crewAt(q); },
    him(x, y, k, pose, turn = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(k, k); const o = { ...stand(), ...pose }; o.rot = 0; for (const halo of [3.2, 0]) { p.halo = halo / k; p.begin(31); drawHik(p, o, 3.4 / k * 0.8); } p.halo = 0; ctx.restore(); },
  };
  backdrop(ctx, p, scene); street(ctx, p, scene); scene.draw(stage); words(ctx, s); return last;
}
