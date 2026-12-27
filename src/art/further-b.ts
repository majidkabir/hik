// Band B of the further things (from 1050 m), in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as gate from './further/gate';
import * as pram from './further/pram';
import * as trolley from './further/trolley';
import * as crossing from './further/crossing';
import type { Pose } from './hik';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });
const hump = (v: number | undefined): number => (v === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, v)))); // 0..1 through something that comes and goes

/** He sits in a shopping trolley: knees up, hands on the rim or in the air, and very pleased with himself. */
export function inCart(pose: Pose, cart: { t: number }, t: number, calm: boolean): void {
  const s = calm ? 0 : Math.sin(t * 6.1), up = cart.t < 0.5 || (!calm && Math.sin(t * 1.7) > 0.4);
  pose.legs = 10; pose.footL = [-9, 0, 0]; pose.footR = [11, 0, 0]; pose.lean = 0.04 + s * 0.02;
  pose.handL = up ? [-27, 50 + s * 4] : [-24, 20]; pose.handR = up ? [26, 53 - s * 4] : [25, 22];
  pose.eyes = 'proud'; pose.mouth = cart.t < 0.3 ? 'hic' : 'smug';
}
/** The trolley that he sits in, with him in it: `him` draws him with his feet at the origin. */
export function withHim(p: Pen, o: ObstacleView, e: Env, him: () => void): void {
  trolley.draw(p.ctx, { ...base(p, o, e), ride: true, roll: o.x, inside: () => { const c = p.ctx; c.save(); c.translate(o.w * 50, -36); him(); c.restore(); } });
}
/** Draws it if it is one of these. */
export function bandB(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'gate': gate.draw(p.ctx, { ...base(p, o, e), open: o.open, hear: o.heard === undefined || o.open !== undefined && o.open >= 1 ? 0 : Math.max(0.06, o.heard), deaf: hump(o.deaf) }); return true;
    case 'pram': pram.draw(p.ctx, { ...base(p, o, e), stir: hump(o.stir), awake: o.awake }); return true;
    case 'trolley': trolley.draw(p.ctx, { ...base(p, o, e), ride: o.act > 0, roll: o.x, tip: o.tip }); return true;
    case 'crossing': crossing.draw(p.ctx, { ...base(p, o, e), light: o.light, change: o.change, car: o.car }); return true;
    default: return false;
  }
}
