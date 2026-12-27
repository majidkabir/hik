// Band H of the further things, from 3570 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { HikView, ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as followers from './further/followers';
import * as icecream from './further/icecream';
import * as wind from './further/wind';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** Who walks behind him. Origin: the pavement under his feet. When he falls they sit down and wait. */
export function train(p: Pen, h: HikView, t: number, lw: number, calm: boolean): void {
  const c = p.ctx, up = h.mode === 'air' ? Math.sin(Math.min(1, h.airT) * Math.PI) : 0, leave = h.fall ? Math.min(1, h.fall.t / 0.4) : 0;
  for (const f of [...h.train ?? []].sort((a, b) => b.behind - a.behind)) { c.save(); c.translate(-f.behind * 100 - (1 - f.join) * 60, -f.up * 100 * (1 - leave * 0.3)); followers.draw(c, { t, lw, calm, pen: p, who: f.who, air: up, join: f.join, help: f.help, leave }); c.restore(); }
}
/** What the ice-cream van has put on his hat. Origin: the middle of its brim. */
export const onTheHat = (p: Pen, count: number, lw: number): void => icecream.draw(p.ctx, { t: 0, lw, pen: p, mode: 'hat', count });
/** Draws it if it is one of these. */
export function bandH(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'followers': followers.draw(p.ctx, { ...base(p, o, e), who: 'cat', leave: 1 }); return true; // it sits, and looks at him
    case 'icecream': icecream.draw(p.ctx, { ...base(p, o, e), ...o.tune }); return true;
    case 'wind': wind.draw(p.ctx, { ...base(p, o, e), mode: o.gale?.len ? 'gust' : 'flag', wind: o.gale?.blows ?? -1, turn: o.gale?.turn, len: o.gale?.len }); return true;
    default: return false;
  }
}
