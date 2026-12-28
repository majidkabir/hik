// Band I of the further things, from 4000 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { HikView, ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as arcade from './further/arcade';
import * as cold from './further/cold';
import * as gum from './further/gum';
import * as marathon from './further/marathon';
import * as musician from './further/musician';
import * as neon from './further/neon';
import * as owl from './further/owl';
import * as queue from './further/queue';
import * as scarecrow from './further/scarecrow';
import * as zebra from './further/zebra';
import { turned } from './lettering';
import { ARCADE, MARATHON, QUEUE } from '../core/tuning';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** His breath in the cold, at his mouth. */
export const breathAt = (p: Pen, b: NonNullable<HikView['breath']>, t: number, lw: number, calm: boolean): void => cold.draw(p.ctx, { t, lw, calm, pen: p, mode: 'breath', n: b.n, k: b.k, burst: b.burst });
/** The neon sign: on a page that is turned round it is hung the other way about, so that it still reads HIK; the letter that he comes to first is the K then, and it is the first to go. */
const readable = (n: ObstacleView['neon']): ObstacleView['neon'] => (n && turned.on ? { drop: [n.drop[2], n.drop[1], n.drop[0]], flick: [n.flick[2], n.flick[1], n.flick[0]] } : n);
/** Where he is in the arcade, and whatever else is at x (metres from its front): so high up, and 1 upright .. -1 with its feet on the ceiling. */
export const vaultAt = (len: number, x: number): { y: number; turn: number } => arcade.wayOf({ t: 0, lw: 1, calm: true, len }, x);
/** How high he is drawn there: from a certain height on lower than he is, so that he does not go through the pavement. */
export const eased = (y: number): number => (y < ARCADE.eases ? y : ARCADE.eases + (y - ARCADE.eases) * ARCADE.part);
/** Draws it if it is one of these. */
export function bandI(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'scarecrow': { const c = p.ctx; c.save(); c.translate(o.w * 50, 0); scarecrow.draw(c, { ...base(p, o, e), greet: o.greet, says: e.tr('greets') }); c.restore(); return true; }
    case 'musician': musician.draw(p.ctx, { ...base(p, o, e), wait: !o.busker?.on, ready: o.busker?.ready, beat: e.calm || !o.busker?.on ? undefined : o.busker.beat, glad: o.busker?.glad, stop: o.busker?.stop }); return true;
    case 'owl': { const c = p.ctx; c.save(); c.translate(o.w * 50, 0); owl.draw(c, { ...base(p, o, e), breath: o.owl?.breath, hoot: o.owl?.hoot, after: o.owl?.after, says: e.tr('owlSays') }); c.restore(); return true; }
    case 'cold': cold.draw(p.ctx, { ...base(p, o, e), mode: 'corner', reach: o.act }); return true;
    case 'zebra': zebra.draw(p.ctx, { ...base(p, o, e), wary: o.kick === undefined ? o.act : 0, kick: o.kick }); return true;
    case 'gum': { const c = p.ctx; c.save(); c.translate(15, 0); gum.draw(c, o.gum ? { ...base(p, o, e), mode: 'string', ...o.gum } : { ...base(p, o, e), mode: 'spot' }); c.restore(); return true; }
    case 'arcade': arcade.draw(p.ctx, { ...base(p, o, e), len: o.w, hikX: o.at, from: e.seen?.[0], to: e.seen?.[1] }); return true;
    case 'marathon': { const c = p.ctx; for (let i = MARATHON.bunch - 1; i >= 0; i--) { c.save(); c.translate(i * MARATHON.apart * 100, 0); marathon.draw(c, { ...base(p, o, e), n: (o.nth ?? 0) * MARATHON.bunch + i + 1, tired: (o.nth ?? 0) / 6, awe: o.awe }); c.restore(); } return true; }
    case 'neon': { const n = readable(o.neon), c = p.ctx; c.save(); if (turned.on) { c.translate(o.w * 100, 0); c.scale(-1, 1); } neon.draw(c, { ...base(p, o, e), drop: n?.drop, flick: n?.flick }); c.restore(); return true; }
    case 'queue': { const c = p.ctx, q = o.queue; c.save(); c.translate(o.w * 100 + 8, 0); queue.draw(c, { ...base(p, o, e), n: 'door', open: q ? Math.max(0, 1 - Math.abs(q.step - 0.5) * 2) : 0 }); c.restore(); for (let n = 5; n >= 0; n--) { c.save(); c.translate(n * QUEUE.apart * 100, 0); queue.draw(c, { ...base(p, o, e), n: n as 0 | 1 | 2 | 3 | 4 | 5, ...q }); c.restore(); } return true; }
    default: return false;
  }
}
