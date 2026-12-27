// Band G (3000 to 3500 m): the drawings of src/art/further/, given what the rules say (ObstacleView, HikView). Local units are centimetres, the origin is on the pavement at the front edge.
import type { BandG, ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import { draw as snail } from './further/snail';

/** Width, underside and top, for the gallery and the stickers; and there: the middle and the width of the picture, in centimetres. */
export const SIZE_G: Record<BandG, [number, number, number]> = {
  snail: [0.42, 0, 0.32],
};
export const STICKER_G: Record<BandG, [number, number]> = {
  snail: [21, 80],
};

/** Draws it if it is one of these. */
export function bandG(p: Pen, o: ObstacleView, e: Env): boolean {
  const b: Base = { pen: p, t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx }, c = p.ctx;
  switch (o.id) {
    case 'snail': snail(c, { ...b, pass: o.off ?? 0, shy: o.squash ?? 0 }); return true;
    default: return false;
  }
}
