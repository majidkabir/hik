// Band C of the further things, from 1760 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import { type Base, C, circle } from './further/kit';
import * as duckling from './further/duckling';
import * as geese from './further/geese';
import * as bucket from './further/bucket';
import * as scooters from './further/scooters';
import * as blower from './further/blower';
import { BLOWER } from '../core/tuning';
import * as stairs from './further/stairs';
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
    case 'bucket': { const c = p.ctx; c.save(); c.translate(o.w * 50, 0); bucket.draw(c, { ...base(p, o, e), ...(o.swing ?? { angle: 0.4, speed: 1 }), hook: 3.2 }); p.tube({ closed: false, p: [0, -326, 0, -760, 0, -1200] }, 3, C.sun, e.lw * 0.8); p.shape(circle(0, -322, 9), C.steel, e.lw); p.fill(circle(0, -322, 2.6), p.ink); c.restore(); return true; } // its hook is over the middle: a pulley, and the rope goes on up out of the picture, to wherever he is
    case 'scooters': scooters.draw(p.ctx, { ...base(p, o, e), kid: o.kid, bell: o.bell, whee: o.whee }); return true;
    case 'blower': { const c = p.ctx; c.save(); c.translate(BLOWER.reach * 100, 0); blower.draw(c, { ...base(p, o, e), rev: o.blow?.rev, on: o.blow?.on ?? 1, reach: BLOWER.reach + 0.3 }); c.restore(); return true; } // he stands at the far end of it
    case 'stairs': stairs.draw(p.ctx, { ...base(p, o, e), lit: o.lit, since: o.since }); return true;
    default: return false;
  }
}
