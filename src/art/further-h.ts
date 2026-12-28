// Band H of the further things, from 3570 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { HikView, ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import { type Base, C } from './further/kit';
import * as drum from './further/drum';
import * as film from './further/film';
import * as followers from './further/followers';
import * as icecream from './further/icecream';
import * as roofs from './further/roofs';
import * as skates from './further/skates';
import * as wind from './further/wind';
import type { Pose } from './hik';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** Who walks behind him. Origin: the pavement under his feet. When he falls they sit down and wait. */
export function train(p: Pen, h: HikView, t: number, lw: number, calm: boolean): void {
  const c = p.ctx, up = h.mode === 'air' ? Math.sin(Math.min(1, h.airT) * Math.PI) : 0, leave = h.fall ? Math.min(1, h.fall.t / 0.4) : 0;
  for (const f of [...h.train ?? []].sort((a, b) => b.behind - a.behind)) { c.save(); c.translate(-f.behind * 100 - (1 - f.join) * 60, -f.up * 100 * (1 - leave * 0.3)); followers.draw(c, { t, lw, calm, pen: p, who: f.who, air: up, join: f.join, help: f.help, leave }); c.restore(); }
}
/** What the ice-cream van has put on his hat. Origin: the middle of its brim. */
export const onTheHat = (p: Pen, count: number, lw: number): void => icecream.draw(p.ctx, { t: 0, lw, pen: p, mode: 'hat', count });
/** He has roller skates on: stiff knees, whatever his thumb does, and one foot after the other. */
export function onWheels(pose: Pose, h: HikView, t: number, calm: boolean): void {
  const s = calm ? 0.5 : Math.sin(t * 6), air = h.mode === 'air';
  pose.legs = 28; pose.body = Math.max(pose.body, 69); pose.bend = 0; pose.footL = [-15 - (air ? 0 : 5 * Math.max(0, -s)), air ? 4 : 3 * Math.max(0, -s), 0]; pose.footR = [15 + (air ? 0 : 5 * Math.max(0, s)), air ? 2 : 3 * Math.max(0, s), 0];
  if (!air && !h.holding) { pose.lean = 0.1 + s * 0.05; pose.handL = [-31, 26 + s * 8]; pose.handR = [29, 24 - s * 6]; pose.eyes = 'wide'; pose.mouth = 'wavy'; }
}
/** The skates themselves, one under each foot. Origin: 9 cm under his feet. */
export function skatesOn(p: Pen, h: HikView, pose: Pose, lw: number, calm: boolean, t: number): void {
  const c = p.ctx, land = h.mode === 'air' ? 0 : h.sinceLand < 0.25 ? h.sinceLand / 0.25 : 0;
  for (const f of [pose.footL, pose.footR]) { c.save(); c.translate(f[0] + pose.dx, 9 - f[1]); skates.draw(c, { t, lw, calm, pen: p, mode: 'worn', roll: h.wheels!.roll, left: h.wheels!.left, land }); c.restore(); }
}
/** The cut: the page shuts like a clapperboard, k 0..1, and opens again. */
export function clapper(ctx: CanvasRenderingContext2D, w: number, h: number, k: number): void {
  const e = k * k * (3 - 2 * k), half = h * 0.52 * e, bar = Math.min(half, w * 0.13);
  ctx.save(); ctx.fillStyle = C.dark; ctx.fillRect(0, 0, w, half); ctx.fillRect(0, h - half, w, half);
  for (const [y, d] of [[half - bar, 1], [h - half, -1]] as const) { ctx.save(); ctx.beginPath(); ctx.rect(0, y, w, bar); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(0, y, w, bar); ctx.fillStyle = C.dark; for (let x = -bar; x < w + bar; x += bar * 1.5) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + bar * 0.75, y); ctx.lineTo(x + bar * 0.75 + d * bar * 0.6, y + bar); ctx.lineTo(x + d * bar * 0.6, y + bar); ctx.fill(); } ctx.restore(); }
  ctx.restore();
}
/** Draws it if it is one of these. */
export function bandH(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'followers': followers.draw(p.ctx, { ...base(p, o, e), who: 'cat', leave: 1 }); return true; // it sits, and looks at him
    case 'icecream': icecream.draw(p.ctx, { ...base(p, o, e), ...o.tune }); return true;
    case 'wind': wind.draw(p.ctx, { ...base(p, o, e), mode: o.gale?.len ? 'gust' : 'flag', wind: o.gale?.blows ?? -1, turn: o.gale?.turn, len: o.gale?.len }); return true;
    case 'skates': if (o.rolls === undefined) { skates.draw(p.ctx, { ...base(p, o, e), mode: 'pair' }); return true; } if (o.rolls < 1) for (const dx of [-14, 14]) { p.ctx.save(); p.ctx.translate(dx, 0); skates.draw(p.ctx, { ...base(p, o, e), mode: 'worn', off: o.rolls, roll: o.rolls * 3 }); p.ctx.restore(); } return true;
    case 'drum': drum.draw(p.ctx, { ...base(p, o, e), ...o.skin }); return true;
    case 'roofs': roofs.draw(p.ctx, { ...base(p, o, e), ...o.parked, at: undefined, pressX: o.parked?.at }); return true;
    case 'film': film.draw(p.ctx, { ...base(p, o, e), ...o.set, says: e.tr('wordTake') }); return true;
    default: return false;
  }
}
