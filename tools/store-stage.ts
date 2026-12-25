// The paper that the pictures of the shop window are drawn on: 440 x 956 units, 1320 x 2868 pixels. Everything on it comes from the drawing code of the game.
import type { GameView, HikView, ObstacleId, ObstacleView, PlaceId, TonightId } from '../src/contract';
import { createArt } from '../src/art';
import { drawHat, drawHik, type Pose, stand } from '../src/art/hik';
import { houseBody, type HousePose, restPose } from '../src/art/house';
import { drawText, glyph, layout, type TextOpts } from '../src/art/lettering';
import { canvas, type Ctx, Pen, poly } from '../src/art/pen';
import { drawObstacle, type Env } from '../src/art/things';
import { crewAt, type CrewOptions, drawCrew, type Member } from '../src/art/crew';
import { BIRO, INK, PAL } from '../src/art/places';
import { PAVEMENT } from '../src/art/sheet';
import { translate } from '../src/content/strings';

export const W = 440, H = 956, SCALE = 3;
export interface StreetOptions { place: PlaceId; night?: number; camX?: number; wide?: number; ground?: number; tonight?: TonightId; dist?: number; obstacles?: ObstacleView[]; hik?: Partial<HikView>; view?: Partial<GameView>; paper?: number; /** How much taller the paper is than the picture: from about 1.9 on the far side of the street, which hangs from the top, is outside. */ tall?: number }

export class Stage {
  c: HTMLCanvasElement; ctx: Ctx; p: Pen; ground: number;
  constructor(public o: StreetOptions, public scale = SCALE) {
    this.c = canvas(W * scale, H * scale); this.ctx = this.c.getContext('2d', { alpha: false })! as Ctx; this.ctx.scale(scale, scale); this.p = new Pen(this.ctx); this.p.amp = 0.45; this.p.paper = '#fff'; this.ground = o.ground ?? 770; this.street(o);
  }
  /** The street of the game, with nobody in it unless `hik` says so. wide: how many metres of it are in the picture. */
  street(o: StreetOptions): void {
    const w = 440, wide = o.wide ?? 5.2, k = this.scale, tall = Math.max(956, (H - this.ground) / (1 - PAVEMENT), H * (o.tall ?? 1)), camX = o.camX ?? 20;
    const v: GameView = {
      t: 1, dist: o.dist ?? 0, camX, streetW: wide, night: o.night ?? 1, place: o.place, placeBlend: 0, tricks: [], hik: { x: camX - 30, y: 0, vy: 0, speed: 3.4, mode: 'walk', holding: false, hold: 0, holdLimit: 1.35, strain: 0, hitH: 0.85, stride: 1, airT: 0, spin: 0, sinceHic: 9, sinceLand: 9, slope: 0, hatOff: 0, sandwich: false, safe: 0, ...o.hik },
      obstacles: o.obstacles ?? [], pickups: [], marks: [], texts: [], boo: 0, hitStop: -1, slopeAt: () => 0, seed: 5, missed: 3, tonight: o.tonight, ...o.view,
    } as GameView;
    const art = createArt(), off = canvas(w * k, tall * k), g = off.getContext('2d')!, opt = { w, h: tall, safeTop: 0, safeBottom: 0, calm: true, lang: 'en' as const, tr: () => '' }; // no writing in the street: it would have to be in ten languages
    art.resize(w, tall, k); for (const _ of [0, 1]) { g.setTransform(k, 0, 0, k, 0, 0); art.render(g, v, opt); }
    const y = this.ground - Math.round(tall * PAVEMENT); this.ctx.fillStyle = PAL[o.place].sky; this.ctx.fillRect(0, 0, W, H); this.ctx.drawImage(off, 0, y, w, tall);
    if (y > 0) this.ctx.fillRect(0, 0, W, y + 1); if (o.place === 2) { this.ctx.fillStyle = PAL[2].fence; this.ctx.fillRect(0, this.ground - 8, W, 7); }
  }
  him(x: number, y: number, k: number, pose: Partial<Pose>, turn = 0, rim = 3.2, seed = 31): void {
    const { ctx, p } = this, o = { ...stand(), noMug: true, ...pose }; ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(k, k); const was = p.amp; p.amp = 0.5; p.fine = 2;
    for (const halo of rim ? [rim, 0] : [0]) { p.halo = halo / k; p.begin(seed); drawHik(p, o, 2.9 / Math.pow(k, 0.55) * 1.35); } p.halo = 0; p.fine = 1; p.amp = was; ctx.restore();
  }
  house(x: number, y: number, k: number, pose: Partial<HousePose> = {}, rim = 3.2): void { // x: the middle of her
    const { ctx, p } = this, o = { ...restPose(), ...pose }, e = { lw: 4.6 / Math.pow(k, 0.6), t: 0, step: 0, calm: true, night: 1, look: 1 as const, hikDx: 0, tr: (q: string) => translate('en', q), ink: INK, biro: false, pal: PAL[1] };
    ctx.save(); ctx.translate(x - 160 * k, y); ctx.scale(k, k); for (const halo of rim ? [rim / k, 0] : [0]) { p.halo = halo; p.begin(13); houseBody(p, o, e); } p.halo = 0; ctx.restore();
  }
  /** One of the things that are in the way, or one that hangs there. x: its left edge. Local units are centimetres, as in the game. */
  thing(id: ObstacleId, x: number, y: number, k: number, o: Partial<ObstacleView> = {}, rim = 3.2, env: Partial<Env> = {}): void {
    const { ctx, p } = this, biro = this.o.place === 4, ob = { key: 3, id, x: 0, w: 1, lo: 0, hi: 1, t: 0.4, act: 0, ...o } as ObstacleView, e: Env = { lw: 4.6 / Math.pow(k, 0.6), t: 0.6, step: 0, calm: false, night: 1, look: this.o.place, hikDx: 0, tr: q => translate('en', q), ink: biro ? BIRO : INK, biro, pal: PAL[this.o.place], ...env };
    const was = { ink: p.ink, mono: p.mono, amp: p.amp }; p.amp = 0.5; if (biro) { p.ink = p.mono = BIRO; } ctx.save(); ctx.translate(x, y); ctx.scale(k, k); for (const halo of rim ? [rim / k, 0] : [0]) { p.halo = halo; p.begin(97); drawObstacle(p, ob, e); } p.halo = 0; ctx.restore(); Object.assign(p, was);
  }
  crew(o: Omit<CrewOptions, 'lang'>): Member[] { this.p.begin(21); drawCrew(this.p, { lang: 'en', ...o }); return crewAt({ lang: 'en', ...o }); }
  /** What the picture says, where the game writes too: on the pavement. As large as it can be: when it is long it is broken where that makes it largest. */
  caption(text: string, o: TextOpts & { top?: number; room?: number; wide?: number; x?: number; most?: number; /** The first line is a shout, so many times as large as the rest. */ lead?: number } = {}): number {
    const { ctx } = this, top = o.top ?? this.ground + 14, room = o.room ?? H - top - 22, wide = o.wide ?? W - 34, t: TextOpts = { weight: 0.138, align: 'center', color: INK, drunk: 0.6, lineHeight: 0.98, seed: 4, ...o };
    const wideOf = (l: string): number => (wide / layout(l, 100, t).width) * 100, given = text.split('\n').length; let best: { fit: number; sizes: number[]; lines: string[] } = { fit: 0, sizes: [], lines: [] };
    for (const q of breaks(text)) {
      const lines = q.split('\n'), n = lines.length, small = Math.min(o.most ?? 96, ...lines.map(wideOf), room / (n * 1.08)), more = lines.map(l => Math.min(o.most ?? 96, wideOf(l), small * 1.3) - small), left = room / 1.08 - n * small, sum = more.reduce((a, z) => a + z, 0), sizes = more.map(z => small + z * (sum ? Math.min(1, left / sum) : 0)); // all of them as large as the longest can be, and then the short ones a little larger
      if (small * (given === 1 && lines.some(l => l.length < 5) ? 0.88 : 1) > best.fit * (lines.length > given && best.fit ? (given < 2 ? 1.06 : /[.] [^ ]/.test(text) ? (lines.every(l => l.endsWith('.')) ? 0.9 : 1.06) : best.fit < 42 ? 1.1 : 1.45) : 1)) best = { fit: small, sizes, lines };
    }
    if (o.lead && best.lines.length === 2 && /[.!]$/.test(best.lines[0]!)) { const second = Math.min(room / 1.08 / (1 + o.lead), wideOf(best.lines[1]!)); best.sizes = [Math.min(second * o.lead, wideOf(best.lines[0]!)), second]; }
    const tall = best.sizes.reduce((n, z, i) => n + z * (i ? 1.09 : 0.78), 0); let y = top + (room - tall) / 2; best.lines.forEach((l, i) => { y += best.sizes[i]! * (i ? 1.09 : 0.78); write(ctx, l, o.x ?? W / 2, y, best.sizes[i]!, { ...t, seed: (t.seed ?? 4) + i }); }); return best.fit;
  }
  hat(x: number, y: number, k: number, turn: number): void { const { ctx, p } = this; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); for (const halo of [3.2, 0]) { p.halo = halo / k; p.begin(77); drawHat(p, 0, 0, turn, 2.9 / Math.pow(k, 0.55) * 1.35); } p.halo = 0; ctx.restore(); }
  /** Short lines that fly off: a creak, a bump. a: where to, in radians. */
  dash(x: number, y: number, a: number, long = 16, w = 5, color = INK): void { this.p.begin(Math.round(x + y)); const c = Math.cos(a), n = Math.sin(a); this.p.line({ closed: false, p: [x, y, x + c * long * 0.5, y + n * long * 0.5, x + c * long, y + n * long] }, w, color, 0.8); }
  /** The game itself, as the phone shows it, from closer by: 440 x 956 is a phone. left: the metre at the left edge. */
  play(v: GameView, left: number, wide: number, place: PlaceId): void {
    const k = this.scale, art = createArt(), off = canvas(W * k, H * k), g = off.getContext('2d')!, opt = { w: W, h: H, safeTop: 0, safeBottom: 0, calm: false, lang: 'en' as const, tr: () => '' }, view: GameView = { ...v, camX: left, streetW: wide, place, placeBlend: 0, dist: 0, texts: [], nears: undefined, coming: undefined, thumb: undefined, sights: [], tonight: undefined, rare: undefined };
    this.ground = Math.round(H * PAVEMENT); this.o = { ...this.o, place }; art.resize(W, H, k * Math.max(1, 3.6 / wide)); for (const _ of [0, 1]) { g.setTransform(k, 0, 0, k, 0, 0); art.render(g, view, opt); } this.ctx.drawImage(off, 0, 0, W, H);
  }
  /** Something that stands behind the pavement: it is cut off where the pavement begins. */
  behind(f: () => void, y = this.ground): void { const { ctx } = this; ctx.save(); ctx.beginPath(); ctx.rect(-10, -10, W + 20, y + 10); ctx.clip(); f(); ctx.restore(); this.p.begin(3); this.p.line(poly([-8, y, W / 2, y + 1, W + 8, y], false), 5); }
  png(): string { return this.c.toDataURL('image/png').split(',')[1]!; }
}

/** The hand of the game, with a marker that has been used before: its corners are round. So it stays clean when it is as large as a hand. */
function write(ctx: Ctx, text: string, x: number, y: number, size: number, o: TextOpts): void {
  const fill = ctx.fill.bind(ctx) as () => void; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = o.color ?? INK;
  ctx.fill = (() => { fill(); ctx.stroke(); }) as typeof ctx.fill; try { drawText(ctx, text, x, y, size, o); } finally { ctx.fill = fill as typeof ctx.fill; ctx.restore(); }
}
/** The ways to break a caption into at most three lines. Where gallery.json has broken it already, only after a full stop, or a long line in the middle; never so that a short word stands alone. */
function breaks(text: string): string[] {
  const words = text.split(/( |\n)/), have = text.split('\n').length, out = [text], put = (is: number[]): string => words.map((w, i) => (is.includes(i) ? '\n' : w)).join(''), at = words.flatMap((w, i) => (w === ' ' ? [i] : []));
  const fits = (q: string): boolean => have === 1 || q.split('\n').every(l => l.length >= 9 || text.split('\n').includes(l) || l.endsWith('.'));
  if (have < 3) for (const i of at) out.push(put([i])); if (have < 2) for (const i of at) for (const j of at) if (j > i) out.push(put([i, j])); return out.filter(fits);
}
// A stop and an apostrophe need more room here than in small writing, or they grow together with the letter beside them. Only in this tool: the game has its own.
for (const [c, l, w] of [['.', 5, 6], [',', 4, 5], ["'", 3, 9]] as const) { const g = glyph(c)!; g.x0 -= l; g.w += w; }
// And what stands above a letter stands a little higher, or two dots become a hat.
for (const c of 'àáâãäåèéêëìíîïñòóôõöùúûüÀÁÂÃÄÈÉÊËÌÍÒÓÔÕÖÙÚÜ') { const g = glyph(c), n = glyph(c.normalize('NFD')[0]! === 'i' ? 'ı' : c.normalize('NFD')[0]!)!.strokes.length, two = 'äëïöüÄËÖÜ'.includes(c); g?.strokes.slice(n).forEach((q, i) => { q.p = q.p.map((v, k) => (k % 2 ? v - 8 : two ? v + (i ? 5 : -5) : v)); }); }
