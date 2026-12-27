// Band F of the further things, from 2500 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it, and what they do to the way he looks.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { GameView, HikView, ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Pose } from './hik';
import type { Base } from './further/kit';
import * as band from './further/band';
import * as bubble from './further/bubble';
import * as carpet from './further/carpet';
import * as castle from './further/castle';
import * as feather from './further/feather';
import * as revolving from './further/revolving';
import * as springs from './further/springs';
import * as fountain from './further/fountain';
import * as plank from './further/plank';
import * as walkway from './further/walkway';
import { WALKWAY } from '../core/tuning';
import { clamp, poly } from './pen';
import { seg } from './further/kit';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** Draws it if it is one of these. */
export function bandF(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'walkway': walkway.draw(p.ctx, { ...base(p, o, e), len: o.w, speed: 2.6, on: o.act }); return true;
    case 'carpet': { const c = p.ctx; c.save(); c.translate(o.w * 100, 0); underCarpet(p, (o.f?.len ?? o.w) * 100, e); carpet.draw(c, { ...base(p, o, e), lw: e.lw * 0.5, full: o.w, len: o.f?.len, on: o.act }); c.restore(); return true; } // it is fixed at its far end
    case 'band': band.draw(p.ctx, { ...base(p, o, e), t: o.f?.beat ?? o.t, who: o.f?.who, awe: o.f?.awe }); return true;
    case 'fountain': fountain.draw(p.ctx, { ...base(p, o, e), jets: o.f?.jets }); return true;
    case 'castle': castle.draw(p.ctx, { ...base(p, o, e), spot: o.f?.spot, press: o.f?.press, done: o.f?.done }); return true;
    case 'feather': { const c = p.ctx, b = base(p, o, e); feather.draw(c, { ...b, mode: 'window' }); return true; } // the feather itself is drawn over him (skin)
    case 'revolving': revolving.draw(p.ctx, { ...base(p, o, e), turn: o.f?.turn, far: o.f?.far, spat: o.f?.spat, wrong: o.f?.wrong }); return true;
    case 'springs': springs.draw(p.ctx, base(p, o, e)); return true;
    case 'plank': plank.draw(p.ctx, { ...base(p, o, e), len: o.w, hikX: o.f?.hikX, wobble: o.f?.wobble }); return true;
    case 'bubble': { const c = p.ctx, up = o.f?.y !== undefined; c.save(); c.translate(o.w * 50 + (o.f?.from ?? 0) * 100, 0); bubble.draw(c, { ...base(p, o, e), pot: true, pop: up ? 1 : 0 }); c.restore(); return true; } // once it is up, only its pot is left here
    default: return false;
  }
}
/** The revolving door with him in it, between the wings behind him and those in front. `at`: how far in he is, metres. */
export function inDoor(p: Pen, o: ObstacleView, e: Env, at: number, him: () => void): void { revolving.draw(p.ctx, { ...base(p, o, e), turn: o.f?.turn, far: o.f?.far, inside: () => { const c = p.ctx; c.save(); c.translate(at * 100, 0); him(); c.restore(); } }); }
/** What is drawn over him: the bubble that he is in, or that was round him a moment ago; the feather that is looking for his nose. Origin: the pavement under its front edge. */
export function skin(p: Pen, o: ObstacleView, e: Env): void {
  const c = p.ctx; c.save(); if (o.id === 'feather') { c.translate((o.f!.from ?? 0) * 100, 0); feather.draw(c, { ...base(p, o, e), mode: 'feather', y: o.f!.y, tickle: o.f!.tickle }); c.restore(); return; }
  c.translate(o.w * 50, 0); bubble.draw(c, { ...base(p, o, e), y: o.f!.y, pop: o.f!.pop }); c.restore();
}
/** The carpet seen a little from above: the drawing has only its edge, and that is not red enough for anybody. */
function underCarpet(p: Pen, len: number, e: Env): void {
  if (len < 4) return;
  p.shape(poly([-len, 7, 0, 7, 0, 30, -len, 30]), '#f5222d', e.lw * 0.5); if (p.halo <= 0) seg(p, [-len + 2, 25, -len / 2, 25.5, -2, 25], e.lw * 0.5, '#ffcc00');
}
/** Metres that spring shoes hold him up. */
export const SPRUNG = 0.17;
/** A spring under each of his feet, pressed together for a moment when he lands. Origin: as for him, between his feet, and he stands SPRUNG higher. */
export function onSprings(p: Pen, h: HikView, pose: Pose, lw: number, calm: boolean): void {
  const c = p.ctx, press = h.mode === 'air' ? 0 : clamp(1 - h.sinceLand / 0.15) * 0.5;
  for (const f of [pose.footL, pose.footR]) { c.save(); c.translate(f[0] + pose.dx, SPRUNG * 100 - f[1]); springs.draw(c, { pen: p, t: 0, lw, calm, mode: 'worn', lift: SPRUNG, squash: press }); c.restore(); }
}
/** How he looks while one of them has him. */
export function poseF(pose: Pose, v: GameView, calm: boolean): void {
  const h = v.hik, on = (id: ObstacleView['id']): ObstacleView | undefined => v.obstacles.find((o) => o.id === id && h.x >= o.x && h.x < o.x + o.w);
  if (h.mode === 'walk' && !h.holding && on('carpet')) { // proud: chest out, one hand for the crowd that is not there, and his feet lifted higher than they need to be
    pose.eyes = 'proud'; pose.mouth = 'smug'; pose.lean = -0.09; pose.lookX = 0.2; pose.lookY = -0.4; pose.body = 73; pose.legs += calm ? 0 : 1.5 * Math.abs(Math.sin(h.stride)); pose.handL = [-20, 58 + (calm ? 0 : 5 * Math.sin(v.t * 5))];
  }
  if (v.obstacles.some((o) => o.id === 'bubble' && o.f?.y !== undefined && o.f.pop === undefined)) { // in the bubble: nothing under his feet, and nobody has told them
    const s = calm ? 0 : Math.sin(v.t * 4); pose.eyes = 'wide'; pose.mouth = 'dots'; pose.lookY = 0.7; pose.lean = s * 0.06; pose.footL = [-11, 4 + s * 3, 0.2]; pose.footR = [11, 4 - s * 3, -0.2]; pose.handL = [-26, 44 + s * 5]; pose.handR = [25, 42 - s * 5];
  }
}
/** Metres that he stands higher than the pavement, because of what he stands on. Its ends are ramps. */
export function liftF(v: GameView): number {
  const x = v.hik.x, q = v.obstacles.find((o) => o.id === 'walkway' && x > o.x - 0.26 && x < o.x + o.w + 0.26);
  return q ? WALKWAY.high * clamp(Math.min(x - q.x + 0.26, q.x + q.w + 0.26 - x) / 0.38) : 0;
}
