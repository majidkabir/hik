// Band B of the further things (from 1050 m), in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as gate from './further/gate';
import * as pram from './further/pram';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });
const hump = (v: number | undefined): number => (v === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, v)))); // 0..1 through something that comes and goes

/** Draws it if it is one of these. */
export function bandB(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'gate': gate.draw(p.ctx, { ...base(p, o, e), open: o.open, hear: o.heard === undefined || o.open !== undefined && o.open >= 1 ? 0 : Math.max(0.06, o.heard), deaf: hump(o.deaf) }); return true;
    case 'pram': pram.draw(p.ctx, { ...base(p, o, e), stir: hump(o.stir), awake: o.awake }); return true;
    default: return false;
  }
}
