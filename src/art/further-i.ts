// Band I of the further things, from 4000 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { HikView, ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as cold from './further/cold';
import * as gum from './further/gum';
import * as musician from './further/musician';
import * as owl from './further/owl';
import * as scarecrow from './further/scarecrow';
import * as zebra from './further/zebra';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** His breath in the cold, at his mouth. */
export const breathAt = (p: Pen, b: NonNullable<HikView['breath']>, t: number, lw: number, calm: boolean): void => cold.draw(p.ctx, { t, lw, calm, pen: p, mode: 'breath', n: b.n, k: b.k, burst: b.burst });
/** Draws it if it is one of these. */
export function bandI(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'scarecrow': { const c = p.ctx; c.save(); c.translate(o.w * 50, 0); scarecrow.draw(c, { ...base(p, o, e), greet: o.greet, says: e.tr('greets') }); c.restore(); return true; }
    case 'musician': musician.draw(p.ctx, { ...base(p, o, e), wait: !o.busker?.on, ready: o.busker?.ready, beat: e.calm || !o.busker?.on ? undefined : o.busker.beat, glad: o.busker?.glad, stop: o.busker?.stop }); return true;
    case 'owl': { const c = p.ctx; c.save(); c.translate(o.w * 50, 0); owl.draw(c, { ...base(p, o, e), breath: o.owl?.breath, hoot: o.owl?.hoot, after: o.owl?.after, says: e.tr('owlSays') }); c.restore(); return true; }
    case 'cold': cold.draw(p.ctx, { ...base(p, o, e), mode: 'corner', reach: o.act }); return true;
    case 'zebra': zebra.draw(p.ctx, { ...base(p, o, e), wary: o.kick === undefined ? o.act : 0, kick: o.kick }); return true;
    case 'gum': { const c = p.ctx; c.save(); c.translate(15, 0); gum.draw(c, o.gum ? { ...base(p, o, e), mode: 'string', ...o.gum } : { ...base(p, o, e), mode: 'spot' }); c.restore(); return true; }
    default: return false;
  }
}
