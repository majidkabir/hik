// Chalk on the pavement from his own earlier walks (version 1.3, src/core/chalk.ts): the furthest ever is a finishing line of squares straight across,
// the furthest of this sitting one thin stroke, and where the last walk ended he sits, drawn round as the police would do it, mug and all.
// White chalk is faint on a pale pavement, so every stroke lies on a smudge in the colour of the shadows of the place. Chalk does not boil: each is a picture made once.
// None of it lies across a hole: it moves to the nearer side. Once he has walked over one of his own, the red pencil ticks it off.
import type { GameView, PavementText } from '../contract';
import { type Cam, pens, sx } from './ground';
import { drawHik, mix, sit, stand } from './hik';
import { canvas, clamp, type Ctx, Pen, poly, Shelf } from './pen';
import { INK, type Look, PAL, RED } from './places';

interface Drawn { c: HTMLCanvasElement; x: number; y: number; w: number; h: number } // where its picture lies, from the point on the pavement line where the chalk is
const made = new Shelf<Drawn>(3e6);
export const clearChalk = (): void => made.clear();
const FLAT = 0.78, SLANT = 0.2; // he lies on the pavement: a little flatter, and leaning the way the slabs lean

/** A line across the pavement, leaning as the slabs do. squares: the finishing line. Units: pixels of a 390 wide page, times u. */
function line(squares: boolean, D: number, u: number, dpr: number, smudge: string, chalk: string): Drawn {
  const W = 56 * u, H = D * 0.8 + 8 * u, c = canvas(W * dpr, H * dpr), g = c.getContext('2d')!, p = new Pen(g), x0 = 40 * u, y0 = 5 * u, x1 = x0 - 22 * u, y1 = y0 + D * 0.775, len = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / len, dy = (y1 - y0) / len, nx = -dy, ny = dx;
  g.scale(dpr, dpr); p.amp = 0.9 * u; p.begin(60); const at = (s: number, o: number): [number, number] => [x0 + dx * s + nx * o, y0 + dy * s + ny * o], run = (o: number): { closed: boolean; p: number[] } => ({ closed: false, p: [...at(0, o), ...at(len * 0.33, o), ...at(len * 0.66, o), ...at(len, o)] });
  if (!squares) { if (smudge) p.line(run(0), 7.4 * u, smudge, 0.9); p.line(run(0), 3 * u, chalk, 0.9); return { c, x: -x0, y: -y0, w: W, h: H }; }
  const half = 7.5 * u, n = Math.max(6, Math.round(len / (10.5 * u))), cell = len / n;
  if (smudge) p.fill(poly([...at(-2 * u, -half - 3 * u), ...at(len + 2 * u, -half - 3 * u), ...at(len + 2 * u, half + 3 * u), ...at(-2 * u, half + 3 * u)]), smudge);
  for (let i = 0; i < n; i++) { const o = i % 2 ? 0 : -half; p.begin(61 + i); p.fill(poly([...at(i * cell, o), ...at((i + 1) * cell, o), ...at((i + 1) * cell, o + half), ...at(i * cell, o + half)]), chalk); } // every other square is chalk, the others are pavement
  p.begin(62); for (const o of [-half, half]) p.line(run(o), 2.2 * u, chalk, 0.9);
  return { c, x: -x0, y: -y0, w: W, h: H };
}
/** Himself, sitting: a ring round everything that he is, as wide as a stick of chalk, and the x that is his belly button. k: pixels for a centimetre. */
function outline(k: number, dpr: number, smudge: string, chalk: string): Drawn {
  const L = 62, T = 136, W = 144, H = 150, c = canvas(W * k * dpr, H * k * dpr), g = c.getContext('2d')!, p = new Pen(g), o = stand(); sit(o, 0, true); o.hat = [0, 0, 0.16]; o.face = 1;
  g.scale(k * dpr, k * dpr); g.translate(L, T); p.amp = 0; p.hx = p.hy = 0;
  const ring = (out: number, inn: number, col: string): void => { p.halo = out; p.paper = col; p.begin(80); drawHik(p, o, 4.6); g.globalCompositeOperation = 'destination-out'; p.halo = inn; p.begin(80); drawHik(p, o, 4.6); g.globalCompositeOperation = 'source-over'; };
  if (smudge) ring(11.5, 0.3, smudge); ring(7.8, 2, chalk);
  p.halo = 0; p.begin(81); for (const d of [1, -1]) { const l = { closed: false, p: [-10, -26 - 7 * d, -3, -26, 4, -26 + 7 * d] }; if (smudge) p.line(l, 7.5, smudge, 0.8); p.line(l, 3.8, chalk, 0.8); } // the x
  return { c, x: -L, y: -T, w: W, h: H };
}

/** Draws all of it. Returns how far each one has moved out of a hole, in pixels, for what is written beside it. holes: [left, right] in pixels. */
export function drawChalk(ctx: Ctx, p: Pen, c: Cam, v: GameView, gy: (x: number) => number, lookAt: (px: number) => number, holes: [number, number][]): Map<PavementText, number> {
  const moved = new Map<PavementText, number>(), u = c.w / 390, D = c.h - c.ground, k = c.ppm / 100, dark = pens.ink !== INK;
  for (const t of v.texts) {
    if (t.style !== 'record' && t.style !== 'last' && t.style !== 'sitting') continue; let X = sx(c, t.x); if (X < -110 * u || X > c.w + 90 * u) continue;
    const sits = t.style === 'last', [a, b] = sits ? [-62 * k - 36 * k * SLANT, 84 * k] : [-34 * u, 16 * u], hole = holes.find(([l, r]) => l < X + b && r > X + a); // what it covers, left and right of the spot
    if (hole) { const left = hole[0] - 3 * u - (X + b), right = hole[1] + 3 * u - (X + a), by = -left < right ? left : right; moved.set(t, by); X += by; }
    const look = lookAt(clamp(X, 0, c.w)) as Look, smudge = dark ? '' : mix(PAL[look].shadow, '#2b2244', 0.34), chalk = dark ? pens.ink : '#fff', y = gy(c.camX + X / c.ppm), ref = c.ref / 100;
    const key = t.style + smudge + chalk + c.dpr + (sits ? ref.toFixed(3) : u.toFixed(3) + '|' + Math.round(D)), q = made.get(key) ?? made.put(key, sits ? outline(ref, c.dpr, smudge, chalk) : line(t.style === 'record', D, u, c.dpr, smudge, chalk));
    ctx.save(); if (v.hik.fall) ctx.globalAlpha = 0.78;
    if (sits) { const z = k / ref, seat = y + 7 * u + 124 * k * FLAT; ctx.transform(z, 0, -SLANT * z, z * FLAT, X - 26 * k * SLANT, seat); ctx.drawImage(q.c, q.x * ref, q.y * ref, q.w * ref, q.h * ref); }
    else ctx.drawImage(q.c, X + q.x, y + q.y, q.w, q.h);
    ctx.restore();
    if (t.passed !== undefined && t.style !== 'record') { // done: a tick, a little too big, and it stays
      const done = c.calm ? 1 : clamp(t.passed / 0.16), [tx, ty, s] = sits ? [X + 46 * k, y + 20 * u, 1.5] : [X + 15 * u, y + 17 * u, 1.25]; p.halo = 0; p.mono = ''; p.amp = 0; p.begin(71);
      const tick = { closed: false, p: [tx - 7 * s * u, ty - 1 * s * u, tx - 2 * s * u, ty + 6 * s * u, tx + 11 * s * u, ty - 11 * s * u] }; p.line(tick, 6.4 * u, '#fffdf4', 0.9, 0, done); p.begin(71); p.line(tick, 3.6 * u, RED, 0.7, 0, done);
    }
  }
  return moved;
}
