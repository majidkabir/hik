// Band C of the further things, from 1760 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as duckling from './further/duckling';
import * as geese from './further/geese';
import * as photo from './further/photo';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** The lost duckling on his hat. Origin: the top of the hat. */
export const onHisHat = (p: Pen, d: { t: number; air: number }, lw: number, calm: boolean): void => duckling.draw(p.ctx, { t: d.t, lw, calm, pen: p, mode: 'hat', air: d.air });
/** Draws it if it is one of these. */
export function bandD(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'duckling': if (o.home === 0) { duckling.duck(p, 44, 0, 1.02, e.lw, false, 0, false); return true; } duckling.draw(p.ctx, { ...base(p, o, e), mode: o.home === undefined ? 'lost' : 'home', p: o.home }); return true;
    case 'photo': photo.draw(p.ctx, { ...base(p, o, e), ...o.shot }); return true;
    case 'geese': geese.draw(p.ctx, { ...base(p, o, e), wary: o.wary, honk: o.act }); return true;
    default: return false;
  }
}
