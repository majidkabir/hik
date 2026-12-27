// Band D of the further things, from 2050 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as drone from './further/drone';
import * as garage from './further/garage';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** Draws it if it is one of these. */
export function bandD(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'drone': { const c = p.ctx; if ((o.leaves ?? 0) >= 1) return true; c.save(); c.translate(o.w * 50, 0); drone.draw(c, { ...base(p, o, e), y: 1.95, left: o.stays, bonk: o.bonk, away: o.leaves }); c.restore(); return true; } // it bobs 3 cm
    case 'garage': garage.draw(p.ctx, { ...base(p, o, e), gap: o.roll?.gap, dir: o.roll?.dir }); return true;
    default: return false;
  }
}
