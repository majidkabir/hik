// What hangs about tonight's street in the game itself (docs/BOARD.md): the sign that leads there, the slip in the corner that says who comes next, the door plate, the torn frame in which somebody shows how he fell, and paper from above when he gets a bed.
import { picture } from './asleep';
import { drawHat, HC } from './hik';
import { drawText, fromRight, layout, type TextOpts } from './lettering';
import { back, canvas, circle, clamp, type Ctx, hash, moved, Pen, poly, S, Shelf, smooth } from './pen';
import { gridPattern, INK, moonShape, RED } from './places';

const sheet = (w: number, h: number, dpr: number): [HTMLCanvasElement, Ctx, Pen] => { const c = canvas(w * dpr, h * dpr), g = c.getContext('2d')!; g.scale(dpr, dpr); c.style.width = `${w}px`; c.style.height = `${h}px`; c.setAttribute('aria-hidden', 'true'); const p = new Pen(g); p.amp = 0.5; return [c, g, p]; };
/** The sign of the gate: night, a moon, and somebody who did not get far. The words are on the button itself. right: the picture is at the right. */
export function gateSign(w: number, h: number, dpr: number, right: boolean): HTMLCanvasElement {
  const [c, g, p] = sheet(w, h, dpr), k = Math.min(1, h / 74), x = right ? w - 32 * k : 32 * k; p.begin(3);
  const plate = poly([3, 9, w - 4, 6, w - 2, h - 6, 5, h - 3]); p.fill(moved(plate, 2.5, 3.5), 'rgba(23,19,31,.3)'); p.shape(plate, '#24308a', 2.6); p.scrib(poly([8, 13, w - 9, 11, w - 8, h - 10, 9, h - 8]), '#2f3da3', 4, 11, -0.9, 7);
  for (const [a, b] of [[0.42, 0.2], [0.63, 0.86], [0.9, 0.24], [0.5, 0.9]]) p.line({ closed: false, p: [w * a! - 1.6, h * b!, w * a!, h * b!, w * a! + 1.6, h * b!] }, 1.6, '#fff3c4');
  for (const q of [14, w - 16]) p.fill(circle(q, 14, 2.4), '#fff3c4'); p.shape(moonShape(x + (right ? 8 : -6) * k, 26 * k, 10 * k), '#ffe98f', 1.8);
  const q = picture('kerb', 0, right, 1, 0.42 * k * dpr), z = 0.42 * k; g.save(); g.translate(x + 2, h - 14 * k); g.scale(z, z); g.drawImage(q.c, q.x, q.y, q.w, q.h); g.restore(); if (!right) for (const i of [0, 1]) drawText(g, 'z', x + 20 * k + i * 7, h - 38 * k - i * 9, (11 + 4 * i) * k, { weight: 0.18, color: '#fff3c4', seed: i }); return c;
}
/** Brass, four screws, one of them missing. */
export function doorPlate(w: number, h: number, dpr: number): HTMLCanvasElement {
  const [c, , p] = sheet(w, h, dpr); p.begin(4); const q = poly([5, 6, w - 6, 4, w - 5, h - 8, 7, h - 6]); p.fill(moved(q, 3, 4), 'rgba(23,19,31,.3)'); p.shape(q, '#f2c14e', 3); p.scrib(poly([12, 13, w - 13, 11, w - 12, h - 15, 13, h - 13]), '#ffd97a', 5, 14, -0.8, 8); p.line(poly([14, 15, w - 15, 13, w - 14, h - 17, 15, h - 15]), 1.8, '#9c6a14');
  for (const [i, [x, y]] of ([[22, 23], [w - 23, 21], [w - 22, h - 25]] as [number, number][]).entries()) { p.shape(circle(x, y, 4.6), '#fff3c4', 1.6); p.line({ closed: false, p: [x - 3, y - 2 + i, x, y, x + 3, y + 2 - i] }, 1.4); } p.fill(circle(22, h - 23, 2.4), INK); return c;
}
const slips = new Shelf<{ c: HTMLCanvasElement; w: number; h: number }>(3e6);
export const clearSigns = (): void => slips.clear();
/** The slip in the corner, under the button: far above everything that a thumb has to watch. t: seconds since it came. done: he is past, and it has a tick. */
export function cornerSlip(ctx: Ctx, o: { w: number; safeTop: number; dpr: number }, lines: readonly string[], t: number, calm: boolean, done: boolean): void {
  const u = clamp(o.w / 390, 0.86, 1.1), key = lines.join('|') + o.dpr + o.w + done; let q = slips.get(key);
  if (!q) {
    const size = 17 * u, opts: TextOpts = { weight: 0.13, color: done ? '#17131f' : '#fff3c4', drunk: 0.6 }, fa = fromRight(), most = o.w * 0.52, all = lines.map(l => layout(l, size, opts)), wide = Math.min(most, Math.max(...all.map(l => l.width))), lh = all[0]!.lh, W = wide + (done ? 44 : 24) * u, H = lh * lines.length + 14 * u, c = canvas((W + 8) * o.dpr, (H + 8) * o.dpr), g = c.getContext('2d')!, p = new Pen(g); g.scale(o.dpr, o.dpr); g.translate(3, 3); p.amp = 0.4; p.begin(lines.length);
    const s = poly([0, 2, W, 0, W - 2, H, 2, H - 2]); p.fill(moved(s, 2, 3), 'rgba(23,19,31,.28)'); p.shape(s, done ? '#ffe27a' : '#24308a', 1.9 * u); const x0 = (done && !fa ? 30 : 12) * u; lines.forEach((l, i) => { const k = Math.min(1, most / all[i]!.width); drawText(g, l, fa ? W - (done ? 30 : 12) * u : x0, 6 * u + size * 0.9 + i * lh, size * k, { ...opts, align: fa ? 'right' : 'left', weight: i === 0 && !done ? 0.16 : 0.13 }); });
    if (done) { const X = fa ? W - 16 * u : 15 * u; p.line({ closed: false, p: [X - 7 * u, H / 2, X - 2 * u, H / 2 + 6 * u, X + 8 * u, H / 2 - 9 * u] }, 3.4 * u, RED, 0.7); } q = slips.put(key, { c, w: W + 8, h: H + 8 });
  }
  const come = calm ? 1 : back(clamp(t / 0.2)), left = fromRight(), y = o.safeTop + 54 * u - (1 - come) * 90, x = left ? 6 * u : o.w - q.w - 5 * u; ctx.drawImage(q.c, x, y, q.w, q.h);
}
/** Somebody shows how he fell: the street of the game in a hole torn into the page, and ten pencil strokes for ten seconds. in: where the hole is. */
export function tornFrame(ctx: Ctx, o: { w: number; h: number; dpr: number }, hole: { x: number; y: number; w: number; h: number }, done: number, fallen: number | undefined, calm: boolean): void {
  const { x, y, w, h } = hole, p = new Pen(ctx), n = Math.round(w / 15), m = Math.round(h / 15), q: number[] = [], jolt = calm || fallen === undefined || fallen > 0.4 ? 0 : Math.sin(fallen * 60) * 5 * (1 - fallen / 0.4), rag = (i: number, s: number): number => (hash(i, s) - 0.5) * 9;
  for (let i = 0; i <= n; i++) q.push(x + (w * i) / n, y + rag(i, 1)); for (let i = 1; i <= m; i++) q.push(x + w + rag(i, 2), y + (h * i) / m); for (let i = n - 1; i >= 0; i--) q.push(x + (w * i) / n, y + h + rag(i, 3)); for (let i = m - 1; i > 0; i--) q.push(x + rag(i, 4), y + (h * i) / m);
  const out = (grow: number): void => { const cx = x + w / 2, cy = y + h / 2; ctx.beginPath(); ctx.rect(-20, -20, o.w + 40, o.h + 40); for (let i = 0; i < q.length; i += 2) { const X = q[i]! + Math.sign(q[i]! - cx) * grow * (Math.abs(q[i]! - cx) > w / 2 - 12 ? 1 : 0), Y = q[i + 1]! + Math.sign(q[i + 1]! - cy) * grow * (Math.abs(q[i + 1]! - cy) > h / 2 - 12 ? 1 : 0); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } ctx.closePath(); };
  ctx.save(); ctx.translate(jolt, -jolt * 0.6); ctx.fillStyle = '#fff'; out(0); ctx.fill('evenodd'); ctx.fillStyle = gridPattern(ctx, 13, o.dpr); out(6); ctx.fill('evenodd'); p.amp = 0; p.begin(3); p.line({ closed: true, p: q }, 2.2, INK, 0.7);
  const u = o.w / 390, y0 = y + h + 24 * u, step = 17 * u, x0 = o.w / 2 - 4.5 * step; for (let i = 0; i < 10; i++) { const X = x0 + i * step, on = done * 10 > i; p.begin(40 + i); if (i === 9 && fallen !== undefined) for (const d of [-1, 1]) p.line({ closed: false, p: [X - 6 * u, y0 - 7 * d * u, X, y0, X + 6 * u, y0 + 7 * d * u] }, 3.6 * u, RED, 0.8); else p.line({ closed: false, p: [X + 1.5, y0 - 8 * u, X, y0, X - 1, y0 + 8 * u] }, (on ? 3.6 : 2) * u, on ? RED : '#a9b4c8', 0.8); }
  ctx.restore();
}
/** Paper from above, for a bed. t: seconds. */
export function rain(ctx: Ctx, o: { w: number; h: number; ground: number }, t: number, calm: boolean): void {
  if (calm || t > 2.6) return; const p = new Pen(ctx), cols = ['#ff5b04', '#fff', '#ffd400', HC.pink, '#12a5a0']; p.amp = 0;
  for (let i = 0; i < 46; i++) { const from = hash(i, 1) * 0.5, s = t - from; if (s < 0) continue; const y = -30 + s * (260 + 190 * hash(i, 2)) + 40 * s * s; if (y > o.h) continue; const x = o.w * hash(i, 3) + Math.sin(s * 4 + i) * 22, z = 5 + 4 * hash(i, 4), k = Math.abs(Math.cos(s * 7 + i)); ctx.save(); ctx.translate(x, y); ctx.rotate(s * 3 + i); ctx.scale(1, 0.25 + 0.75 * k); p.begin(i); p.shape(poly([-z, -z * 0.7, z, -z, z * 0.8, z, -z, z * 0.8]), cols[i % 5]!, 1.3); ctx.restore(); }
}
/** Two halves of a name, rolling past like the wheels of a machine that has the hiccups. Drawn by the page as text; this is only how far each wheel has got: 0..1, and it stops twice. */
export const wheel = (t: number, i: number): number => { const end = 0.55 + 0.4 * i; return t >= end ? 1 : smooth(t / end) * 0.94; };
/** A small bed or whatever he sleeps in, for the card after a fall. */
export function restSticker(by: string, bed: 0 | 1 | 2 | 3, w: number, h: number, dpr: number): HTMLCanvasElement {
  const [c, g] = sheet(w, h, dpr), q = picture(by, bed, false, 1, 0.5 * dpr), all = Math.min((w - 6) / q.w, (h - 4) / (q.h - 40)), k = q.h > q.w * 1.2 ? Math.max(all, 0.42) : all; /* of somebody up on a lamp only the upper half */ g.translate(w / 2 - (q.x + q.w / 2) * k, Math.max(h - 8, 4 - q.y * k)); g.scale(k, k); g.drawImage(q.c, q.x, q.y, q.w, q.h); return c;
}
/** The button that brings him back to himself: his hat in a chalk ring. */
export function meSticker(size: number, dpr: number): HTMLCanvasElement { const [c, g, p] = sheet(size, size, dpr), k = size / 48; g.scale(k, k); p.begin(2); p.line(circle(24, 25, 19, 17), 6, 'rgba(43,34,68,.35)'); p.begin(2); p.line(circle(24, 25, 19, 17), 3.4, '#fff'); g.translate(24, 35); g.scale(0.62, 0.62); p.halo = 3; p.paper = '#fff'; p.begin(3); p.fill(S('-20,2 -18,-20 0,-28 18,-20 20,2 z'), HC.pink); drawHat(p, 0, -14, 0.12, 4); p.halo = 0; p.begin(3); p.shape(S('-20,8 -18,-16 0,-24 18,-16 20,8 z'), HC.pink, 3.6); for (const x of [-7, 7]) p.line(S(`${x - 5},-5 ${x},-2 ${x + 5},-5`), 3); drawHat(p, 0, -20, 0.12, 4); return c; }
