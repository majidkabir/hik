// The button after a fall that sends the record: where it hangs, and the metres that hold it up. The button itself is one (src/app/screens.ts, ui.css).
import type { GameView, Lang } from '../contract';
import { crewWidth, drawCrew } from './crew';
import { canvas, Pen, seg } from './pen';

const COMES = 0.9, MEANT = 0.45; // seconds after the fall; and seconds that it has been there before a finger can mean it
/**
 * In the free piece of wall at the right, under her list and above the pavement: a thumb gets there, but nobody who says "again" does, who taps low down and at once.
 * And because some do tap there, it lets every touch through until it could be read.
 */
export function boastSpot(v: GameView, o: { w: number; h: number }, ground: number, n: number, fresh: boolean): { x: number; y: number; w: number; h: number; n: number; fresh: boolean; touch: boolean } | undefined {
  const t = v.hik.fall?.t ?? 0; if (t < COMES || v.home) return undefined;
  const u = Math.min(o.w / 390, o.h / 700), w = (fresh ? 226 : 176) * u, h = (fresh ? 138 : 112) * u, x = v.tonight === 'turned' ? 10 * u : o.w - w - 10 * u;
  return { x, y: ground - h - 14 * u, w, h, n, fresh, touch: t >= COMES + MEANT && seg(t, COMES, COMES + MEANT) >= 1 };
}
/** They stand on top of the button. After a new record they cannot stand still. */
export function crewOnButton(at: { w: number; h: number; n: number; fresh: boolean }, lang: Lang, dpr: number): HTMLCanvasElement {
  const c = canvas(at.w * dpr, at.h * dpr), ctx = c.getContext('2d')!, p = new Pen(ctx), feet = at.h * 0.55, h = Math.min(feet * 0.8, at.w * 0.86 / (crewWidth(at.n, lang, 1) + 0.6)); ctx.scale(dpr, dpr); p.amp = 0.4; p.begin(3); p.paper = '#fff';
  drawCrew(p, { n: at.n, lang, x: at.w / 2 - h * 0.26, y: feet + 2, h, mood: at.fresh ? 'dance' : 'stand', hold: at.fresh ? 0.125 : undefined, t: 0.4, unit: true, seed: at.n }); c.setAttribute('aria-hidden', 'true'); return c;
}
