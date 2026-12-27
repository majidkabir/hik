// Band G (3000 to 3500 m): the drawings of src/art/further/, given what the rules say (ObstacleView, HikView). Local units are centimetres, the origin is on the pavement at the front edge.
import type { BandG, GameView, ObstacleView } from '../contract';
import { canvas, type Pen, Shelf } from './pen';
import type { Env } from './things';
import { CRYSTAL } from '../core/tuning';
import type { Base } from './further/kit';
import { draw as wedding } from './further/wedding';
import { draw as yesterday } from './further/yesterday';
import { draw as torch } from './further/torch';
import { draw as crystal } from './further/crystal';
import { draw as drawbridge } from './further/drawbridge';
import { draw as moles } from './further/moles';
import { draw as sweeper } from './further/sweeper';
import { draw as snail } from './further/snail';

/** Width, underside and top, for the gallery and the stickers; and there: the middle and the width of the picture, in centimetres. */
export const SIZE_G: Record<BandG, [number, number, number]> = {
  snail: [0.42, 0, 0.32],
  sweeper: [0.4, 0, 2],
  moles: [6.65, 0, 0.3],
  drawbridge: [4.6, 0, 0.05],
  crystal: [0.6, 0, 1.25],
  torch: [0.7, 0, 1.85],
  yesterday: [0.5, 0, 1.2],
  wedding: [6.5, 0, 1.9],
};
export const STICKER_G: Record<BandG, [number, number]> = {
  snail: [21, 80],
  sweeper: [150, 420],
  moles: [35, 150],
  drawbridge: [230, 640],
  crystal: [-100, 380],
  torch: [10, 330],
  yesterday: [25, 190],
  wedding: [330, 760],
};

const shelf = new Shelf<{ c: HTMLCanvasElement; k: number }>(12e6);
/** A picture that is made once and shown again, as large as it is seen now. box: left, top, right and bottom in centimetres. */
function kept(p: Pen, name: string, [l, t, r, b]: [number, number, number, number], f: () => void): void {
  const c = p.ctx, m = c.getTransform(), k = Math.ceil(Math.hypot(m.a, m.b) * 20) / 20, key = `${name}|${p.halo > 0 ? 'h' : ''}${p.mono}${p.ink}${p.paper}|${k}`;
  let q = shelf.get(key);
  if (!q) { const s = canvas((r - l) * k, (b - t) * k), g = s.getContext('2d')!; g.scale(k, k); g.translate(-l, -t); p.ctx = g; f(); p.ctx = c; q = shelf.put(key, { c: s, k }); }
  c.drawImage(q.c, l, t, q.c.width / k, q.c.height / k);
}

/** Draws it if it is one of these. */
export function bandG(p: Pen, o: ObstacleView, e: Env): boolean {
  const b: Base = { pen: p, t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx }, c = p.ctx;
  switch (o.id) {
    case 'wedding': { // the table, the guests and the flags are made once for each guest that he is near, and kept: it is forty times a snail
      const n = Math.max(1, Math.round((o.w * 100 - 330) / 100)), gap = (o.w * 100 - 400) / Math.max(1, n - 1), i = o.at === undefined ? -1 : Math.round((o.at * 100 - 140) / gap), near = i >= 0 && i < n && Math.abs(140 + i * gap - o.at! * 100) < 85, s = { ...b, len: o.w, cake: o.off };
      kept(p, `wedding${near ? i : ''}${(o.off ?? 0) > 0.35 ? 'c' : ''}`, [-20, -290, o.w * 100 + 30, 12], () => wedding(p.ctx, { ...s, calm: true, step: 0, hikX: near ? (140 + i * gap) / 100 : undefined, cake: (o.off ?? 0) > 0.35 ? 1 : 0, part: 'still' }));
      wedding(c, { ...s, hikX: o.at, rice: o.act, part: 'live' }); return true;
    }
    case 'yesterday': c.save(); c.translate(25, 0); yesterday(c, { ...b, ...o.pale }); c.restore(); return true;
    case 'torch': torch(c, { ...b, ...o.beam }); return true;
    case 'crystal': c.save(); c.translate(-CRYSTAL.stands * 100, 0); crystal(c, { ...b, ...o.shop }); c.restore(); return true;
    case 'drawbridge': drawbridge(c, { ...b, ...o.bridge }); return true;
    case 'moles': for (const h of o.hills ?? []) { c.save(); c.translate(h.x * 100, 0); moles(c, { ...b, t: o.t + h.x, crack: h.crack, pop: h.pop, load: h.load }); c.restore(); } return true;
    case 'sweeper': sweeper(c, { ...b, ...o.sweep }); return true;
    case 'snail': snail(c, { ...b, pass: o.off ?? 0, shy: o.squash ?? 0 }); return true;
    default: return false;
  }
}

/** The hole that he fell into, if it was the water between the halves of a drawbridge. */
export function waterOf(v: GameView): { x: number; w: number } | undefined {
  const q = v.hik.fall?.by === 'drawbridge' ? v.obstacles.find((o) => o.id === 'drawbridge' && o.bridge && v.hik.x > o.x && v.hik.x < o.x + o.w) : undefined;
  return q && { x: q.x + (q.w - q.bridge!.gap) / 2, w: q.bridge!.gap };
}
