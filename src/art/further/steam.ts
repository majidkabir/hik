// 48 steam. A manhole lid that puffs every 1.5 s. A tap on the puff is the highest jump in the game.
// Size: the lid is 0.7 m wide and lies flat (0.06 m). The steam goes up 1.6 m.
// Idle: a thread of steam at one edge, and now and then two eyes look out from under the lid. Tell: for the last 0.45 s before a puff (puff 0..0.3) the lid rattles, lifts at one side, the eyes are wide; then (0.3..1) it is thrown up on a column of steam and comes down again.
import { type Base, type Ctx, C, circle, clamp, eye, F, seg, smooth, start, ticks } from './kit';

export interface SteamState extends Base {
  puff?: number; // 0..1 through one puff: to 0.3 the warning, 0.3..0.75 up, then down. 0 or not said: quiet
}
/** How far through a puff the lid is when it puffs every `every` seconds and the warning takes `warn` of them. */
export const puffAt = (t: number, every = 1.5, warn = 0.45, up = 0.6): number => { const u = ((t % every) + every) % every, a = every - warn; return u >= a ? ((u - a) / warn) * 0.3 : u < up ? 0.3 + (u / up) * 0.7 : 0; };
export function draw(ctx: Ctx, s: SteamState): void {
  const k = start(ctx, s, 271), { p, w, t, c } = k, pf = clamp(s.puff ?? 0), warn = pf > 0 && pf < 0.3 ? pf / 0.3 : 0, up = pf >= 0.3 ? Math.sin(smooth((pf - 0.3) / 0.7) * Math.PI) : 0, rat = warn && !k.calm ? Math.sin(t * 50) * 2 * warn : 0;
  p.shape(circle(35, 4, 36, 8), '#2a2540', w); // the hole
  if (up > 0.05) { const h = up * 160, q: number[][] = [[16, 2, 1], [8, -h * 0.4], [20, -h * 0.75], [6, -h], [28, -h - 22], [52, -h - 16], [66, -h + 4], [50, -h * 0.7], [62, -h * 0.35], [54, 2, 1]]; c.globalAlpha = k.ink ? 0.92 : 1; p.shape({ closed: true, p: q.flatMap((v) => [v[0], v[1]]) }, '#fff', w * 0.8); c.globalAlpha = 1; if (k.ink) for (const [x, y] of [[26, -h * 0.5], [40, -h * 0.8], [34, -h * 0.2]]) seg(p, [x - 5, y + 6, x, y, x + 5, y - 7], w * 0.6, '#b9b6cf'); }
  else if (k.ink && !k.calm) { const f = (t * 0.8) % 1; c.globalAlpha = 1 - f; seg(p, [64, -2 - f * 30, 68 + Math.sin(f * 9) * 4, -12 - f * 30, 64, -22 - f * 30], w * 0.8, '#fff'); c.globalAlpha = 1; }
  const peek = warn > 0 || (!k.calm && !pf && Math.sin(t * 0.9) > 0.8), lift = warn * 9 + (peek && !warn ? 5 : 0), ly = -up * 130;
  if (peek && up < 0.05) { eye(p, 16, -1, 3.6 + warn, w * 0.6, -k.look * 0.7, -0.2); eye(p, 26, -1, 3.6 + warn, w * 0.6, -k.look * 0.7, -0.2); }
  c.save(); c.translate(60, ly + rat); c.rotate(-lift * 0.02 + up * (k.calm ? 0.3 : Math.sin(t * 9) * 0.5)); c.translate(-60, 0);
  p.shape(circle(35, -2, 36, 7.5), C.steel, w * 1.05); if (k.ink) { p.line(circle(35, -2.5, 25, 4.6), w * 0.6); seg(p, [14, -3, 35, -1.5, 56, -3], w * 0.6); for (const x of [22, 35, 48]) seg(p, [x, -6, x, 0.5], w * 0.6); }
  c.restore();
  if (warn > 0.3) { ticks(k, 0, -8, 4, 8, 2, -3.0, -2.3, undefined, 0.8); ticks(k, 70, -8, 4, 8, 2, -0.8, -0.1, undefined, 0.8); }
  if (up > 0.4) ticks(k, 35, -up * 130 - 14, 30, 10, 2, -2.9, -0.24);
  void F;
  k.end();
}
