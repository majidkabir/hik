// Version 1.3: what he does well is drawn where the eye is. A new record and every 500 m are events in the street, every fall has a hit, a landing has dust,
// and the red pencil's numbers ride along over his hat. Everything here is short, a few strokes, and scraps of paper are small pictures made once.
import type { FallKind, GameView, ObstacleView } from '../contract';
import type { Cam } from './ground';
import { canvas, circle, clamp, type Ctx, hash, lerp, Pen, poly, seg, smooth, spline } from './pen';
import { BIRO, INK, isBiro, type Look, PAL, PAPER, RED } from './places';
import { drawText, measureText } from './lettering';
import { hit, isBig, type Ride } from './juice';

/** Something to be proud of, and how long ago. record: further than ever (GameEvent `record`, the same step in which the chalk line gets `passed`). mile: another 500 m (no event: the first picture in which `dist` is past it). */
export interface Feat { kind: 'record' | 'mile'; t: number; n: number }
export const EVERY = 500;
/** Seconds: how long it is celebrated; how long its words stand alone on the pavement, and how long before a record nothing else is begun there. */
export const FEAT = { record: 2.4, mile: 1.7, words: { record: 1.9, mile: 1.0 }, alone: 0.35, tape: { record: 1.7, mile: 1.1 } };
let shine: Feat | undefined; // the one in the picture that is being drawn now

/** The view says where he is, not what has just happened, so this remembers the last picture. A new walk, or a jump in time, and it has forgotten. */
export class Feats {
  private t = -9; private x = 0; private over = false; private miles = 0; private rec = -9; private at = -9; private n = 0;
  listen(v: GameView): Feat | undefined {
    const same = v.t >= this.t - 0.05 && v.t < this.t + 0.6 && Math.abs(v.dist - this.x) < 3, over = v.best !== undefined && v.dist > v.best, miles = Math.floor(v.dist / EVERY);
    if (!same) this.rec = this.at = -9; else { if (over && !this.over) this.rec = v.t; if (miles > this.miles && miles > 0) { this.at = v.t; this.n = miles * EVERY; } }
    this.t = v.t; this.x = v.dist; this.over = over; this.miles = miles;
    const line = v.texts.find((q) => q.style === 'record' && q.passed !== undefined), rec = line ? line.passed! : this.rec > -5 ? v.t - this.rec : -1; // the chalk line knows it to the step
    if (rec >= 0 && rec < FEAT.record) this.at = -9; // one thing to be proud of at a time, and the record is the bigger one
    const mile = this.at > -5 ? v.t - this.at : -1;
    shine = v.hik.fall || v.home ? undefined : rec >= 0 && rec < FEAT.record ? { kind: 'record', t: rec, n: v.best ?? 0 } : mile >= 0 && mile < FEAT.mile ? { kind: 'mile', t: mile, n: this.n } : undefined;
    return shine;
  }
}
/** Seconds since every light in the street went on: the biggest hiccup there is, a new record, another 500 m. Undefined: they are as they always are. */
export function lightsOn(v: GameView): number | undefined {
  const h = v.hik; if (isBig(h) && h.sinceHic < 1) return h.sinceHic;
  return shine && !h.fall ? (shine.kind === 'record' ? (shine.t < 1.5 ? shine.t * 0.66 : undefined) : shine.t < 0.95 ? shine.t : undefined) : undefined;
}
/** The page jumps once: as for the biggest hiccup when it is a record, half of that at 500 m. */
export const featKick = (f: Feat | undefined): number => (f && f.t < 0.4 ? (f.kind === 'record' ? 0.022 : 0.011) * Math.exp(-f.t * 9) * Math.cos(f.t * 26) : 0);
/** And once, smaller, when he meets something. Not over a hole: there nothing is hit. */
export const fallKick = (v: GameView): number => { const f = v.hik.fall; return f && f.kind !== 'out' && f.t < 0.3 ? (f.kind === 'bonk' ? 0.016 : f.kind === 'woken' ? 0.008 : 0.013) * Math.exp(-f.t * 12) * Math.cos(f.t * 30) : 0; };

// ---------- scraps of paper ----------
const BITS = 6, CELL = 20, bits = new Map<string, HTMLCanvasElement>();
/** The two loud colours of a place, and the paper itself. The margin has only paper, Tomorrow has no outlines. */
function scrapsOf(look: Look, dpr: number): HTMLCanvasElement {
  const P = PAL[look], cols = isBiro(look) ? ['#fff', '#fff'] : look === 3 ? [P.roof[0]!, '#fff'] : look === 2 ? [P.wall[0]!, P.leaf] : look === 5 ? [P.roof[0]!, '#ffd45e'] : [P.roof[0]!, P.leaf], key = look + cols.join() + dpr;
  let c = bits.get(key); if (c) return c; if (bits.size > 5) bits.clear();
  c = canvas(CELL * BITS * dpr, CELL * dpr); const g = c.getContext('2d')!, p = new Pen(g); g.scale(dpr, dpr); p.amp = 0;
  for (let i = 0; i < BITS; i++) {
    const z = 5.4 + (i % 3) * 1.1, white = i % 3 === 2 || isBiro(look), e = poly([-z, -z * 0.8, z * 0.8, -z, z, z * 0.72, -z * 0.7, z]); g.save(); g.translate(CELL * i + CELL / 2, CELL / 2); p.begin(i);
    p.fill(e, white ? '#fff' : cols[i % 2]!); if (white) { g.strokeStyle = '#9db7ea'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-z * 0.7, 0); g.lineTo(z * 0.8, 0); g.moveTo(0, -z * 0.8); g.lineTo(0, z * 0.8); g.stroke(); }
    if (look !== 5) p.line(e, 1.2, isBiro(look) ? BIRO : look === 3 ? '#0f0b38' : INK); g.restore();
  }
  bits.set(key, c); return c;
}
function scrap(ctx: Ctx, img: HTMLCanvasElement, dpr: number, i: number, x: number, y: number, turn: number, flip: number, k: number): void {
  if (k <= 0.05) return; ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(k, k * (0.3 + 0.7 * Math.abs(flip))); ctx.drawImage(img, (i % BITS) * CELL * dpr, 0, CELL * dpr, CELL * dpr, -CELL / 2, -CELL / 2, CELL, CELL); ctx.restore();
}
/** Everybody is at the window, and paper comes down along the whole street. It falls behind the garden wall, so it is never in front of anything that is in the way. */
export function tape(ctx: Ctx, c: Cam, f: Feat | undefined, look: Look, top: number, x0: number, x1: number): void {
  if (!f || c.calm || f.t > FEAT.tape[f.kind]) return; const n = f.kind === 'record' ? 40 : 14, img = scrapsOf(look, c.dpr), floor = c.ground - 1.0 * c.ppm, u = c.w / 390;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, top, x1 - x0, floor - top); ctx.clip();
  for (let i = 0; i < n; i++) {
    const t = f.t - 0.05 - 0.45 * hash(i, 71), life = 0.8 + 0.45 * hash(i, 72); if (t < 0 || t > life) continue;
    const x = hash(i, 73) * (c.w + 50) - 10 - 46 * u * t + Math.sin(t * 7 + i) * 9 * u, y = lerp(top, floor, 0.12 + 0.6 * hash(i, 74)) + (40 + 80 * hash(i, 75)) * u * t + 60 * u * t * t;
    scrap(ctx, img, c.dpr, i, x, y, i + t * (3 + 5 * hash(i, 76)), Math.cos(t * 12 + i * 2), u * (1.1 + 0.6 * hash(i, 77)) * Math.min(1, (life - t) / 0.12, t / 0.05));
  }
  ctx.restore();
}
/** At the line itself: a star under his feet for two pictures, and paper thrown up. It goes up and back, never ahead. */
export function cheer(ctx: Ctx, p: Pen, c: Cam, f: Feat | undefined, x: number, y: number, lw: number, look: Look): void {
  if (!f || c.calm || f.t > 0.9) return; const big = f.kind === 'record', u = c.w / 390;
  hit(p, x, y, { n: big ? 5 : 3, t: f.t, y: 0 }, c.ppm, lw, look, false);
  const img = scrapsOf(look, c.dpr), n = big ? 15 : 8, t = f.t - 0.03; if (t < 0) return;
  for (let i = 0; i < n; i++) {
    const life = 0.45 + 0.4 * hash(i, 81); if (t > life) continue; const up = 2.4 + 3.2 * hash(i, 82), out = lerp(-2.2, 0.5, (i + hash(i, 83)) / n);
    scrap(ctx, img, c.dpr, i + 2, x + out * t * c.ppm, y - (up * t - 7 * t * t) * c.ppm - 6 * u, i + t * (6 + 5 * hash(i, 84)), Math.cos(t * 17 + i * 2), u * (0.7 + 0.5 * hash(i, 85)) * Math.min(1, (life - t) / 0.12));
  }
}

// ---------- a fall has a hit ----------
/** Where he met it, in pixels: his shin on what stands, the top of his head on what hangs. */
export function contact(c: Cam, v: GameView, ob: ObstacleView, hx: number, hg: number): [number, number] {
  const h = v.hik, k = h.fall!.kind, left = (ob.x - c.camX) * c.ppm, right = left + ob.w * c.ppm;
  if (k === 'trip') return ob.id === 'jogger' ? [(hx + left + ob.w * c.ppm * 0.5) / 2, hg - 0.72 * c.ppm] : [clamp(hx + 0.24 * c.ppm, left - 3, right), hg - Math.min(0.42, ob.hi * 0.55 + (ob.y ?? 0)) * c.ppm - h.y * c.ppm * 0.5];
  if (k === 'woken') return [clamp(hx, left, right), hg - (ob.lo + 0.12) * c.ppm]; // his hat, and the underside of the hammock
  return [clamp(hx + 0.06 * c.ppm, left - 0.1 * c.ppm, right + 0.1 * c.ppm), hg - Math.max(ob.lo + (ob.y ?? 0), h.y + 0.5) * c.ppm];
}
const pointed = (x: number, y: number, R: number, pts: number, deep: number, seed: number, wide = 1.3): number[] => { const q: number[] = []; for (let i = 0; i < pts * 2; i++) { const a = (i / pts) * Math.PI + 0.3 + seed, g = (i % 2 ? deep : 1 + 0.3 * (hash(i, seed) - 0.5)) * R; q.push(x + Math.cos(a) * g * wide, y + Math.sin(a) * g * 0.8); } return q; };
/**
 * Each kind its own, for a fifth of a second. trip: a white star with long points at his shin, and dust from under the thing. bonk: a yellow one on his head, and then three small ones that go round it.
 * woken: nothing sharp, a pillow: a round puff and three feathers. Calm: no star, three ticks that stand still.
 */
export function fallHit(ctx: Ctx, p: Pen, c: Cam, kind: FallKind, t: number, x: number, y: number, head: [number, number], lw: number, look: Look): void {
  if (kind === 'out' || t > 0.75) return; const u = c.w / 390, ink = isBiro(look) ? BIRO : look === 3 ? '#fff8ea' : INK, line = isBiro(look) ? BIRO : INK; p.halo = 0; p.mono = ''; p.amp = 0;
  if (c.calm) { if (t < 0.5) { p.begin(7); for (const a of [-2.5, -1.9, -1.3]) p.line({ closed: false, p: [x + Math.cos(a) * 11 * u, y + Math.sin(a) * 11 * u, x + Math.cos(a) * 16 * u, y + Math.sin(a) * 16 * u, x + Math.cos(a) * 22 * u, y + Math.sin(a) * 22 * u] }, lw * 1.1, ink, 0.4); } return; }
  if (t < 0.085) { // two pictures of it, the second bigger
    const R = c.ppm * (kind === 'bonk' ? 0.33 : kind === 'woken' ? 0.2 : 0.31) * (t < 0.034 ? 0.78 : 1.15); p.begin(9);
    if (kind === 'woken') { const q: number[][] = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; q.push([x + Math.cos(a) * R * (i % 2 ? 1.5 : 1.15), y + Math.sin(a) * R * (i % 2 ? 0.86 : 0.62)]); } p.shape(spline(q, true), '#fff', lw * 1.1, line); }
    else { p.shape(poly(pointed(x, y, R, kind === 'bonk' ? 8 : 6, kind === 'bonk' ? 0.52 : 0.36, 1, kind === 'bonk' ? 1.35 : 1.5)), kind === 'bonk' && !isBiro(look) ? '#ffe14d' : '#fff', lw * 1.1, line); if (kind === 'bonk') p.fill(poly(pointed(x, y, R * 0.55, 8, 0.52, 1, 1.35)), '#fff'); }
  }
  if (t > 0.045 && t < 0.24) { // short lines, away from where it was
    const k = 1 - (1 - (t - 0.045) / 0.195) ** 2, n = kind === 'trip' ? 5 : 7; p.begin(11);
    for (let i = 0; i < n; i++) { const a = kind === 'trip' ? -2.9 + i * 0.42 : -Math.PI + ((i + 0.5) / n) * Math.PI, d = c.ppm * (0.36 + k * 0.3), l = c.ppm * 0.16 * (1 - k) * (0.7 + 0.6 * hash(i, 4)); if (l < 1.5) continue; const cs = Math.cos(a) * 1.25, sn = Math.sin(a) * 0.85; p.line({ closed: false, p: [x + cs * d, y + sn * d, x + cs * (d + l * 0.5), y + sn * (d + l * 0.5), x + cs * (d + l), y + sn * (d + l)] }, lw * 1.25, ink, 0.4); }
  }
  if (kind === 'bonk' && t > 0.1) { // seeing stars, as one does
    const k = seg(t, 0.1, 0.75), R = c.ppm * 0.3, out = Math.min(1, (0.75 - t) / 0.15, (t - 0.1) / 0.06); p.begin(13);
    for (let i = 0; i < 3; i++) { const a = k * 5.2 + i * 2.1, X = head[0] + Math.cos(a) * R, Y = head[1] + Math.sin(a) * R * 0.3, z = 5.2 * u * out * (Math.sin(a) > 0 ? 1 : 0.7); if (z > 1) p.shape(poly(pointed(X, Y, z, 4, 0.42, i, 1)), '#ffe14d', lw * 0.6, line); }
  }
  if (kind === 'woken' && t > 0.06) { // what a pillow is made of
    const s = t - 0.06; p.begin(15);
    for (let i = 0; i < 3; i++) { const life = 0.5 + 0.12 * i; if (s > life) continue; const X = x + (i - 1) * 15 * u + Math.sin(s * 9 + i * 2) * 7 * u - 14 * u * s, Y = y - 6 * u + (26 + 9 * i) * u * s - 22 * u * Math.exp(-s * 7), a = Math.sin(s * 9 + i * 2) * 0.7, z = 8.5 * u * Math.min(1, (life - s) / 0.12), ca = Math.cos(a) * z, sa = Math.sin(a) * z; p.shape(spline([[X - ca, Y - sa, 1], [X - sa * 0.34, Y + ca * 0.34], [X + ca, Y + sa, 1], [X + sa * 0.34, Y - ca * 0.34]], true), '#fff', lw * 0.55, line); }
  }
  void ctx;
}
/** What he ran into gives a little, and comes back: an angle in radians for what stands, centimetres up for what hangs. */
export function recoil(kind: FallKind, t: number, calm: boolean): number {
  if (calm || kind === 'out' || t > 0.45) return 0; const w = Math.exp(-t * 9) * Math.sin(t * 26 + 0.5);
  return kind === 'trip' ? 0.075 * w : kind === 'bonk' ? 0.05 * w : -7 * Math.exp(-t * 8) * Math.sin(t * 22 + 0.6);
}

// ---------- weight ----------
/** He is down again: three pencil curls roll away from his feet, bigger after a long way down. They stay where he landed. Calm: they do not roll. */
export function dust(p: Pen, c: Cam, x: number, y: number, t: number, fell: number, look: Look): void {
  if (t > 0.34 || t < 0.012) return; const u = c.w / 390, k = c.calm ? 0.5 : 1 - (1 - t / 0.34) ** 2, col = isBiro(look) ? BIRO : look === 3 ? '#fff8ea' : '#2c2638'; p.halo = 0; p.mono = ''; p.amp = 0; p.begin(17);
  for (const [side, far, size] of [[-1, 0.47, 1], [1, 1.0, 0.86], [-1, 0.85, 0.62]] as const) { // clear of his feet, and the one in front so far ahead that he has not walked over it before it is gone
    const X = x + side * c.ppm * (far + k * (0.2 + 0.26 * fell)), r = c.ppm * 0.17 * size * (0.6 + 0.5 * fell) * (c.calm ? 1 : Math.sin(Math.min(1, t / 0.34 + 0.18) * Math.PI) ** 0.6 + 0.1), Y = y - r * 0.9 - k * 5 * u * size; if (r < 1.4) continue;
    const q: number[][] = []; for (let i = 0; i <= 8; i++) { const a = -0.4 + (i / 8) * 4.6, g = r * (1 - i * 0.07); q.push([X + side * Math.cos(a) * g * 1.25, Y - Math.sin(a) * g]); } // a curl: nearly once round, and in
    p.line(spline(q, false), 3.2 * u, col, 0.5);
  }
}

// ---------- the red pencil's number rides along ----------
/** What is written over his hat now: lids in a row while it lasts, or the centimetres of a near miss. The newer of the two. */
export interface Tally { text: string; n: number; t: number; cm: boolean; out: number }
export function tallyOf(v: GameView, ride: Ride | undefined): Tally | undefined {
  const h = v.hik; if (h.fall || v.home || v.boo > 0.5) return undefined;
  const near = v.thumb ? undefined : (v.nears ?? []).filter((q) => q.t <= 1.25).sort((a, b) => a.t - b.t)[0], down = h.mode === 'walk' && !h.holding ? seg(h.sinceLand, 0.5, 0.68) : 0;
  if (ride && (!near || ride.t < near.t)) return ride.t < 0.03 ? undefined : { text: String(ride.n), n: ride.n, t: ride.t - 0.03, cm: false, out: Math.max(seg(ride.t, 1.05, 1.22), down) };
  return near ? { text: near.cm + ' cm', n: near.cm, t: near.t, cm: true, out: seg(near.t, 1.0, 1.2) } : undefined;
}
/**
 * x: the middle of him, top: the top of the highest hat, both in pixels. The number stands right on it, and goes where he goes; it is never further from him than his own height.
 * Lids as the teacher counts them: 3 is underlined, 5 twice and gets a tick. Centimetres with a measuring line under them, as at the door, and half as big again as they used to be on the pavement.
 */
export function tally(ctx: Ctx, p: Pen, c: Cam, q: Tally, x: number, top: number): { x: number; y: number; w: number; h: number } {
  const u = c.w / 390, n = Math.min(q.n, 6), size = (q.cm ? 40 : 27 + 4.5 * n) * u, o = { weight: q.cm ? 0.16 : 0.17, seed: (q.cm ? 4 : 3) + q.n, drunk: 0.7 }, w = measureText(q.text, size, o).width, X = clamp(x, w / 2 + 5 * u, c.w - w / 2 - 5 * u), base = Math.max(top - (q.cm ? 9 : n > 2 ? 12 : 6) * u, size * 0.82 + 4), pop = c.calm ? 1 : 1 + 0.5 * (1 - seg(q.t, 0, 0.1)), more = c.calm ? 1 : seg(q.t, 0.08, 0.22);
  ctx.save(); ctx.globalAlpha = 1 - q.out; ctx.translate(X, base); ctx.scale(pop, pop);
  drawText(ctx, q.text, 0, 0, size, { ...o, color: RED, halo: PAPER, rim: 16, align: 'center', reveal: c.calm ? 1 : clamp(q.t / 0.06 + 0.4) });
  p.halo = 0; p.mono = ''; p.amp = 0; const under = (l: { closed: boolean; p: number[] }, seed: number, w0: number): void => { p.begin(seed); p.line(l, w0 + 3.2 * u, PAPER, 0.9, 0, more); p.begin(seed); p.line(l, w0, RED, 0.5, 0, more); };
  if (more > 0 && q.cm) { const a = w * 0.5, y = 5.5 * u; under({ closed: false, p: [-a, y, 0, y + 0.8 * u, a, y] }, 2, 3 * u); for (const e of [-a, a]) under({ closed: false, p: [e, y - 5 * u, e, y, e, y + 5 * u] }, 3, 3 * u); } // so close: |———|
  if (more > 0 && !q.cm) {
    const hw = size * 0.42 * (q.n > 9 ? 1.5 : 1);
    if (q.n >= 5) under(spline([[-10 * u, -size * 0.98], [-3 * u, -size * 0.84, 1], [4 * u, -size * 1.1], [14 * u, -size * 1.42]], false), 2, 4.2 * u);
    if (q.n >= 3) for (const d of q.n > 3 ? [0, 1] : [0]) under({ closed: false, p: [-hw, 4 * u + d * 5.5 * u, 0, 3.2 * u + d * 5.5 * u, hw * 1.1, 1.8 * u + d * 5.5 * u] }, d, 3.4 * u);
  }
  ctx.restore();
  return { x: X - w / 2, y: base - size * 0.8, w, h: size * 0.8 + (q.cm || q.n >= 3 ? 11 * u : 0) };
}
void circle; void smooth;
