// Night 3, the other way: the page is turned over at the door (core/otherway.ts says when, index.ts turns it). Here is what is seen beside a page that stands on its edge: the next sheet of the same book, on which nobody has drawn anything yet but the pavement line.
import type { GagId } from '../contract';
import { type Ctx, Pen, poly } from './pen';
import { gridPattern, INK, type Look, PAL } from './places';
import { PAVEMENT } from './sheet';

/** Where he goes into her, round her or up her front and out again, he and she turn with the page: they are one picture. */
export const ALONG = new Set<GagId>(['straightThrough', 'withThePost', 'otherSide', 'highDoor', 'birdBox', 'lace']);

export function underneath(ctx: Ctx, o: { w: number; h: number }, look: Look, dpr: number): void {
  const y = Math.round(o.h * PAVEMENT), D = o.h - y, p = new Pen(ctx);
  ctx.fillStyle = gridPattern(ctx, 13, dpr); ctx.fillRect(0, 0, o.w, o.h); ctx.fillStyle = PAL[look].pave; ctx.fillRect(0, y, o.w, D * 0.88);
  p.amp = 0; p.begin(5); p.line(poly([-8, y, o.w * 0.5, y, o.w + 8, y], false), 4.6, INK, 1);
}
/** Its two edges, and the shadow it throws on the sheet underneath. up: 0 lying flat, 1 standing. */
export function pageEdges(ctx: Ctx, o: { w: number; h: number }, at: [number, number], up: number): void {
  const [a, b] = at[0] < at[1] ? at : [at[1], at[0]], wide = 5 + 16 * up; ctx.fillStyle = 'rgba(23,19,31,.16)';
  if (a > 0) ctx.fillRect(a - wide * 0.4, 0, wide * 0.4, o.h); if (b < o.w) ctx.fillRect(b, 0, wide, o.h);
  ctx.fillStyle = INK; for (const x of [a, b]) if (x > -2 && x < o.w + 2) ctx.fillRect(x - 1.2, 0, 2.4, o.h);
}
