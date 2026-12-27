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
import * as seesaw from './further/seesaw';
import * as flowers from './further/flowers';
import * as watchman from './further/watchman';
import * as sofa from './further/sofa';
import { drawObstacle, jogger } from './things';
import * as lead from './further/lead';
import { LEAD } from '../core/tuning';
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
/** The removal men's sofa with him on it: `him` draws him with his feet at the origin; `at`: how far along it he sits, metres. */
export function onTheSofa(p: Pen, o: ObstacleView, e: Env, t: number, at: number, him: () => void): void {
  sofa.draw(p.ctx, { ...base(p, o, e), walk: o.x, load: Math.min(1, t / 0.2), guest: () => { const c = p.ctx; c.save(); c.translate(at * 100, -95); him(); c.restore(); } });
}
/** The seesaw, and the bin on its far end: standing there, or on its way up and out of the picture, turning over. */
function seesawWithBin(p: Pen, o: ObstacleView, e: Env): void {
  const s = { ...base(p, o, e), w: o.w, tilt: o.tilt ?? 1, fling: o.fling }, c = p.ctx, f = o.fling;
  seesaw.draw(c, s);
  if (f !== undefined && f >= 1) return;
  const at = seesaw.seatOf({ ...s, tilt: f === undefined ? s.tilt : 1 }, 'far'), bin: ObstacleView = { key: o.key + 0.5, id: 'bin', x: 0, w: 0.7, lo: 0, hi: 1, t: o.t, act: f === undefined ? 0 : 1 };
  c.save(); c.translate(at.x * 100, -at.y * 100);
  if (f === undefined) c.rotate(at.rot); else { c.translate(f * 520, -(f * 5.2 - f * f * 1.6) * 100); c.rotate(f * 7); c.globalAlpha *= Math.min(1, (1 - f) * 4); }
  c.translate(-35, 0); drawObstacle(p, bin, e); c.restore();
}
/** Draws it if it is one of these. */
export function bandB(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'gate': gate.draw(p.ctx, { ...base(p, o, e), open: o.open, hear: o.heard === undefined || o.open !== undefined && o.open >= 1 ? 0 : Math.max(0.06, o.heard), deaf: hump(o.deaf) }); return true;
    case 'pram': pram.draw(p.ctx, { ...base(p, o, e), stir: hump(o.stir), awake: o.awake }); return true;
    case 'trolley': trolley.draw(p.ctx, { ...base(p, o, e), ride: o.act > 0, roll: o.x, tip: o.tip }); return true;
    case 'crossing': crossing.draw(p.ctx, { ...base(p, o, e), light: o.light, change: o.change, car: o.car }); return true;
    case 'seesaw': seesawWithBin(p, o, e); return true;
    case 'flowers': flowers.draw(p.ctx, { ...base(p, o, e), w: o.w, puff: o.puff, blown: o.blown }); return true;
    case 'watchman': watchman.draw(p.ctx, { ...base(p, o, e), w: o.w, wake: o.wake, lift: o.lift }); return true;
    case 'sofa': sofa.draw(p.ctx, { ...base(p, o, e), walk: o.x }); return true; // they stand, and wait for somebody to say where it goes
    case 'lead': { lead.draw(p.ctx, { ...base(p, o, e), gap: LEAD.gap, tug: o.tug, glad: o.glad }); const c = p.ctx; c.save(); c.translate(LEAD.gap * 100, 0); jogger(p, { ...o, id: 'jogger', w: 0.5 }, e); c.restore(); return true; } // and she, at the other end of it
    default: return false;
  }
}
