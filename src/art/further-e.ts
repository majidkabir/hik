// Band D of the further things, from 2050 m, in the game: each drawing of src/art/further/<id>.ts, told what the rules say about it.
// Local units are centimetres: x from the front edge, y down, pavement at 0 (as in things.ts).
import type { GameView, ObstacleView } from '../contract';
import { clamp, type Pen } from './pen';
import type { Env } from './things';
import type { Base } from './further/kit';
import * as bus from './further/bus';
import * as drone from './further/drone';
import * as garage from './further/garage';
import * as fog from './further/fog';
import * as gnomes from './further/gnomes';
import * as otherhik from './further/otherhik';
import * as paperboy from './further/paperboy';
import * as steam from './further/steam';
import * as swing from './further/swing';
import { SWING } from '../core/tuning';

const base = (p: Pen, o: ObstacleView, e: Env): Base => ({ t: o.t, lw: e.lw, calm: e.calm, step: e.step, hikDx: e.hikDx, pen: p });

/** The fog, over the finished street and under him; the pavement stays clear, so that the x and the o can be read. The canvas is in pixels: `left` metres is its left edge. */
export function fogOver(p: Pen, f: NonNullable<GameView['fog']>, at: { left: number; w: number; ground: number; ppm: number; hik: [number, number] }, t: number, lw: number, calm: boolean): void {
  fog.draw(p.ctx, { t, lw, calm, pen: p, at: { x: 0, ground: at.ground, ppm: at.ppm }, view: { w: at.w, h: 0.28 + 0.3 * Math.ceil(at.ground / at.ppm / 0.3), below: 0.02 } /* its bands are 0.3 m: the last one ends on the pavement */, hik: { x: at.hik[0] - at.left, y: at.hik[1] }, see: f.sees, thick: f.thick, pings: f.pings.map((q) => ({ x: q.x - at.left, y: q.y, k: q.k })) });
}
/** The bus with him in it, on its floor: `him` draws him with his feet at the origin; `at`, `up`: metres along it and over its floor. */
export function inTheBus(p: Pen, o: ObstacleView, e: Env, at: number, up: number, him: () => void): void {
  bus.draw(p.ctx, { ...base(p, o, e), doors: o.doors, warn: o.warn, inside: () => { const c = p.ctx; c.save(); c.translate(at * 100, -25 - up * 100 - 30 * clamp(Math.min(at - 1.1, 4 - at) / 0.35)); /* between the doors the floor is higher, so that he can look out */ him(); c.restore(); } });
}
/** Draws it if it is one of these. */
export function bandD(p: Pen, o: ObstacleView, e: Env): boolean {
  switch (o.id) {
    case 'bus': bus.draw(p.ctx, { ...base(p, o, e), doors: o.doors, warn: o.warn }); return true;
    case 'drone': { const c = p.ctx; if ((o.leaves ?? 0) >= 1) return true; c.save(); c.translate(o.w * 50, 0); drone.draw(c, { ...base(p, o, e), y: 1.95, left: o.stays, bonk: o.bonk, away: o.leaves }); c.restore(); return true; } // it bobs 3 cm
    case 'otherhik': { const c = p.ctx; c.save(); c.translate(o.w * 50, 0); otherhik.draw(c, { ...base(p, o, e), stride: e.calm ? undefined : o.t * 9, meet: o.both === undefined ? o.act : 1, hic: o.both }); c.restore(); return true; } // how high he is the picture has from `y`
    case 'paperboy': {
      if (o.boy || o.bundle === undefined) { paperboy.draw(p.ctx, { ...base(p, o, e), wind: o.boy?.wind, beat: o.boy?.beat }); return true; }
      const u = Math.min(1, o.bundle), c = p.ctx; c.save(); c.translate(((o.from ?? 0) + 1) * 100 * (1 - u), 0); // out of his hand, in a low bow, to where it lies
      paperboy.draw(c, { ...base(p, o, e), mode: 'bundle', y: 1.2 * (1 - u * u), spin: (1 - u) * -5, landed: u < 1 ? 0 : 2 - o.bundle }); c.restore(); return true;
    }
    case 'steam': steam.draw(p.ctx, { ...base(p, o, e), puff: o.puff }); return true;
    case 'swing': { // its frame begins before its seat
      const u = o.swung ?? 0, gone = o.off !== undefined, a = gone ? Math.cos(u * 9) * 0.95 * (1 - u) * (u < 0.12 ? u / 0.12 : 1) : u + (e.calm || u < -0.1 ? 0 : Math.sin(o.t * 2.1) * 0.08), c = p.ctx;
      c.save(); c.translate(-SWING.at * 100, 0); swing.draw(c, { ...base(p, o, e), angle: a, thrown: gone ? 1 - u : 0 }); c.restore(); return true;
    }
    case 'gnomes': gnomes.draw(p.ctx, { ...base(p, o, e), n: 6, sway: o.sway, fall: o.tipped }); return true;
    case 'fog': if (o.w < 10) fog.draw(p.ctx, { ...base(p, o, e), view: { w: 0.7, h: 0.88, below: 0.02 }, hik: { x: 0.3, y: 0.35 }, see: 0.42, pings: [{ x: 0.3, y: 0.35, k: 0.1 }] }); return true; // on the street it is laid over everything (fogOver); this is its picture for the wall of excuses
    case 'garage': garage.draw(p.ctx, { ...base(p, o, e), gap: o.roll?.gap, dir: o.roll?.dir }); return true;
    default: return false;
  }
}
