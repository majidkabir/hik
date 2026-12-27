// The small LOST poster in the street, after a fall: on a pole behind the garden wall, for as long as he sits there. The big one is poster.ts, which is only fetched when somebody wants to see it.
import type { GameView } from '../contract';
import { wayOf } from '../core/otherway';
import { drawHik, stand } from './hik';
import type { Cam } from './ground';
import { drawText, layout, needsPersian, type TextOpts, turned, unturn } from './lettering';
import { back, canvas, type Ctx, moved, Pen, poly, seg } from './pen';
import { INK, RED } from './places';

const PAPER = '#fdf7e6', TALL = 1.3, COMES = 3; // height for its width; seconds after the fall: first the number and its button, then this
export function tape(p: Pen, x: number, y: number, r: number, k = 1): void { p.ctx.globalAlpha = 0.82; p.begin(Math.round(x)); p.fill(moved(poly([-27 * k, -9, 27 * k, -8, 25 * k, 9, -26 * k, 8]), x, y, r), '#ffd76a'); p.ctx.globalAlpha = 0.35; p.line(moved(poly([-20 * k, -3, 18 * k, -2], false), x, y, r), 2, '#fff'); p.ctx.globalAlpha = 1; }
/** Where it hangs, in CSS pixels: above the roof of the house that will come and stand beside him, and clear of her slip, his excuse and "again". The app lays a button over it. */
export function posterSpot(v: GameView, o: { w: number; h: number; safeTop: number }, ground: number): { x: number; y: number; w: number; h: number } | undefined {
  if (!v.poster || !v.hik.fall || v.hik.fall.t < COMES || v.thumb) return undefined;
  const u = Math.min(o.w / 390, o.h / 700), w = 74 * u, h = w * TALL, x = 34 * u, y = Math.max(o.safeTop + 58 * u, ground - 4.1 * o.w / v.streetW - h);
  return { x: wayOf(v).side < 0 ? o.w - x - w : x, y, w, h };
}
const made: { key: string; c?: HTMLCanvasElement } = { key: '' };
/** The pole stands behind her, and the paper hangs in front of the smoke from her chimney. */
export function hangSmall(ctx: Ctx, p: Pen, c: Cam, v: GameView, safeTop: number, part: 'pole' | 'paper'): void {
  const at = posterSpot(v, { w: c.w, h: c.h, safeTop }, c.ground); if (!at) return; const { title, name } = v.poster!, k = c.calm ? 1 : back(seg(v.hik.fall!.t, COMES, COMES + 0.4)), x = turned.on ? c.w - at.x - at.w : at.x, low = c.ground - 0.95 * c.ppm, down = (1 - k) * (low - at.y);
  const key = `${title}|${name}|${at.w.toFixed(1)}|${c.dpr}`; if (made.key !== key || !made.c) { made.key = key; made.c = canvas((at.w + 16) * c.dpr, (at.h + 16) * c.dpr); const g = made.c.getContext('2d')!; g.scale(c.dpr, c.dpr); g.translate(8, 8); const was = turned.on; turned.on = false; drawSmall(g, title, name, at.w); turned.on = was; }
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, c.w, low); ctx.clip(); p.halo = 0; p.mono = ''; p.amp = 0; p.begin(8);
  if (part === 'pole') { const mid = x + at.w / 2; p.shape(poly([mid - 5, at.y - 13 + down, mid + 5, at.y - 14 + down, mid + 5.6, low + 9, mid - 5.6, low + 9]), '#8a5a33', 2.2); }
  else unturn(ctx, x, x + at.w, () => { ctx.drawImage(made.c!, x - 8, at.y - 8 + down, at.w + 16, at.h + 16); }); ctx.restore();
}
/** Nothing on it can be read but the first word and the name; a picture of him is enough to know what it is. */
function drawSmall(ctx: Ctx, title: string, name: string, w: number): void {
  const k = w / 100, p = new Pen(ctx), write = (t: string, y: number, size: number, o: TextOpts): void => { drawText(ctx, t, 50, y, size * Math.min(1, 84 / layout(t, size, o).width), { ...o, align: 'center' }); };
  ctx.scale(k, k); ctx.rotate(-0.025); p.amp = 0.3; p.begin(3); const q = poly([1, 3, 99, 3, 99, 110, 1, 110]); p.fill(moved(q, 3, 3), 'rgba(23,19,31,.3)');
  for (let i = 0; i < 6; i++) if (i !== 4) p.shape(poly([i * 16.4 + 1, 108, i * 16.4 + 17, 108, i * 16.4 + 16.4, 125 + (i % 3), i * 16.4 + 1.6, 126 - (i % 2) * 2]), PAPER, 1.6);
  p.fill(q, PAPER); p.line(q, 2.1); write(title, needsPersian(title) ? 24 : 29, needsPersian(title) ? 22 : 29, { weight: 0.2, color: RED, seed: 4 });
  const f = poly([9, 35, 91, 35, 91, 82, 9, 82]); p.fill(f, '#ffd23c'); ctx.save(); ctx.beginPath(); ctx.rect(9, 35, 82, 47); ctx.clip(); ctx.translate(48, 97); ctx.scale(0.62, 0.62); p.begin(6); drawHik(p, { ...stand(), eyes: 'pop', mouth: 'grin', noMug: true, handR: [28, 26] }, 3.6); ctx.restore(); p.line(f, 2);
  if (name) write(name, 97, 15, { weight: 0.17, color: INK, seed: 2 }); else p.line({ closed: false, p: [22, 92, 50, 93, 79, 91.4] }, 2.4, INK); p.line({ closed: false, p: [16, 103.5, 50, 102.5, 84, 104] }, 2, RED);
  tape(p, 6, 5, -0.6, 0.42); tape(p, 95, 5, 0.55, 0.42);
}
