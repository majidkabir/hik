// 58 castle. A bouncy castle fills the pavement. Three bounces across it, each higher if he taps as he lands.
// Size: 3.6 m long, the floor 0.5 m up (he hops on), the towers 2.2 m. Three marked spots on the floor, 0.9 m apart, the first at 0.9 m.
// Idle: the whole thing breathes with its blower, the flags stream, the towers lean together and apart; each tower has a face. Tell: three stars painted on the floor, and the next one to land on is the one that glows.
// press 0..1 at spot 0, 1 or 2: the floor goes down under him and everything else swells; done: how many spots he has used (their stars go out).
import { type Base, type Ctx, C, circle, clamp, eye, F, seg, shut, spline, start } from './kit';

export interface CastleState extends Base {
  spot?: 0 | 1 | 2; // where he is landing
  press?: number;   // 0..1
  done?: number;    // 0..3 spots used
}
/** Middle of spot i, metres from the origin. */
export const spotX = (i: number): number => 0.9 + i * 0.9;
export function draw(ctx: Ctx, s: CastleState): void {
  const k = start(ctx, s, 337), { p, w, t, c } = k, pr = clamp(s.press ?? 0), sp = s.spot ?? 0, done = s.done ?? 0, br = k.calm ? 0 : Math.sin(t * 2.2) * 2, sw = pr * 5;
  for (const [x, d] of [[26, -1], [334, 1]]) { // two towers, behind
    const ln = (k.calm ? 0 : Math.sin(t * 1.3) * 0.03) * -d + pr * 0.05 * d; c.save(); c.translate(x, -50); c.rotate(ln);
    p.shape(spline([[-24, 0, 1], [-27 - sw, -80], [-24, -150, 1], [24, -150, 1], [27 + sw, -80], [24, 0, 1]], true), C.sun, w * 1.05); F(p, '-30,-150! 0,-196! 30,-150! z', C.red, w * 1.05);
    seg(p, [0, -196, 0, -218], w * 0.9); { const f = k.calm ? 0.3 : Math.sin(t * 6); F(p, `0,-218! ${24},${-214 + f * 3}! 0,-206! z`, C.sky, w * 0.6); }
    if (pr > 0.5) { eye(p, -8, -112, 6, w * 0.8, -d * 0.6, 0.8); eye(p, 8, -112, 6, w * 0.8, -d * 0.6, 0.8); p.shape(circle(0, -92, 5, 6), '#5c0a2c', w * 0.6); } else { eye(p, -8, -112, 5, w * 0.8, -k.look * 0.6, 0.4); eye(p, 8, -112, 5, w * 0.8, -k.look * 0.6, 0.4); if (k.ink) seg(p, [-7, -94, 0, -90, 7, -94], w * 0.8); }
    void shut; c.restore();
  }
  p.shape(spline([[52, -50, 1], [56, -130 - br], [180, -150 - br * 1.5], [304, -130 - br], [308, -50, 1]], true), C.violet, w); // the back wall
  // the floor: a fat cushion, with a dent
  const fl: number[][] = [[4, -8, 1], [-4, -30], [6, -50, 1]]; for (let i = 1; i < 12; i++) { const x = 6 + (348 * i) / 12; fl.push([x, -52 - br - sw * 0.6 + pr * 26 * Math.exp(-(((x - spotX(sp) * 100) / 46) ** 2))]); } fl.push([354, -50, 1], [364, -30], [356, -8, 1]);
  p.shape(spline(fl, true), C.sky, w * 1.05); if (k.ink) { seg(p, [4, -26, 180, -24, 356, -26], w * 0.8, '#fff'); for (const x of [90, 180, 270]) seg(p, [x, -10, x + 1, -40], w * 0.5, '#0b6fc4'); }
  for (let i = 0; i < 3; i++) { const x = spotX(i) * 100, y = -52 + (i === sp ? pr * 26 : 0), lit = i === done && !k.calm ? Math.sin(t * 8) * 0.15 + 1 : 1; F(p, '0,-9! 3,-3! 9,-3! 4,1! 6,8! 0,4! -6,8! -4,1! -9,-3! -3,-3! z', i < done ? '#8ab8d8' : i === done ? C.sun : '#fff', w * 0.6, x, y, 0, lit * 1.3); }
  k.end();
}
