// The LOST poster (docs/V11.md B): the paper, the wall it hangs on, and the picture in its frame. 360 x 450 units; what it says is decided in src/content/lost.ts.
// An evening that hardly ever comes has a poster that hardly ever hangs: LOOKS.
import type { GameView, Lang, PlaceId, TonightId } from '../contract';
import type { Box, Shot } from '../app/moments';
import { createArt } from './index';
import { drawText, glyph, isPersianText, layout, needsPersian, type TextOpts } from './lettering';
import { circle, clamp, type Ctx, hash, Pen, poly, moved, spline } from './pen';
import { BIRO, GRID, INK, PAPER, RED } from './places';
import { PAVEMENT } from './sheet';
import { tape } from './small';

type Tr = (key: string, vars?: Record<string, string | number>) => string;
/** What is written on it, from top to bottom. */
export interface Words { title: string; lines: readonly string[]; found: string; strip: string; note?: string }
export interface Sheet extends Words { seed: number; place: PlaceId; night: number; tonight?: TonightId; undrawn?: string } // undrawn: the artist has gone to bed, and this is what stands where he fell

export const SIZE = { w: 360, h: 450 }; // units
const LEFT = 24, WIDE = 312, MID = LEFT + WIDE / 2;

interface Paper { sheet: string; ink: string; red: string; line: string; shadow: string }
const PLAIN: Paper = { sheet: '#fdf7e6', ink: INK, red: RED, line: INK, shadow: 'rgba(23,19,31,.34)' };
const papers: Partial<Record<TonightId, Partial<Paper>>> = {
  dark: { sheet: '#1d1730', ink: '#fff3d6', red: '#ff9a9a', line: '#8f86ad', shadow: 'rgba(0,0,0,.5)' }, bed: { sheet: PAPER, line: '#8a90a0', ink: '#4a4d58' }, tidy: { sheet: '#ffffff' }, moon: { sheet: '#fff6cf' }, hush: { sheet: '#f1ecfa' }, laundry: { sheet: '#ffffff' },
};
export const paperOf = (s: Pick<Sheet, 'tonight' | 'place'>): Paper => ({ ...PLAIN, ...(s.place === 4 && !s.tonight ? { sheet: '#fff6d2', line: BIRO, ink: '#101a50' } : {}), ...(s.tonight && papers[s.tonight]) });

/** Where things stand. On the evening he turned round the sheet was filled in from the other end. */
interface Plan { title: [y: number, size: number]; pic: [y: number, h: number]; name: [y: number, size: number]; lines: number; found: number; cut: number; strips: 1 | -1 }
const PLAN: Plan = { title: [79, 65], pic: [89, 140], name: [263, 35], lines: 290, found: 351, cut: 364, strips: 1 };
export const planOf = (tonight?: TonightId): Plan => tonight === 'turned' ? { title: [424, 66], pic: [230, 131], name: [212, 36], lines: 136, found: 111, cut: 88, strips: -1 }
  : tonight === 'moon' ? { ...PLAN, title: [72, 60], pic: [82, 148], name: [263, 34], lines: 287, found: 348 } : tonight === 'hush' ? { ...PLAN, title: [66, 42], pic: [84, 139] } : PLAN;
/** Where the name goes; y is the line it stands on. */
export const nameBox = (tonight?: TonightId): { x: number; y: number; w: number; h: number } => ({ x: LEFT + 20, y: planOf(tonight).name[0], w: WIDE - 40, h: 49 });
export const upsideDown = (tonight?: TonightId): boolean => tonight === 'other';
export const tiltOf = (seed: number, tonight?: TonightId): number => tonight === 'tidy' ? 0 : tonight === 'hurry' ? 0.05 : (hash(seed, 1) < 0.5 ? -1 : 1) * (0.012 + 0.012 * hash(seed, 2));

/** Never wider than its place: a long line is written a little smaller. */
function fit(text: string, size: number, wide: number, o: TextOpts): number { const w = layout(text, size, o).width; return w > wide ? size * wide / w : size; }
/** The red line, which is what people laugh at: it may use nearly all of the paper. redSize: how big will this be written? Persian letters are narrow and tall, and can be read when they are smaller. */
const RED_LINE = { size: 18.4, wide: WIDE - 16 }, redFull = (text: string): number => (needsPersian(text) ? 17 : RED_LINE.size);
export const redSize = (text: string): number => fit(text, redFull(text), RED_LINE.wide, { weight: 0.13 });
export const readable = (text: string): number => (needsPersian(text) ? 13.4 : 14.6);
export function write(ctx: Ctx, text: string, y: number, size: number, o: TextOpts, wide = WIDE - 32, x = MID): number { const s = fit(text, size, wide, o); drawText(ctx, text, x, y, s, { align: 'center', drunk: 0.7, ...o }); return s; }

// ---------- the name ----------
/** Can the hand write all of it? Letters that only have a stand-in do not count: nobody likes to be called something else. */
export const canWrite = (name: string): boolean => [...name].every((c) => c === ' ' || c === '\u200c' || isPersianText(c) || !!glyph(c, true));
const PLAINER = "'Chalkboard SE', 'Comic Sans MS', 'Comic Neue', 'Coming Soon', casual, 'Marker Felt', cursive, sans-serif"; // whatever a phone has that looks as if somebody wrote it
/** Somebody has scribbled beside it, if the name leaves room for that. */
function scribble(ctx: Ctx, s: Sheet, name: number): void {
  const P = paperOf(s), y = planOf(s.tonight).name[0]; if (!s.note || name > WIDE - 190) return;
  const o: TextOpts = { weight: 0.11, color: P.ink === INK ? BIRO : P.ink, seed: 9, align: 'center', maxWidth: 74, lineHeight: 0.98 }, { lines } = layout(s.note, 13.5, o);
  ctx.save(); ctx.translate(LEFT + WIDE - 49, y - 13); ctx.rotate(-0.13); drawText(ctx, s.note, 0, 4 - (lines.length - 1) * 7, 13.5, o); ctx.restore();
}
/** Writes the name, and says how wide it is and where each letter ends, for whoever is still typing. An Å is a storey higher than an A, so it is written smaller. */
export function writeName(ctx: Ctx, name: string, s: Sheet): { size: number; upTo(n: number): number } {
  const joined = needsPersian(name), at = planOf(s.tonight).name, y = at[0] - (joined ? 5 : 0), big = at[1] * (joined ? 0.9 : /\p{Lu}\p{M}/u.test(name.normalize('NFD')) ? 0.82 : 1), color = paperOf(s).ink, wide = WIDE - 40;
  if (canWrite(name)) {
    const o: TextOpts = { weight: 0.155, color, seed: s.seed % 97 + 1, drunk: s.tonight === 'tidy' ? 0 : 0.8 }, size = fit(name, big, wide, o); if (name.trim()) drawText(ctx, name, MID, y, size, { ...o, align: 'center' }); scribble(ctx, s, layout(name, size, o).width);
    return { size, upTo: (n) => layout(name.slice(0, n), size, o).width };
  }
  ctx.save(); ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; const font = (q: number): void => { ctx.font = `700 ${q}px ${PLAINER}`; }; font(big * 0.92);
  const size = big * 0.92 * Math.min(1, wide / ctx.measureText(name).width); font(size); ctx.fillText(name, MID, y); const long = ctx.measureText(name).width; ctx.restore(); scribble(ctx, s, long);
  return { size, upTo: (n) => { ctx.save(); font(size); const w = ctx.measureText(name.slice(0, n)).width; ctx.restore(); return w; } };
}

// ---------- the wall ----------
const WALLS: Record<PlaceId, [base: string, stripe: string, dark: string]> = { 1: ['#c9301f', '#dd5442', '#8f1d12'], 2: ['#17766f', '#3a8f86', '#0c4a47'], 3: ['#65308f', '#8450ab', '#3b1760'], 4: [PAPER, PAPER, '#8fa9e6'], 5: ['#f3a47c', '#f8bd97', '#c97750'] };
const EVES: Partial<Record<TonightId, [string, string, string]>> = { dark: ['#0b0817', '#14102a', '#2a2244'], moon: ['#1d2a78', '#2d3b92', '#111a52'], snow: ['#6f9fc4', '#86b2d3', '#4c7da3'], other: ['#1f7fd0', '#4497de', '#125592'], laundry: ['#8fd3f0', '#b4e4f8', '#5aa9cc'], bins: ['#12857f', '#2b9a92', '#0a5450'], bed: [PAPER, PAPER, '#c3c8d2'], tidy: ['#c9beb0', '#c9beb0', '#a99a8c'], birthday: ['#ff5fa2', '#ff85b9', '#c93577'], hush: ['#2a1c4f', '#382a63', '#170d33'], morning: ['#f3a47c', '#f8bd97', '#c97750'], swapped: ['#ff8ab3', '#ffa5c6', '#e8427c'] };

const coloursOf = (s: Pick<Sheet, 'tonight' | 'place'>): [string, string, string] => (s.tonight && EVES[s.tonight]) ?? WALLS[s.place];
export const wallOf = (s: Pick<Sheet, 'tonight' | 'place'>): string => coloursOf(s)[0];
function wall(ctx: Ctx, p: Pen, s: Sheet): void {
  const { w, h } = SIZE, all = poly([-20, -20, w + 20, -20, w + 20, h + 20, -20, h + 20]), eve = s.tonight, bricks = eve ? !(eve in EVES) || eve === 'dark' || eve === 'moon' || eve === 'snow' : s.place !== 4;
  const [base, stripe, dark] = coloursOf(s); ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  const squares = (): void => { ctx.fillStyle = GRID; ctx.globalAlpha = 0.75; for (let i = 0; i < 36; i++) { ctx.fillRect(i * 13 + 4, 0, 0.8, h); ctx.fillRect(0, i * 13 + 5, w, 0.8); } ctx.globalAlpha = 1; };
  if (base === PAPER) { squares(); if (eve !== 'bed') { p.begin(3); for (const [x, y] of [[2, 40], [346, 210], [4, 330]] as const) p.line(spline([[x, y], [x + 9, y + 18], [x - 4, y + 34], [x + 8, y + 52]], false), 1.6, BIRO); p.line({ closed: false, p: [15, -5, 15.6, 220, 15, 460] }, 1.2, '#e2566b'); } return; }
  p.begin(5); if (eve !== 'tidy') p.scrib(all, stripe, 8.5, 24, 1.98, 12);
  if (bricks) for (let j = 0; j < 21; j++) for (let i = -1; i < 8; i++) { const x = i * 52 + (j % 2 ? 26 : 0), y = j * 22, k = hash(i + 9, j, s.seed % 7); if (k > 0.34) continue; p.begin(i * 31 + j); p.line(poly([x + 3, y + 3 + 2 * k, x + 47, y + 2, x + 48, y + 19, x + 2 + 3 * k, y + 20]), 1.3, dark); }
  else if (eve === 'bins') { for (const x of [146, 214]) { p.begin(x); p.shape(circle(x, 15, 17, 15), '#fff', 2.4); p.fill(circle(x + 3, 11, 5.4), INK); } // it hangs on one of them, and that one is reading along
 for (const x of [70, 290]) { p.begin(x); p.line({ closed: false, p: [x, 30, x + 2, 240, x, 460] }, 3, dark); } }
  else if (eve !== 'laundry' && eve !== 'morning') for (let i = 0; i < 26; i++) { p.begin(i); const x = hash(i, 1, s.seed) * w, y = hash(i, 2, s.seed) * h; p.line({ closed: false, p: [x, y, x + 9, y - 1, x + 20 + 14 * hash(i, 3), y + 1] }, 1.3, dark); }
}

// ---------- the paper ----------
function strips(ctx: Ctx, p: Pen, s: Sheet, L: Plan, P: Paper, shade: boolean): void {
  const n = 9, w = WIDE / n, gone = s.tonight === 'tidy' ? -1 : 1 + Math.floor(hash(s.seed, 5) * 7), len = 60 * L.strips;
  for (let i = 0; i < n; i++) {
    if (i === gone) continue; const x = LEFT + i * w, neat = s.tonight === 'tidy', k = neat ? 0 : hash(s.seed, i, 7) - 0.5, y = L.cut, e = len + k * 6, q = poly([x + 0.4, y, x + w - 0.4, y, x + w - 0.6 + k * 3, y + e, x + 0.8 + k * 3, y + e + k * 2.4]); p.begin(i + 40);
    if (shade) { p.fill(moved(q, 4, 5), P.shadow); continue; }
    p.fill(q, P.sheet); p.line(poly([x + 0.4, y, x + 0.8 + k * 3, y + e, x + w - 0.6 + k * 3, y + e, x + w - 0.4, y], false), 1.9, P.line);
    ctx.save(); ctx.translate(x + w / 2 + k * 2, y + e / 2); ctx.rotate(-Math.PI / 2 * L.strips); const o: TextOpts = { weight: 0.13, color: P.ink, seed: i + 1, drunk: neat ? 0 : 0.8, align: 'center' }; drawText(ctx, s.strip, 0, 5.4, fit(s.strip, s.strip.length < 3 ? 22 : 16, 50, o), o); ctx.restore();
  }
}

function sheet(ctx: Ctx, p: Pen, s: Sheet): void {
  const L = planOf(s.tonight), P = paperOf(s), eve = s.tonight, neat = eve === 'tidy', top = L.strips > 0 ? 18 : L.cut, end = L.strips > 0 ? L.cut : 434, body = poly([LEFT, top, LEFT + WIDE, top + (neat ? 0 : 1.5), LEFT + WIDE + (neat ? 0 : 1), end, LEFT, end]);
  p.begin(11); p.fill(moved(body, 4, 5), P.shadow); strips(ctx, p, s, L, P, true); p.fill(body, P.sheet); strips(ctx, p, s, L, P, false);
  p.begin(12); p.line(L.strips > 0 ? poly([LEFT, end, LEFT, top, LEFT + WIDE, top + (neat ? 0 : 1.5), LEFT + WIDE + (neat ? 0 : 1), end], false) : poly([LEFT, top, LEFT, end, LEFT + WIDE, end, LEFT + WIDE, top], false), 2.3, P.line);
  ctx.strokeStyle = P.line; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(LEFT + 2, L.cut); ctx.lineTo(LEFT + WIDE - 2, L.cut); ctx.stroke(); ctx.setLineDash([]);
}

/** Hangs it up: everything but the picture, the name and what is scribbled beside it. */
export function drawSheet(ctx: Ctx, s: Sheet): void {
  const p = new Pen(ctx), L = planOf(s.tonight), P = paperOf(s), eve = s.tonight, neat = eve === 'tidy'; p.amp = neat ? 0 : 0.5; wall(ctx, p, s);
  ctx.save(); hang(ctx, s);
  if (s.night > 1 && !eve) { ctx.save(); ctx.translate(MID, 230); ctx.rotate(-0.1); ctx.translate(-MID, -230); p.begin(2); p.fill(poly([LEFT, 12, LEFT + WIDE, 14, LEFT + WIDE, 428, LEFT, 428]), '#e9d8a6'); p.line(poly([LEFT, 12, LEFT + WIDE, 14, LEFT + WIDE, 428, LEFT, 428]), 2, '#8f7a45'); ctx.restore(); } // yesterday's
  sheet(ctx, p, s);
  const o: TextOpts = { color: P.ink, weight: 0.125, drunk: neat ? 0 : 0.7, seed: s.seed % 89 };
  const joined = needsPersian(s.title); // tall hats and low tails
  const long = s.title.length > 4 && !joined; // six fat letters that all lean: N and E of SAVNET were one blob. A long word gets air between its letters, and staggers less
  write(ctx, s.title, L.title[0] - (joined ? 13 * L.title[1] / 65 : 0), L.title[1] * (joined ? 0.65 : long ? 0.94 : 1), { color: eve === 'hush' ? P.ink : P.red, weight: eve === 'hush' ? 0.12 : long ? 0.165 : 0.19, seed: s.seed % 13 + 1, drunk: neat ? 0 : long ? 0.7 : 1, spread: long ? 3 : 0 }, WIDE - 40);
  if (eve === 'snow') for (let i = 0; i < 40; i++) { p.begin(i); p.fill(circle(hash(i, 1) * SIZE.w, 40 + hash(i, 2) * (SIZE.h - 50), 1.6 + 2 * hash(i, 3)), i % 2 ? '#fff' : '#dfeaf2'); } // behind the writing
  frame(ctx, p, s, L, P);
  // Persian has hats and tails: a line needs a line and a third (docs/PERSIAN.md). Three of them and the red one are written smaller and further apart, and begin lower, clear of the dashed line under the name
  const fa = s.lines.some(needsPersian), three = s.lines.filter(Boolean).length > 2, size = eve === 'hush' ? 15.5 : fa ? (three ? 15.6 : 16.6) : 17.8, pitch = fa ? (three ? 20 : 22.4) : 19.2, down = !fa ? 0 : L.strips > 0 ? 2.5 : -2;
  s.lines.forEach((t, i) => write(ctx, t, L.lines + down + i * pitch, size, { ...o, drunk: fa ? Math.min(o.drunk!, 0.4) : o.drunk, seed: o.seed! + i * 7 }));
  write(ctx, s.found, L.found + (down > 0 ? 1.5 : 0), redFull(s.found), { ...o, color: P.red, weight: 0.13, drunk: fa ? Math.min(o.drunk!, 0.4) : o.drunk }, RED_LINE.wide);
  extras(ctx, p, s, L, P); ctx.restore(); lastly(ctx, p, s);
}
/** The whole paper hangs a little crooked, and once in a while it hangs on its head. */
export function hang(ctx: Ctx, s: Pick<Sheet, 'seed' | 'tonight'>): void { ctx.translate(SIZE.w / 2, SIZE.h / 2); ctx.rotate(tiltOf(s.seed, s.tonight) + (upsideDown(s.tonight) ? Math.PI : 0)); ctx.translate(-SIZE.w / 2, -SIZE.h / 2); }

function frame(ctx: Ctx, p: Pen, s: Sheet, L: Plan, P: Paper, picture?: CanvasImageSource): void {
  const [y, h] = L.pic, w = WIDE - 36, r = s.tonight === 'tidy' ? 0 : (hash(s.seed, 3) - 0.5) * 0.02; ctx.save(); ctx.translate(MID, y + h / 2); ctx.rotate(r); ctx.translate(-w / 2, -h / 2);
  if (picture) ctx.drawImage(picture, 0, 0, w, h); else { p.fill(poly([0, 0, w, 0, w, h, 0, h]), s.tonight === 'dark' ? '#0b0817' : PAPER); if (s.undrawn) undrawn(ctx, p, s, w, h); }
  if (s.tonight === 'dark' && picture) for (const [r, a] of [[64, 0.6], [82, 0.55]] as const) { ctx.globalAlpha = a; ctx.fillStyle = '#0b0817'; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.moveTo(w * 0.33 + r, h * 0.62); ctx.arc(w * 0.33, h * 0.62, r, 0, 7, true); ctx.fill('evenodd'); ctx.globalAlpha = 1; } // so much is seen by the light of one candle
  p.begin(21); p.line(poly([0, 0, w, 0.6, w - 0.4, h, 0.5, h - 0.4]), 2.5, P.line); ctx.restore();
}
/** Puts the picture into the empty frame of a sheet that hangs already. */
export function hangPicture(ctx: Ctx, s: Sheet, picture: CanvasImageSource): void { const p = new Pen(ctx); p.amp = s.tonight === 'tidy' ? 0 : 0.5; ctx.save(); hang(ctx, s); frame(ctx, p, s, planOf(s.tonight), paperOf(s), picture); ctx.restore(); }
export const frameOf = (tonight?: TonightId): [w: number, h: number] => [WIDE - 36, planOf(tonight).pic[1]];
/** He could not be bothered: he has written what it is. */
function undrawn(ctx: Ctx, p: Pen, s: Sheet, w: number, h: number): void {
  const grey = '#5a5e6a', dash = (x: number, y: number, a: number, b: number): void => { ctx.strokeStyle = grey; ctx.lineWidth = 1.7; ctx.setLineDash([7, 5]); ctx.strokeRect(x, y, a, b); ctx.setLineDash([]); }; p.begin(4); p.line({ closed: false, p: [6, h - 17, w * 0.5, h - 18, w - 6, h - 16] }, 2.4, grey);
  dash(w * 0.6, h - 17 - 74, 82, 74); write(ctx, s.undrawn!, h - 17 - 25, 36, { weight: 0.15, color: grey, seed: 3 }, 72, w * 0.6 + 41);
  const X = w * 0.32; p.line(circle(X, h - 44, 19, 26), 2.4, grey); p.line({ closed: false, p: [X - 13, h - 65, X - 1, h - 98, X + 12, h - 66] }, 2.4, grey); for (const e of [-7, 6]) p.line({ closed: false, p: [X + e - 3, h - 55, X + e + 3, h - 49] }, 2, grey); p.line({ closed: false, p: [X + 19, h - 44, X + 34, h - 50] }, 2.2, grey); p.line({ closed: false, p: [X - 6, h - 32, X + 5, h - 33] }, 2, grey);
  p.begin(9); p.line(moved(circle(0, 0, 58, 50), w * 0.6 + 41, h - 54), 3.6, RED); // the line gets longer and longer, and that was that
  p.line(spline([[X + 34, h - 50], [w * 0.52, h - 108], [w * 0.8, h - 118], [w - 14, h - 60], [w - 6, h + 6]], false), 1.6, '#8a90a0');
}

// ---------- what else is on it ----------
function extras(ctx: Ctx, p: Pen, s: Sheet, L: Plan, P: Paper): void {
  const eve = s.tonight; p.halo = 0;
  if (eve === 'glasswater') for (const [x, y, r] of [[296, 60, 27], [303, 71, 26]] as const) { ctx.globalAlpha = 0.3; p.begin(r); p.line(circle(x, y, r), 5, '#3aa0d8'); ctx.globalAlpha = 1; } // somebody put a glass on it
  if (eve === 'ducks') for (let i = 0; i < 7; i++) { const x = LEFT + 6 + (i % 2) * 5, y = 234 - i * 25; p.begin(i); for (const a of [-0.5, 0, 0.5]) p.line({ closed: false, p: [x, y, x + 3 * Math.sin(a * 1.6), y - 4, x + 7 * Math.sin(a * 1.6), y - 7] }, 1.5, '#e07b00'); }
  if (eve === 'birthday') { const c = ['#ffd400', '#ff5fa2', '#12a5a0', '#7a4be0', '#ff7a00', '#2742e8']; p.line(spline([[LEFT - 20, 2], [MID - 80, 9], [MID, 3], [MID + 80, 9], [LEFT + WIDE + 20, 1]], false), 1.8, INK); for (let i = 0; i < 11; i++) { const x = LEFT + 8 + i * 29.5, y = 6 + 2.5 * Math.sin(i * 1.25 - 0.4); p.begin(i); p.shape(poly([x - 8, y, x + 9, y + 1, x + 1, y + 16]), c[i % 6]!, 1.5); } }
  else if (eve === 'laundry') { p.line({ closed: false, p: [-30, 13, 180, 21, 400, 10] }, 2.6, INK); for (const x of [50, 310]) { p.begin(x); p.shape(poly([x - 4.5, 3, x + 4.5, 3, x + 4, 33, x - 4, 33]), '#d9954e', 1.8); p.line({ closed: false, p: [x - 4, 19, x + 4, 18.5] }, 1.8, INK); } }
  else if (eve === 'digging') for (const [x, y, r] of [[40, 26, -0.6], [322, 24, 0.55]] as const) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); p.begin(x); p.fill(poly([-34, -9, 34, -8, 33, 9, -34, 8]), '#fff'); for (let i = 0; i < 4; i++) p.fill(poly([-32 + i * 18, -9, -22 + i * 18, -9, -28 + i * 18, 9, -38 + i * 18, 9]), RED); p.line(poly([-34, -9, 34, -8, 33, 9, -34, 8]), 1.5, INK); ctx.restore(); }
  else if (eve === 'tidy') for (const x of [40, 320]) { ctx.fillStyle = '#8b8f98'; ctx.fillRect(x - 6, 27, 12, 2.2); } // stapled, with a ruler
  else if (eve === 'hurry') tape(p, 318, 26, 0.5); else if (L.strips < 0) { tape(p, 40, 428, 0.55); tape(p, 322, 428, -0.5); } else { tape(p, 38, 26, -0.52); tape(p, 324, 25, 0.5); }
}
function lastly(ctx: Ctx, p: Pen, s: Sheet): void { // on top of paper and wall
  const eve = s.tonight, { h } = SIZE;
  if (eve === 'snow') { p.begin(4); const q: number[][] = [[-10, -10, 1]]; q.push([-10, 27], [30, 19], [62, 26], [96, 15], [150, 20], [200, 14], [262, 22], [300, 16], [334, 25], [372, 20], [372, -10, 1]); p.shape(spline(q, true), '#fff', 2.4); p.begin(8); p.shape(spline([[-10, h + 10, 1], [-10, h - 14], [60, h - 22], [130, h - 9], [230, h - 13], [310, h - 24], [372, h - 12], [372, h + 10, 1]], true), '#fff', 2.4); }
  if (eve === 'dark') { ctx.globalAlpha = 0.16; for (const r of [150, 96, 52]) { ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(322, 66, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; p.begin(3); p.shape(poly([314, 62, 330, 62, 331, 104, 313, 104]), '#fff3d6', 2, '#0b0817'); p.shape(spline([[322, 60, 1], [314, 48], [323, 28, 1], [331, 48]], true), '#ffb400', 2, '#0b0817'); }
}

// ---------- the picture ----------
/** Draws the moment with the game's own art, from closer by: the phone stays a phone, and we look at a part of it through a magnifying glass. */
// The moon hangs where the height of the phone puts it (src/art/eves.ts), so its phone is as high as it takes to have it look over his shoulder.
export function pictureOf({ view, box }: Pick<Shot, 'view' | 'box'>, w: number, h: number, lang: Lang, tr: Tr): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const [x0, , x1, y1] = widened(box, h / w);
  const wide = x1 - x0, moon = view.tonight === 'moon' && !view.hik.fall, street = Math.max(moon ? 4.4 : 5.6, wide), W = 390, ppm = W / street, H = moon ? (46 + ppm * (view.hik.y + 1.62) / 0.53) / PAVEMENT : Math.max(700, (y1 + 0.5) * ppm / PAVEMENT), camX = x0 - (street - wide) / 2, ground = Math.round(H * PAVEMENT), k = w / (wide * ppm);
  const ctx = c.getContext('2d', { alpha: false })!, art = createArt(), o = { w: W, h: H, safeTop: 0, safeBottom: 0, calm: false, lang, tr, photo: true }, blend = view.placeTo === undefined ? 0 : clamp((camX + street - view.placeTo) / street, 0, 1.1);
  const v: GameView = { ...view, slopeAt: () => 0, camX, streetW: street, placeBlend: blend }; art.resize(W, H, k);
  for (let i = 0; i < 2; i++) { ctx.setTransform(k, 0, 0, k, -(x0 - camX) * ppm * k, -(ground - y1 * ppm) * k); art.render(ctx, v, o); } // twice: some layers are prepared in the first drawing
  art.resize(1, 1, 1); return c; // an old phone has little room for pictures: give back what was only for this one
}
function widened([x0, y0, x1, y1]: Box, ratio: number): Box { if ((y1 - y0) / (x1 - x0) > ratio) { const more = (y1 - y0) / ratio - (x1 - x0); return [x0 - more / 2, y0, x1 + more / 2, y1]; } return [x0, y0, x1, y0 + (x1 - x0) * ratio]; }
