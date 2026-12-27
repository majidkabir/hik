// 72 yesterday. Yesterday's Hik: a pale one walks ahead of him, the same walk a day old, and falls exactly where the last walk ended. Pass himself.
// He is the Hik of ../hik.ts with a pose of our own (as otherhik.ts does it), drawn pale: bare paper and a pencil line, no colour, and the street shows through him. Nothing is laid under him, so he is never taken for something solid. Size: Hik's own, 1.35 m with the hat; he walks to the right and the caller moves him (origin between his feet).
// Idle: his walk, looser than today's, looking at his feet; yesterday's page of the calendar hangs from his hat on a thread, torn off. Tell: trip 0..1, two steps before the place: the stumble of the day before, exactly. fall 0..1: he is down and sits, as the chalk outline sits there (it is his).
// seen 0..1: ours goes past: from where he sits he lifts his hat to him. fade 0..1: he goes, from the feet up.
import { turned } from '../lettering'; // what can be read is not read in a mirror
import { type Base, type Ctx, clamp, poly, seg, smooth, start } from './kit';
import { drawHik, sit, stand, stumble } from '../hik';

export interface YesterdayState extends Base {
  stride?: number; // his walk, in the same count as HikView.stride; by t if not said
  trip?: number;   // 0..1 the stumble before it
  fall?: number;   // 0..1 down
  seen?: number;   // 0..1 he greets the one who passes
  fade?: number;   // 0..1 gone
}
const PENCIL = '#8d93a6';
export function draw(ctx: Ctx, s: YesterdayState): void {
  const k = start(ctx, s, 439), { p, w, t, c } = k, trip = clamp(s.trip ?? 0), fall = smooth(s.fall ?? 0), seen = smooth(s.seen ?? 0), fade = clamp(s.fade ?? 0), a = s.stride ?? (k.calm ? 1 : t * 6.4), o = stand();
  if (!k.ink || fade >= 1) { k.end(); return; }
  o.footL = [-12 + Math.sin(a) * 12, Math.max(0, Math.cos(a)) * 6, 0]; o.footR = [12 - Math.sin(a) * 12, Math.max(0, -Math.cos(a)) * 6, 0]; o.dy = Math.abs(Math.sin(a)) * 2; o.lean = 0.1; o.lookY = 0.9; o.lookX = 0.2; o.eyes = 'down'; o.mouth = 'think'; o.hat = [0, 0, 0.3];
  if (fall > 0.5) { sit(o, Math.floor(t * 9), k.calm); o.dy = (1 - fall) * 16; if (seen > 0.2) { o.hatHand = true; o.handL = [-22, 20 + seen * 38]; o.eyes = 'level'; o.mouth = 'smile'; o.lookX = -0.6; o.lookY = -0.3; } }
  else if (fall > 0) { stumble(o, 0.5); o.rot = 0.5 + fall * 0.8; o.dy = -fall * 16; }
  else if (trip > 0) stumble(o, trip);
  const mono = p.mono, paper = p.paper, ink = p.ink; p.mono = PENCIL; p.paper = '#fff'; p.ink = PENCIL;
  c.save(); if (fade > 0) { c.beginPath(); c.rect(-140, -260, 280, 260 - fade * 150); c.clip(); } c.globalAlpha = 0.82 * (1 - fade * 0.5);
  drawHik(p, o, w);
  if (fall < 0.5) { const sw = k.calm ? 0.1 : Math.sin(a) * 0.25, x = -6 - Math.sin(0.5 + sw) * 30, y = -134 + Math.cos(0.5 + sw) * 30 - o.dy; p.mono = PENCIL; seg(p, [-2, -138 - o.dy, x, y], w * 0.5); c.translate(x, y); c.rotate(sw); p.shape(poly([-9, 0, 9, 0, 9, 22, -9, 22]), '#fff', w * 0.6); seg(p, [-9, 5, 0, 5.5, 9, 5], w * 1.1); seg(p, [turned.on ? 3 : -3, 10, 0, 9, 0, 18], w * 0.8); } // the page: a 1 on it, as on every yesterday
  c.restore(); p.mono = mono; p.paper = paper; p.ink = ink;
  k.end();
}
