// The button after a fall that sends the record: where it hangs, and what is drawn on it, the metres themselves and a paper plane. The button itself is one (src/app/screens.ts, ui.css).
import type { GameView, Lang } from '../contract';
import { wayOf } from '../core/otherway';
import { crewWidth, drawCrew } from './crew';
import type { Cam } from './ground';
import { canvas, Pen, poly } from './pen';
import { vaultAt } from './further-i';
import { culpritOf, ringOf, settle } from './ring';
import { SLIP } from './wishes';

const COMES = 0.9, MEANT = 0.65; // seconds after the fall; and seconds that it has been there before a finger can mean it: to see it, read it and get there takes longer, and whoever taps sooner says "again"
/** row: there is little room, so the number stands beside the word and not on top of it. */
export interface Spot { x: number; y: number; w: number; h: number; n: number; fresh: boolean; touch: boolean; row: boolean }
type Size = readonly [w: number, h: number];
const CARD: Size = [176, 112], ROW: Size = [214, 62], BIG_CARD: Size = [226, 138], BIG_ROW: Size = [262, 76];
/** Metres from the left of a lamp to the right of its foot (things.ts: the foot stands behind and to the right). */
export const POST = 1.27;
/**
 * In the free piece of wall at the right, under her list and above the pavement: a thumb gets there, but nobody who says "again" does, who taps low down and at once.
 * And because some do tap there, it lets every touch through until it could be read. The red ring and what is in it stay free: it goes beside the ring or above it, wherever it can be bigger.
 */
export function boastSpot(v: GameView, o: { w: number; h: number }, ground: number, n: number, fresh: boolean): Spot | undefined {
  const t = v.hik.fall?.t ?? 0; if (t < COMES || v.home) return undefined;
  const sits = settle(v); if (sits.pan > 0.001) v = { ...v, camX: v.camX - sits.pan }; // the page has slid, and what the ring is round with it
  const u = Math.min(o.w / 390, o.h / 700), ppm = o.w / v.streetW, cam: Cam = { ref: o.w / 6.2, w: o.w, h: o.h, ppm, ground, camX: v.camX, dpr: 1, bottom: 0, calm: true, step: 0 }, q = culpritOf(v), ring = q && ringOf(q, cam, (v.hik.x + sits.dx - v.camX) * ppm);
  if (q && ring) { const a = v.obstacles.find((o) => o.id === 'arcade'), up = a && vaultAt(a.w, q.x + q.w / 2 - a.x); if (up && up.turn < 0) ring.y = 2 * ground - up.y * ppm - ring.y; } // band I: he was on the ceiling, and so was the bin
  const right = o.w - 10 * u, low = ground - 12 * u, top = v.wishes?.length ? ground - SLIP * ppm + 7 * u : ground - 4 * ppm;
  // A lamp is more than what the ring is round: its post stands to the right of that, and the card lay across it. So: clear of the post and with air round the ring; where that leaves no button a thumb can hit, as close to the ring as before
  const spots = (wide: number, air: number, post: number): Spot[] => {
    const beside = ring ? Math.max(10 * u, ring.x + ring.rx * wide + air * u, post) : 10 * u, above = ring ? Math.min(low, ring.y - ring.ry * (wide - 0.02) - air * u) : low, all: Spot[] = [];
    for (const row of [false, true]) for (const [left, bottom] of (post ? [[beside, low]] : [[beside, low], [10 * u, above]]) as [number, number][]) { // above a lamp is its post again
      const [w0, h0] = row ? (fresh ? BIG_ROW : ROW) : fresh ? BIG_CARD : CARD, k = Math.min(u, (right - left) / w0, (bottom - top) / h0), w = w0 * k, h = h0 * k; if (k > 0) all.push({ x: right - w, y: bottom - h, w, h, n, fresh, row, touch: t >= COMES + MEANT });
    }
    return all;
  };
  const post = q?.id === 'lamp' ? (q.x + POST - v.camX) * ppm + 8 * u : 0, pick = (all: Spot[]): Spot | undefined => all.reduce<Spot | undefined>((a, b) => (a && a.w * a.h * 1.02 >= b.w * b.h ? a : b), undefined), fits = (a: Spot | undefined): boolean => !!a && a.h >= 44 && a.w >= 90;
  let at = pick(spots(1.16, 10, post)); if (!fits(at)) at = pick(spots(1.12, 6, post)); if (!fits(at)) at = pick(spots(1.12, 6, 0));
  return at && (wayOf(v).side < 0 ? { ...at, x: o.w - at.x - at.w } : at);
}
/** They stand above the word, or beside it. After a new record they cannot stand still. */
export function crewOnButton(at: Pick<Spot, 'w' | 'h' | 'n' | 'fresh' | 'row'>, lang: Lang, dpr: number): HTMLCanvasElement {
  const c = canvas(at.w * dpr, at.h * dpr), ctx = c.getContext('2d')!, p = new Pen(ctx), wide = at.row ? at.w * 0.41 : at.w, feet = at.h * (at.row ? 0.86 : 0.55), h = Math.min(feet * (at.row ? 0.74 : 0.8), wide * 0.86 / (crewWidth(at.n, lang, 1) + (at.fresh ? 0.85 : 0.65))), side = lang === 'fa' ? -1 : 1; ctx.scale(dpr, dpr); p.amp = 0.4; p.begin(3); p.paper = '#fff';
  drawCrew(p, { n: at.n, lang, x: (at.row && side < 0 ? at.w - wide / 2 : wide / 2) - side * h * 0.3, y: feet + (at.row ? 0 : 2), h, mood: at.fresh ? 'dance' : 'stand', hold: at.fresh ? 0.125 : undefined, t: 0.4, unit: true, seed: at.n }); c.setAttribute('aria-hidden', 'true'); return c;
}
/** A paper plane, a little crumpled: this goes to somebody. */
export function plane(size: number, dpr: number): HTMLCanvasElement {
  const c = canvas(size * dpr, size * dpr), ctx = c.getContext('2d')!, p = new Pen(ctx), k = size / 40; ctx.scale(dpr * k, dpr * k); p.amp = 0.3; p.begin(5);
  p.shape(poly([37, 4, 9, 18, 17, 23]), '#fff', 2.3); p.shape(poly([37, 4, 17, 23, 18, 33, 23, 27]), '#c9d6ea', 2.3); p.shape(poly([37, 4, 21, 25, 31, 31]), '#fff', 2.3);
  for (const [x, y] of [[3, 30], [8, 35], [2, 22]] as const) p.line({ closed: false, p: [x, y, x + 3, y - 2, x + 6, y - 4] }, 2); c.style.width = c.style.height = `${size}px`; c.className = 'plane'; c.setAttribute('aria-hidden', 'true'); return c;
}
