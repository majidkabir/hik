// Band J of the further things, from 5100 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as desk from './further/desk';
import * as eraser from './further/eraser';
import * as everything from './further/everything';
import * as hand from './further/hand';
import * as house from './further/house';
import * as joggerwalks from './further/joggerwalks';
import * as lampsabed from './further/lampsabed';
import * as moon from './further/moon';
import * as preben from './further/preben';
import * as statue from './further/statue';
import { SIZE } from '../core/tuning';

/** Draws it if it is one of these. cone: one of the old cones, for the long row. */
export function bandJ(p: Pen, o: ObstacleView, e: Env, cone: (x: number) => void): boolean {
  const c = p.ctx, f = o.far ?? { over: 0 }, base: Base = { t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p }, at = (x: number, draw: () => void): void => { c.save(); c.translate(x, 0); draw(); c.restore(); };
  switch (o.id) {
    case 'statue': statue.draw(c, { ...base, h: SIZE.statue.hi, stars: 5, scare: f.over, proud: f.over }); return true;
    case 'lampsabed': at(0, () => { c.scale(0.67, 0.7); lampsabed.draw(c, { ...base, stir: f.over }); }); return true;
    case 'moon': moon.draw(c, { ...base, lo: SIZE.moon.lo, duck: f.over }); return true;
    case 'hand': hand.draw(c, { ...base, what: 'bin', done: f.done, away: f.away }); return true;
    case 'eraser': if (!f.hidden) at(o.w * 100, () => eraser.draw(c, { ...base, near: f.over })); return true;
    case 'desk': // the paper ends 2.6 m before the sharpener, and begins again as far behind it
      at(-260, () => { c.beginPath(); c.rect(-40, -300, 760, 342); c.clip(); desk.draw(c, { ...base, what: 'edge', len: 6.6 }); }); at(-190, () => desk.draw(c, { ...base, what: 'ruler', len: 5 })); desk.draw(c, { ...base, what: 'sharpener', chew: f.over }); return true;
    case 'everything':
      at(-120, () => everything.draw(c, { ...base, what: 'banner', count: 397 })); at(-25, () => everything.draw(c, { ...base, what: 'rope' }));
      for (const x of [0, 50]) at(x, () => cone(0)); at(75, () => { c.translate(0, -66); everything.draw(c, { ...base, what: 'tag', n: 97, hit: f.over }); });
      return true;
    case 'preben': at(o.w * 50, () => preben.draw(c, { ...base, hm: f.hm, turn: f.turn })); return true;
    case 'joggerwalks': joggerwalks.draw(c, { ...base, speak: f.over, says: e.tr('joggerSays') }); return true;
    case 'house': house.draw(c, { ...base, pass: f.pass, gone: f.away }); return true;
    default: return false;
  }
}
