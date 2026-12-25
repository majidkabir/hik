// The paper that the pictures of the shop window are drawn on: 440 x 956 units, 1320 x 2868 pixels. Everything on it comes from the drawing code of the game.
import type { GameView, HikView, ObstacleView, PlaceId, TonightId } from '../src/contract';
import { createArt } from '../src/art';
import { drawHat, drawHik, type Pose, stand } from '../src/art/hik';
import { houseBody, type HousePose, restPose } from '../src/art/house';
import { drawText, layout, type TextOpts } from '../src/art/lettering';
import { canvas, type Ctx, Pen, poly } from '../src/art/pen';
import { INK, PAL } from '../src/art/places';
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
    const art = createArt(), off = canvas(w * k, tall * k), g = off.getContext('2d')!, opt = { w, h: tall, safeTop: 0, safeBottom: 0, calm: true, lang: 'en' as const, tr: (q: string, n?: Record<string, string | number>) => translate('en', q, n) };
    art.resize(w, tall, k); for (const _ of [0, 1]) { g.setTransform(k, 0, 0, k, 0, 0); art.render(g, v, opt); }
    const y = this.ground - Math.round(tall * PAVEMENT); this.ctx.fillStyle = PAL[o.place].sky; this.ctx.fillRect(0, 0, W, H); this.ctx.drawImage(off, 0, y, w, tall);
    if (y > 0) this.ctx.fillRect(0, 0, W, y + 1);
  }
  him(x: number, y: number, k: number, pose: Partial<Pose>, turn = 0, rim = 3.2, seed = 31): void {
    const { ctx, p } = this, o = { ...stand(), noMug: true, ...pose }; ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(k, k); const was = p.amp; p.amp = 0.5; p.fine = 2;
    for (const halo of rim ? [rim, 0] : [0]) { p.halo = halo / k; p.begin(seed); drawHik(p, o, 2.9 / Math.pow(k, 0.55) * 1.35); } p.halo = 0; p.fine = 1; p.amp = was; ctx.restore();
  }
  house(x: number, y: number, k: number, pose: Partial<HousePose> = {}, rim = 3.2): void { // x: the middle of her
    const { ctx, p } = this, o = { ...restPose(), ...pose }, e = { lw: 4.6 / Math.pow(k, 0.6), t: 0, step: 0, calm: true, night: 1, look: 1 as const, hikDx: 0, tr: (q: string) => translate('en', q), ink: INK, biro: false, pal: PAL[1] };
    ctx.save(); ctx.translate(x - 160 * k, y); ctx.scale(k, k); for (const halo of rim ? [rim / k, 0] : [0]) { p.halo = halo; p.begin(13); houseBody(p, o, e); } p.halo = 0; ctx.restore();
  }
  /** What the picture says, where the game writes too: on the pavement. The first letter is the giant's. */
  caption(text: string, o: TextOpts = {}): void {
    const { ctx } = this, top = this.ground + 16, room = H - top - 26, lines = text.split('\n'), t: TextOpts = { weight: 0.17, align: 'center', color: INK, drunk: 0.7, lineHeight: 1, seed: 4, ...o };
    let size = 92; const wide = (): number => Math.max(...lines.map(l => layout(l, size, t).width)); while (size > 20 && (wide() > W - 36 || size * (lines.length - 1 + 0.98) > room)) size--;
    const tall = size * (lines.length - 1 + 0.78), y = top + (room - tall) / 2 + size * 0.77; drawText(ctx, text, W / 2, y, size, t);
  }
  hat(x: number, y: number, k: number, turn: number): void { const { ctx, p } = this; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); for (const halo of [3.2, 0]) { p.halo = halo / k; p.begin(77); drawHat(p, 0, 0, turn, 2.9 / Math.pow(k, 0.55) * 1.35); } p.halo = 0; ctx.restore(); }
  /** Short lines that fly off: a creak, a bump. a: where to, in radians. */
  dash(x: number, y: number, a: number, long = 16, w = 5, color = INK): void { this.p.begin(Math.round(x + y)); const c = Math.cos(a), n = Math.sin(a); this.p.line({ closed: false, p: [x, y, x + c * long * 0.5, y + n * long * 0.5, x + c * long, y + n * long] }, w, color, 0.8); }
  /** Something that stands behind the pavement: it is cut off where the pavement begins. */
  behind(f: () => void, y = this.ground): void { const { ctx } = this; ctx.save(); ctx.beginPath(); ctx.rect(-10, -10, W + 20, y + 10); ctx.clip(); f(); ctx.restore(); this.p.begin(3); this.p.line(poly([-8, y, W / 2, y + 1, W + 8, y], false), 5); }
  png(): string { return this.c.toDataURL('image/png').split(',')[1]!; }
}
