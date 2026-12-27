// Band B of the further things, from 1310 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { HikView, ObstacleView } from '../contract';
import type { Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as cure from './further/cure';
import * as kite from './further/kite';
import * as leaves from './further/leaves';
import * as letterbox from './further/letterbox';
import * as mower from './further/mower';
import * as squeak from './further/squeak';
import { MOWER } from '../core/tuning';
import { clamp } from './pen';
import { C, seg } from './further/kit';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** Draws it if it is one of these. */
export function bandC(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'squeak': squeak.draw(p.ctx, { ...base(p, o, e), open: o.unwrapped, taken: (o.unwrapped ?? 0) >= 1 }); return true;
    case 'cure': { // his fence is as long as the breath is to be held; he stands at his gate, at the far end of it
      const c = p.ctx, W = o.w * 100, n = Math.round(W / 20);
      seg(p, [0, -24, W / 2, -25, W - 62, -24], e.lw * 0.9, C.wood);
      for (let i = 0; i <= n; i++) { const x = i * (W - 62) / n; seg(p, [x, 0, x, -34], e.lw * 1.5, i === 0 ? C.red : '#fff'); seg(p, [x, 0, x, -34], e.lw * 0.5); } // the first picket is red: from here
      c.save(); c.translate(W - 70, 0); cure.draw(c, { ...base(p, o, e), advice: 'breath', talk: o.cure?.talk, verdict: o.cure?.verdict }); c.restore(); return true;
    }
    case 'kite': { const c = p.ctx; c.save(); c.translate(-8, 0); kite.draw(c, { ...base(p, o, e), w: (o.string?.w ?? 4) + 0.08, lo: o.string?.lo, hi: o.string?.hi, gust: o.act }); c.restore(); return true; } // its peg stands 8 cm in
    case 'leaves': leaves.draw(p.ctx, { ...base(p, o, e), burst: o.burst, empty: o.burst !== undefined && o.burst <= 0 }); return true;
    case 'letterbox': { const q = o.post; letterbox.draw(p.ctx, { ...base(p, o, e), want: q?.want, eat: q?.eat, give: q?.give, full: q?.full, from: q && { x: q.from[0], y: q.from[1] } }); return true; }
    case 'mower': { // its strip of lawn is 1.06 m wide and it mows the middle of it: 0.25 m of grass before its front edge
      const r = o.round, c = p.ctx; c.save(); c.translate(-25, 0);
      mower.draw(c, { ...base(p, o, e), out: r === undefined ? 0 : r >= MOWER.in ? 1 : r < MOWER.drives && o.t > MOWER.drives + 0.05 ? 1 - r / MOWER.drives : clamp((r - (MOWER.in - MOWER.drives)) / MOWER.drives), back: r !== undefined && r < MOWER.drives, blink: r === undefined || r >= MOWER.in - MOWER.drives ? 0 : clamp((r - (MOWER.in - MOWER.drives - MOWER.tell)) * 20) });
      c.restore(); return true;
    }
    default: return false;
  }
}
export { leavesOver } from './further/leaves';
/** The new shoe on his foot, where the sock was, once the parcel has let go of it (0.35 s of the 20): how far it is through a squeak. It gives at every second step. Not there: he has none on. */
export function shoeOn(h: HikView): number | undefined {
  if (h.squeak === undefined || h.squeak > 19.65) return undefined;
  const s = ((h.stride / Math.PI) % 2 + 2) % 2;
  return h.mode === 'walk' && s < 0.45 ? s / 0.45 : 0;
}
