// Band B of the further things, from 1310 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { HikView, ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as squeak from './further/squeak';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** Draws it if it is one of these. */
export function bandC(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'squeak': squeak.draw(p.ctx, { ...base(p, o, e), open: o.unwrapped, taken: (o.unwrapped ?? 0) >= 1 }); return true;
    default: return false;
  }
}
/** The new shoe on his foot, where the sock was, once the parcel has let go of it (0.35 s of the 20): how far it is through a squeak. It gives at every second step. Not there: he has none on. */
export function shoeOn(h: HikView): number | undefined {
  if (h.squeak === undefined || h.squeak > 19.65) return undefined;
  const s = ((h.stride / Math.PI) % 2 + 2) % 2;
  return h.mode === 'walk' && s < 0.45 ? s / 0.45 : 0;
}
