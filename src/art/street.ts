// The board: everybody who is out, on one long pavement (docs/BOARD.md). The street behind them is the street of the game, drawn by the game (src/art/index.ts, a view with `nobody` in it); this lays whoever fell on it, and what belongs to them, on top.
// Three streets: tonight (night, a moon that is eaten as the hours go), the week (washing day: everybody is hung out or folded, and his own seven nights are seven socks), ever (dawn, and they are statues of how they fell).
// Everything that lies there is a picture made once. What moves is moved: breath, a z, a cat, a lamp that blinks, one who turns over.
import type { Along, Between, Placed } from '../app/along';
import type { Sleeper, Which } from '../app/board-wire';
import type { Lang } from '../contract';
import { canCover, drawPreben, type Picture, picture, sceneOf, BEDS } from './asleep';
import { drawCrew } from './crew';
import { cat } from './further';
import { drawHat, HC } from './hik';
import { drawText, layout, type TextOpts } from './lettering';
import { canvas, circle, clamp, type Ctx, hash, lerp, moved, Pen, poly, S, Shelf, spline } from './pen';
import { INK, RED } from './places';
import { drawObstacle, type Env } from './things';

export interface StreetView {
  which: Which; t: number; calm: boolean; lang: Lang; w: number; h: number; ground: number; safeBottom: number; dpr: number;
  scroll: number;                               // pixels of the picture at the left edge
  along: Along; me?: string;
  name(s: Sleeper): [string, string]; say(key: 'goFar' | 'mine' | 'polish' | 'nobodyFor' | 'metres' | 'more' | 'noFurther', n?: number): string;
  left: number;                                 // tonight: 1 at the beginning of the night, 0 when it is over
  nights?: (number | undefined)[]; today?: number; days?: string; // the week: his best of each night so far
  top: number;                                  // where the page's own words end
  stirs(id: string): boolean;
  quiet?: boolean;                              // nobody is here, and it is certain: he has his hammock to himself
  slide?: { x: number; y: number; w: number };  // the line along which one gets anywhere at once
}
/** The rows, in pixels below the pavement line; and whether there is room for the nearer one at all. */
export const FOOT = 64, rowsOf = (h: number, ground: number, safeBottom: number): { single: boolean; front: number } => { const room = h - ground - safeBottom - FOOT; return { single: room < 158, front: Math.min(room - 46, 150) }; };
const ppmOf = (w: number): number => w / 6.2;
const lookOf = (s: Sleeper, which: Which): string => (which !== 'week' ? s.by : (['washing', 'basket', 'pile'] as const)[Math.floor(hash(s.id.charCodeAt(3) + s.id.charCodeAt(s.id.length - 1) * 7, s.id.charCodeAt(s.id.length - 2)) * 3)]!);
/** Half of what somebody takes up, in pixels. */
export const halfOf = (w: number, which: Which) => (q: Sleeper, bed: 0 | 1 | 2 | 3): number => { const s = bed ? BEDS[bed] : sceneOf(lookOf(q, which)); return Math.min((s.l + s.r) / 2, bed ? 200 : 118) * ppmOf(w) / 100; };

/** Taller than a man with his hat on: such a one stands in the row behind. */
export const isTall = (which: Which) => (q: Sleeper): boolean => sceneOf(lookOf(q, which)).t > 175;

interface Paper { c: HTMLCanvasElement; w: number; h: number }
const papers = new Shelf<Paper>(9e6);
export const clearStreet = (): void => papers.clear();
function paper(key: string, w: number, h: number, dpr: number, draw: (g: Ctx) => void): Paper { const id = `${key}|${w.toFixed(1)}|${dpr}`, had = papers.get(id); if (had) return had; const c = canvas(w * dpr, h * dpr), g = c.getContext('2d')!; g.scale(dpr, dpr); draw(g); return papers.put(id, { c, w, h }); }
const put = (ctx: Ctx, q: Paper, x: number, y: number): void => ctx.drawImage(q.c, x, y, q.w, q.h);

/** His name, one half on each line, and how far he got on a red tab. */
function slip(v: StreetView, s: Sleeper, u: number): Paper {
  const mine = s.id === v.me, W = 150 * u + 8, size = 17.4 * u, fa = v.lang === 'fa', o: TextOpts = { weight: mine ? 0.165 : 0.13, color: INK, drunk: 0.7, seed: s.rank, align: fa ? 'right' : 'left' }, lh = size * (fa ? 1.24 : 1.1), H = lh * 2 + 26 * u;
  return paper(`s${v.which}${s.id}${s.name.join()}${v.lang}${s.metres}${mine}`, W, H, v.dpr, g => {
    const p = new Pen(g), a = v.name(s), wide = Math.min(W - 10, Math.max(...a.map(t => layout(t, size, o).width)) + 18 * u, 150 * u), x0 = (W - wide) / 2, y0 = 12 * u, tilt = (hash(s.rank, 5) - 0.5) * 3 * u, sheet = poly([x0, y0 + tilt, x0 + wide, y0 - tilt, x0 + wide - 1, H - 4 + tilt * 0.4, x0 + 1.5, H - 3]); p.amp = 0.5; p.begin(s.rank + 3);
    p.fill(moved(sheet, 2 * u, 3 * u), 'rgba(23,19,31,.22)'); p.fill(sheet, mine ? '#ffe27a' : '#fdfdf8'); p.line(sheet, (mine ? 2.6 : 1.6) * u);
    a.forEach((t, i) => { const q = layout(t, size, o).width, k = Math.min(1, (wide - 12 * u) / q); drawText(g, t, fa ? x0 + wide - 8 * u : x0 + 8 * u, y0 + size * 0.96 + 3 * u + i * lh, size * k, o); });
    const m = v.say('metres', Math.floor(s.metres)), f: TextOpts = { weight: 0.17, color: '#fff', drunk: 0.4 }, mw = layout(m, 14.5 * u, f).width + 12 * u, tx = fa ? x0 - 2 : x0 + wide - mw + 2; p.begin(7); p.fill(poly([tx, y0 - 9 * u, tx + mw, y0 - 11 * u, tx + mw - 1, y0 + 7 * u, tx + 1, y0 + 8 * u]), '#a80a1c'); drawText(g, m, tx + 6 * u, y0 + 3.6 * u, 14.5 * u, f);
  });
}
/** A stone with a brass plate, and it is as tall as he got far. */
function plinth(v: StreetView, s: Sleeper, u: number): Paper {
  const mine = s.id === v.me, W = 156 * u, size = 17 * u, fa = v.lang === 'fa', lh = size * (fa ? 1.24 : 1.1), more = s.rank === 1 ? 74 : s.rank === 2 ? 48 : s.rank === 3 ? 26 : 0, H = lh * 2 + (30 + more) * u;
  return paper(`p${s.id}${s.name.join()}${v.lang}${s.rank}${mine}`, W, H, v.dpr, g => {
    const p = new Pen(g), a = v.name(s), o: TextOpts = { weight: 0.14, color: '#33261a', drunk: 0.5, seed: s.rank, align: 'center' }; p.amp = 0.6; p.begin(s.rank);
    p.shape(poly([10 * u, 13 * u, W - 10 * u, 12 * u, W - 7 * u, H - 9 * u, 7 * u, H - 8 * u]), '#cfc9dc', 2 * u); p.scrib(poly([14 * u, 16 * u, W - 14 * u, 16 * u, W - 12 * u, H - 12 * u, 12 * u, H - 12 * u]), '#b9b2cb', 1.6 * u, 9 * u, -0.9, 6); p.shape(poly([2 * u, 3 * u, W - 3 * u, 2 * u, W - 5 * u, 14 * u, 5 * u, 14 * u]), '#e6e1ef', 2 * u); p.shape(poly([2 * u, H - 11 * u, W - 2 * u, H - 12 * u, W - 3 * u, H - 2 * u, 3 * u, H - 2 * u]), '#bdb6cf', 2 * u);
    const y = 19 * u, ph = lh * 2 + 2 * u; p.shape(poly([15 * u, y, W - 15 * u, y - 1, W - 14 * u, y + ph, 14 * u, y + ph + 1]), mine ? '#ffe27a' : '#e9c46a', 1.5 * u); a.forEach((t, i) => { const q = layout(t, size, o).width, k = Math.min(1, (W - 40 * u) / q); drawText(g, t, W / 2, y + size * 0.92 + i * lh, size * k, o); });
    if (more) { const n = more > 60 ? 50 : more > 40 ? 34 : 18; drawText(g, digits(v.lang, s.rank), W / 2, H - (more > 60 ? 28 : more > 40 ? 18 : 14) * u, n * u, { weight: 0.18, color: '#8f86a8', align: 'center', drunk: 0.3 }); }
  });
}
const digits = (lang: Lang, n: number): string => (lang === 'fa' ? String(n).replace(/\d/g, d => String.fromCharCode(0x6f0 + Number(d))) : String(n));
/** Whatever is written on the pavement, pinned up, or said. */
function note(v: StreetView, text: string, size: number, wide: number, kind: 'pencil' | 'pin' | 'say', u: number): Paper {
  const o: TextOpts = { weight: kind === 'pencil' ? 0.15 : 0.13, color: kind === 'pencil' ? '#4b4687' : INK, maxWidth: wide, align: 'center', drunk: 0.7, seed: text.length }, L = layout(text, size, o), pad = (kind === 'pencil' ? 6 : 11) * u, W = L.width + pad * 2 + 4, H = L.height + pad * 1.6 + (kind === 'say' ? 12 * u : 4);
  return paper(kind + text + size.toFixed(1), W, H, v.dpr, g => { const p = new Pen(g); p.amp = 0.5; p.begin(text.length); const y = pad * 0.7 + size * 0.86;
    if (kind === 'pencil') { drawText(g, text, W / 2, y, size, o); return; }
    const h = H - (kind === 'say' ? 12 * u : 4); if (kind === 'say') p.shape(spline([[8, 1], [W - 8, 2], [W - 2, h / 2], [W - 8, h], [W * 0.62, h, 1], [W * 0.5, h + 11 * u, 1], [W * 0.46, h, 1], [8, h], [2, h / 2]], true), '#fff', 2 * u); else { const q = poly([1, 3, W - 3, 1, W - 2, h - 1, 3, h]); p.fill(moved(q, 2, 3), 'rgba(23,19,31,.25)'); p.shape(q, '#ffe27a', 1.6 * u); p.shape(circle(W / 2, 5 * u, 4 * u), RED, 1.4 * u); }
    drawText(g, text, W / 2, y + (kind === 'pin' ? 3 * u : 0), size, o); });
}
const env = (t: number, calm: boolean): Env => ({ lw: 4.3, t, step: 0, calm, night: 1, hikDx: 1, tr: x => x, ink: INK, biro: false });

/** Everything that lies on the street. The street itself is on the canvas already. */
export function drawStreet(ctx: Ctx, v: StreetView): void {
  const from = performance.now(), u = clamp(v.w / 390, 0.86, 1.12), ppm = ppmOf(v.w), cm = ppm / 100, p = new Pen(ctx), { front } = rowsOf(v.h, v.ground, v.safeBottom), t = v.calm ? 0.6 : v.t, X = (x: number): number => x - v.scroll, seen = (x: number, r: number): boolean => X(x) > -r && X(x) < v.w + r, dark = v.which === 'tonight'; p.amp = 0;
  if (dark) bite(ctx, p, v); if (v.which === 'week' && v.nights) socks(ctx, p, v, u);
  if (seen(v.along.gate, 120)) gate(ctx, p, X(v.along.gate) - 46 * u, v.ground, cm);
  for (const b of v.along.between) if (seen(b.x, 160)) between(ctx, p, v, b, X(b.x), u, cm);
  if (seen(v.along.end + 130 * u, 170) && v.along.people.length) { const q = note(v, v.say('noFurther'), 18 * u, 130 * u, 'pencil', u); put(ctx, q, X(v.along.end + 130 * u) - q.w / 2, v.ground + 16 * u); }
  if (!v.along.people.length && v.quiet) alone(ctx, p, v, u, cm);
  const shown = v.along.people.filter(q => seen(q.x, 190 * u)), cats = v.which === 'ever' ? undefined : catAt(v, shown);
  for (const row of [0, 1] as const) {
    const y = v.ground + (row ? front : v.which === 'ever' ? 8 * u : 0), size = row ? 1 : v.which === 'ever' ? 0.9 : 0.96;
    for (const q of shown) if (q.row === row) lying(ctx, p, v, q, X(q.x), y, cm * size, u, t);
    if (cats && cats.row === row) { ctx.save(); ctx.translate(X(cats.x), y); ctx.scale(cm, cm); p.amp = v.calm ? 0 : 0.5; p.begin(3); p.halo = 1.4; p.paper = '#fff'; cat(p, cats.o, env(t, v.calm)); p.halo = 0; p.begin(3); cat(p, cats.o, env(t, v.calm)); ctx.restore(); }
    for (const q of shown) if (q.row === row && v.which !== 'ever') { const s = slip(v, q.s, u); put(ctx, s, X(q.x) - s.w / 2, y + (row ? 2 : 4) * u); }
  }
  for (const q of shown) if (q.last && !q.bed) { const s = note(v, v.say('goFar'), 17 * u, 118 * u, 'pin', u), y = v.ground - Math.max(1.55 * ppm, Math.min((sceneOf(lookOf(q.s, v.which)).t + 16) * cm, 2.6 * ppm)) - s.h + (q.row ? 0 : -4) - (v.which === 'ever' ? 50 * u : 0); put(ctx, s, X(q.x) - s.w / 2, y); }
  ahead(v, u, cm, from);
  if (v.slide && v.along.people.length) slider(ctx, p, v, v.slide, u);
}

const seedOf = (s: Sleeper): number => s.id.charCodeAt(s.id.length - 1) * 7 + s.id.charCodeAt(s.id.length - 2);
/** Which way round he lies is his own affair; now and then, or when somebody taps him, he turns over. The later the night, the more of them have a blanket. */
function imageOf(v: StreetView, q: Placed, k: number, turns: boolean): Picture {
  const { s, bed } = q, statue = v.which === 'ever', seed = seedOf(s); return picture(lookOf(s, v.which), bed, !statue && turns !== (seed % 2 === 0), seed, (Math.round(k * 100) / 100) * v.dpr, statue ? 'bronze' : 'full', v.which === 'tonight' && !bed && canCover(s.by) && hash(seed, 9) > 0.35 + 0.65 * v.left);
}
/** What will be seen soon is drawn now, for three milliseconds of a picture that had time for it. */
function ahead(v: StreetView, u: number, cm: number, from: number): void {
  for (const q of v.along.people) { const x = q.x - v.scroll; if (x < -v.w * 0.7 || x > v.w * 1.9) continue; if (performance.now() - from > 6) return; imageOf(v, q, cm * (q.row ? 1 : v.which === 'ever' ? 0.9 : 0.96), false); if (v.which === 'ever') plinth(v, q.s, u); else slip(v, q.s, u); }
}
function lying(ctx: Ctx, p: Pen, v: StreetView, q: Placed, x: number, y0: number, k: number, u: number, t: number): void {
  const { s, bed } = q, by = lookOf(s, v.which), statue = v.which === 'ever', seed = seedOf(s), scene = bed ? BEDS[bed] : sceneOf(by);
  const wide = (scene.l + scene.r) / 2, fits = Math.min(1, (bed ? 400 : 118) / wide), z = k * fits, img = imageOf(v, q, k, v.stirs(s.id) || (!v.calm && (v.t * 0.11 + seed * 0.37) % 1 < 0.05)), mid = (scene.l - scene.r) / 2;
  let y = y0; if (statue) { const stone = plinth(v, s, u); put(ctx, stone, x - stone.w / 2, y - stone.h + 4 * u); y -= stone.h - 7 * u; }
  else { ctx.globalAlpha = 0.28; ctx.fillStyle = '#2b2244'; ctx.beginPath(); ctx.ellipse(x, y + 3, wide * z * 0.9, 6 * u, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (s.id === v.me) ring(p, x, (statue ? y0 : y) - (statue ? 20 : Math.min(scene.t * z, 92 * u) * 0.42), statue ? 94 * u : Math.max(wide * z * 1.12, 56 * u), statue ? 50 * u : Math.max(48 * u, Math.min(scene.t * z, 92 * u) * 0.72), u);
  const breath = v.calm || statue ? 0 : Math.sin(t * 1.4 + seed) * 0.014; ctx.save(); ctx.translate(x + mid * z, y); ctx.scale(z, z * (1 + breath)); ctx.drawImage(img.c, img.x, img.y, img.w, img.h);
  const words = v.lang === 'fa'; if (!statue) for (const i of words ? [0, 1.5] : [0, 1, 2]) { // in Persian a snore is a word, and two of them are enough
    const f = v.calm ? 0.25 + 0.25 * i : (t * 0.3 + i / 3 + seed * 0.17) % 1; ctx.globalAlpha = Math.min(1, 5 * f, 3 * (1 - f)); drawText(ctx, 'z', img.z[0] + f * 30 + Math.sin(f * 7 + seed) * 5, img.z[1] - f * 62, (24 + 22 * f) * (words ? 0.72 : 1), { weight: 0.18, color: v.which === 'tonight' ? '#fff3c4' : INK, seed: Math.ceil(i) }); }
  else if (seed % 3 === 0 || s.rank < 4) pigeon(ctx, p, img.z[0] - 30, img.z[1] + 34, t + seed, v.calm);
  ctx.restore(); ctx.globalAlpha = 1;
  if (bed) { ctx.save(); const side = bed === 1 ? -1 : 1; drawCrew(p, { n: bed, lang: v.lang, x: x + side * (wide * z + (bed === 1 ? 2 : 20) * u), y: y + 1, h: 46 * u, mood: 'proud', t, seed: bed }); ctx.restore(); }
  if (bed === 1) { const px = x + wide * z + 26 * u; ctx.save(); ctx.translate(px, y); ctx.scale(k, k); p.amp = 0.4; p.begin(4); p.halo = 0; drawPreben(p, 4.3, t, v.calm); ctx.restore(); const s = note(v, v.say(v.which === 'week' ? 'polish' : 'mine'), 17 * u, 110 * u, 'say', u); put(ctx, s, px - s.w * 0.5, y - 158 * k - s.h); }
}
/** Nobody is out, or nobody answers. Then it is his again, and he is pleased. */
function alone(ctx: Ctx, p: Pen, v: StreetView, u: number, cm: number): void {
  const x = v.w * 0.62 - v.scroll, k = cm * 0.82, o = { key: 1, id: 'hammock' as const, x: 0, w: 2.4, lo: 1.05, hi: 5, t: v.calm ? 0.4 : v.t, act: 0 }; ctx.save(); ctx.translate(x - 120 * k, v.ground); ctx.scale(k, k); p.halo = 1.6; p.paper = '#fff'; p.begin(12); drawObstacle(p, o, env(o.t, v.calm)); p.halo = 0; p.begin(12); drawObstacle(p, o, env(o.t, v.calm)); ctx.restore();
  for (const i of v.lang === 'fa' ? [0, 1.5] : [0, 1, 2]) { const f = v.calm ? 0.25 + 0.25 * i : (v.t * 0.3 + i / 3) % 1; ctx.globalAlpha = Math.min(1, 5 * f, 3 * (1 - f)); drawText(ctx, 'z', x - 44 * u + f * 24, v.ground - 1.62 * 100 * cm - f * 46, (17 + 13 * f) * (v.lang === 'fa' ? 0.72 : 1), { weight: 0.18, color: '#fff3c4', seed: Math.ceil(i) }); ctx.globalAlpha = 1; }
}
/** Chalk, drawn round him twice. */
function ring(p: Pen, x: number, y: number, rx: number, ry: number, u: number): void {
  const at = (grow: number, from: number): number[] => { const q: number[] = []; for (let i = 0; i <= 40; i++) { const a = from + (i / 40) * Math.PI * 2.12, k = 1 + 0.02 * Math.sin(a * 3 + grow); q.push(x + Math.cos(a) * (rx + grow) * k, y + Math.sin(a) * (ry + grow) * k); } return q; };
  p.halo = 0; p.amp = 0.8; p.begin(5); p.line({ closed: false, p: at(3 * u, -2) }, 9 * u, 'rgba(43,34,68,.35)', 0.9); p.begin(5); p.line({ closed: false, p: at(3 * u, -2) }, 4.4 * u, '#fff', 0.8); p.begin(9); p.line({ closed: false, p: at(8 * u, -1.2) }, 2.6 * u, '#fff', 0.6); p.amp = 0;
}
/** The night has eaten so much of the moon. It is a round one when the night begins; and the moon does not like it. */
function bite(ctx: Ctx, p: Pen, v: StreetView): void {
  const top = v.ground, r = v.w * 0.235, x = v.w * 0.6 + Math.sin((v.calm ? 0 : v.t) * 0.5) * 7, y = lerp(moonTop, top, 0.47), gone = 1 - v.left; if (gone < 0.02) return;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.clip(); const R = r * 1.35, X = x + r + R - gone * (r * 2 - 5), edge: number[][] = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.62 + 0.76 * (i / 14)), k = i % 2 ? 1 : 0.965; edge.push([X + Math.cos(a) * R * k, y + Math.sin(a) * R * k]); }
  p.begin(3); const night = spline([...edge, [x + r * 2, y - r * 2, 1], [x + r * 2, y + r * 2, 1]], true); p.fill(night, '#24308a'); p.scrib(night, '#33429f', 3.4, 15, -0.7, 0); p.line(spline(edge, false), 3 * (v.w / 390), INK, 0.7); ctx.restore();
  ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(255,243,196,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore();
}
let moonTop = 46;
export const setTop = (safeTop: number): void => { moonTop = safeTop + 46; };
/** Seven socks, one for each night, and the further he got the longer it is. */
function socks(ctx: Ctx, p: Pen, v: StreetView, u: number): void {
  const y0 = v.top + 34 * u, n = 7, L = v.lang === 'fa', best = Math.max(60, ...v.nights!.map(m => m ?? 0)), room = Math.min(v.ground * 0.3, 150 * u), at = (i: number): number => v.w * ((i + 0.5) / n), sag = (x: number): number => 10 * u * 4 * (x / v.w) * (1 - x / v.w);
  p.begin(2); p.line({ closed: false, p: Array.from({ length: 26 }, (_, i) => (i % 2 ? y0 + sag(v.w * (i - 1) / 24) : v.w * i / 24)) }, 2.6 * u);
  for (let i = 0; i < n; i++) {
    const x = at(i), y = y0 + sag(x), m = v.nights![i], sway = v.calm ? 0 : Math.sin(v.t * 1.6 + i) * 0.05, col = [HC.green, '#f5222d', '#2742e8', '#ff7a00', '#7a2fe0', '#12a5a0', '#ff5fa2'][i]!; ctx.save(); ctx.translate(x, y); ctx.rotate(sway); p.begin(20 + i);
    if (m) { const l = lerp(34, 34 + room * 0.62, m / best) * u, w = 11 * u; const sock = spline([[-w, 0, 1], [w, 0, 1], [w, l * 0.6], [w + 1, l - 13 * u], [w + 15 * u, l - 4 * u], [w + 13 * u, l + 8 * u], [0, l + 9 * u], [-w - 1, l], [-w, l * 0.5]], true); p.fill(moved(sock, 3, 4), 'rgba(23,19,31,.2)'); p.shape(sock, '#fff', 2.3 * u); for (let q = 8 * u; q < l - 12 * u; q += 11 * u) p.line({ closed: false, p: [-w + 1, q, 0, q + 1, w - 1, q] }, 3.6 * u, col); const s = digits(v.lang, Math.floor(m)); drawText(ctx, s, 0, l + 26 * u, 15 * u, { weight: 0.17, align: 'center', color: INK, halo: '#fff' }); }
    else if (i === v.today) { ctx.setLineDash([5, 5]); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-9 * u, 4, 18 * u, 40 * u); ctx.setLineDash([]); drawText(ctx, L ? '؟' : '?', 0, 32 * u, 22 * u, { align: 'center', weight: 0.16, color: INK }); } // tonight's is still on his foot
    p.shape(poly([-3.4 * u, -9 * u, 3.4 * u, -9 * u, 4 * u, 8 * u, -4 * u, 8 * u]), '#ffcc00', 1.6 * u); drawText(ctx, [...v.days!][i]!, 0, -13 * u, 17 * u, { weight: i === v.today ? 0.2 : 0.13, align: 'center', color: i === v.today ? '#a80a1c' : INK, halo: '#fff' }); ctx.restore();
  }
}
function gate(ctx: Ctx, p: Pen, x: number, y: number, k: number): void { // his own garden gate, as he left it
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); p.begin(6); p.paper = '#fff';
  p.shape(S('-46,0! -44,-104! -28,-104! -26,0! z'), '#cf3a26', 4.2); p.shape(S('-50,-104! -36,-122! -22,-104! z'), '#24406e', 4.2);
  for (const i of [0, 1, 2]) p.shape(moved(S('-7,-6! -7,-74! 0,-86! 7,-76! 7,-8! z'), 6 + i * 20, 3 + i * 5), '#fff', 3.4); p.line({ closed: false, p: [-24, -58, 20, -52, 58, -46] }, 5); p.line({ closed: false, p: [-24, -22, 20, -14, 58, -8] }, 5);
  p.shape(poly([-45, -88, -29, -88, -29, -68, -45, -68]), '#fdfdf8', 2.4); drawText(ctx, '7', -37, -71, 20, { align: 'center', weight: 0.17 }); ctx.restore();
}
/** Nobody for so many metres: a lamp that has nobody to look at. Or so many people that only their hats can be seen, over the wall. */
function between(ctx: Ctx, p: Pen, v: StreetView, b: Between, x: number, u: number, cm: number): void {
  if (b.more) { const n = Math.min(5, b.more), hx = b.metres ? x - 62 * u : x; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, v.w, v.ground - 0.93 * cm * 100); ctx.clip(); for (let i = 0; i < n; i++) { const up = v.calm ? 0 : Math.sin(v.t * 1.1 + i * 1.9 + b.x) * 3; ctx.save(); ctx.translate(hx + (i - (n - 1) / 2) * 25 * u, v.ground - 0.93 * cm * 100 - (8 + 5 * (i % 2)) * u + up); ctx.scale(cm, cm); p.begin(i + 11); drawHat(p, 0, 0, 0.12 * Math.sin(i * 2.3), 4.3, i % 2 ? 0.6 : -0.6); ctx.restore(); } ctx.restore(); const q = note(v, v.say('more', b.more), 17 * u, 108 * u, 'pencil', u); put(ctx, q, hx - q.w / 2, v.ground + 14 * u); }
  if (!b.metres) return; const lx = b.more ? x + 52 * u : x, on = v.calm || hash(Math.floor(v.t * 7), Math.round(b.x)) > (Math.sin(v.t * 0.8 + b.x) > 0.55 ? 0.6 : 0.06), night = v.which === 'tonight'; ctx.save(); ctx.translate(lx - 56 * cm, v.ground); ctx.scale(cm, cm);
  if (night && on) { ctx.globalAlpha = 0.2; ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.moveTo(30, -260); ctx.lineTo(96, -260); ctx.lineTo(150, 0); ctx.lineTo(-34, 0); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
  p.begin(31); p.halo = 1.6; p.paper = '#fff'; const o = { key: 1, id: 'lamp' as const, x: 0, w: 0.6, lo: 2.6, hi: 9, t: 0.4, act: 0 }; drawObstacle(p, o, env(0.4, true)); p.halo = 0; p.begin(31); drawObstacle(p, o, env(0.4, true)); if (night && !on) { p.fill(moved(S('-26,20 0,16 26,20 20,27 -20,27 z'), 62, -287, 0.25), '#5b5f86'); } ctx.restore();
  const q = note(v, v.say('nobodyFor', b.metres), 18 * u, 128 * u, 'pencil', u); put(ctx, q, lx - q.w / 2, v.ground + 14 * u);
}
/** A cat goes from one to the next, and sits on whom it likes. */
function catAt(v: StreetView, shown: readonly Placed[]): { x: number; row: 0 | 1; o: Parameters<typeof cat>[1] } | undefined {
  const all = shown.filter(q => !q.bed); if (!all.length) return undefined; const LONG = 8, n = Math.floor(v.t / LONG), f = v.t - n * LONG, pick = (i: number): Placed => all[Math.floor(hash(i, 77) * all.length)]!, a = pick(n - 1), b = pick(n), base = { key: 2, id: 'cat' as const, x: 0, w: 0.5, lo: 0, hi: 0.25, t: v.t, act: 0 }, side = (q: Placed): number => q.x + q.half * 0.55;
  if (v.calm || a === b) return { x: side(v.calm ? all[0]! : b), row: (v.calm ? all[0]! : b).row, o: base }; const run = clamp(f / 1.5), x = lerp(side(a), side(b), run); // it only ever runs to the right; to the left it walks backwards out of the picture and comes round again
  if (side(b) < side(a)) return f < 0.8 ? { x: side(a) + f * 620, row: a.row, o: { ...base, off: 0.2 + f } } : f < 2 ? undefined : { x: side(b), row: b.row, o: f < 5 ? { ...base, sat: f - 2 } : base };
  return run < 1 ? { x, row: b.row, o: { ...base, off: 0.2 + f } } : { x, row: b.row, o: f < 4.5 ? { ...base, sat: f - 1.5 } : base };
}
function pigeon(ctx: Ctx, p: Pen, x: number, y: number, t: number, calm: boolean): void {
  const nod = calm ? 0 : Math.max(0, Math.sin(t * 2.3)) * 3; ctx.save(); ctx.translate(x, y); p.begin(5); p.shape(spline([[-15, -6], [-4, -13], [9, -10], [11, -2], [0, 1], [-12, -2], [-21, -3, 1]], true), '#8d93a6', 3); p.shape(circle(10 + nod, -15 + nod * 0.6, 5.4), '#6f7596', 2.8); p.fill(circle(11.5 + nod, -16 + nod * 0.6, 1.4), '#fff'); p.line({ closed: false, p: [15 + nod, -14, 18 + nod, -13, 20 + nod, -12.6] }, 2.4, '#ff7a00'); p.line({ closed: false, p: [-1, 1, -1, 4, -1, 7] }, 2, '#ff7a00'); p.line({ closed: false, p: [4, 1, 4, 4, 4, 7] }, 2, '#ff7a00'); ctx.restore();
}
/** The whole street in one line: everybody is a dot, he is the ring, and the hat says where we are. */
function slider(ctx: Ctx, p: Pen, v: StreetView, s: { x: number; y: number; w: number }, u: number): void {
  const at = (x: number): number => s.x + s.w * clamp(x / v.along.wide); p.amp = 0; p.begin(8); p.line({ closed: false, p: Array.from({ length: 22 }, (_, i) => (i % 2 ? s.y + ((i >> 1) % 2 ? 0.8 : -0.6) : s.x + s.w * i / 20)) }, 7 * u, 'rgba(43,34,68,.34)', 0.9); p.begin(8); p.line({ closed: false, p: Array.from({ length: 22 }, (_, i) => (i % 2 ? s.y + ((i >> 1) % 2 ? 0.8 : -0.6) : s.x + s.w * i / 20)) }, 3 * u, '#fff', 0.9);
  for (const q of v.along.people) { const mine = q.s.id === v.me; if (mine) continue; ctx.fillStyle = q.bed ? '#ff5b04' : HC.pink; ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(at(q.x), s.y, (q.bed ? 4 : 2.7) * u, 0, 7); ctx.fill(); ctx.stroke(); }
  const me = v.along.people.find(q => q.s.id === v.me); if (me) { ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(at(me.x), s.y, 5 * u, 0, 7); ctx.fill(); ctx.stroke(); }
  const x = at(v.scroll + v.w / 2); ctx.save(); ctx.translate(x, s.y - 7 * u); ctx.scale(0.66 * u, 0.66 * u); p.begin(3); p.halo = 2; p.paper = '#fff'; drawHat(p, 0, 0, 0.1, 4); p.halo = 0; p.begin(3); drawHat(p, 0, 0, 0.1, 4); ctx.restore();
}
/** Whom a finger has found: the nearest one under it, the nearer row first. */
export function whoIsAt(v: StreetView, x: number, y: number): Placed | undefined {
  const u = clamp(v.w / 390, 0.86, 1.12), { front } = rowsOf(v.h, v.ground, v.safeBottom), cm = ppmOf(v.w) / 100; let best: Placed | undefined, d = 1e9;
  for (const q of v.along.people) { const X = q.x - v.scroll, y0 = v.ground + (q.row ? front : 0), s = q.bed ? BEDS[q.bed] : sceneOf(lookOf(q.s, v.which)), high = Math.min(s.t * cm, 230 * u) + (v.which === 'ever' ? 70 * u : 0), r = Math.max(q.half, 40 * u); if (Math.abs(x - X) > r || y < y0 - high - 10 || y > y0 + 50 * u) continue; const e = Math.abs(x - X) + (q.row ? 0 : 20); if (e < d) { d = e; best = q; } }
  return best;
}
