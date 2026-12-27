// 19 crossing. A pedestrian light beside a drive. Red man: a car comes out across the pavement. Green man: nothing comes.
// Size: the post is 0.2 m wide and 2.55 m tall, the lamps hang at 1.75 m and up (over his hat). The drive is 1.7 m wide, beginning 0.45 m after the post, marked by two low stones (0.2 m) and a dropped kerb; the bonnet on it is 1.5 m wide and 0.8 m high: one hop.
// Idle: the green man walks on the spot, not quite straight, and wears a hat like somebody we know. Tell, in order: the green man flashes and looks behind him (change 0..1), the red man comes on with his arms out, the car is seen small and far up the drive with its lamps on (car 0.05..0.3), then it is here (car 1).
import { type Base, type Ctx, C, circle, clamp, eye, F, lerp, poly, seg, smooth, start, ticks } from './kit';

export interface CrossingState extends Base {
  light?: 'red' | 'green'; // green if not said
  change?: number;         // 0..1 the lit man flashes: it is about to turn
  car?: number;            // 0..1 how far the car is out: to 0.3 small and far with its lamps on, 1 its bonnet across the pavement (solid from about 0.5)
}
function man(k: ReturnType<typeof start>, x: number, y: number, col: string, walk: boolean, lit: boolean): void {
  const { p, w, t } = k, a = walk && lit && !k.calm ? t * 9 : 0.9, sw = Math.sin(a), lean = walk && lit && !k.calm ? Math.sin(t * 2.1) * 2 : 0;
  p.fill(circle(x + lean, y - 21, 4.6), col);
  if (walk) { seg(p, [x + lean, y - 16, x, y - 4], w * 1.7, col); seg(p, [x, y - 4, x + sw * 6, y + 9], w * 1.4, col); seg(p, [x, y - 4, x - sw * 6, y + 9], w * 1.4, col); seg(p, [x + lean, y - 13, x - sw * 7, y - 6], w * 1.1, col); seg(p, [x + lean, y - 13, x + sw * 7, y - 6], w * 1.1, col); if (lit) F(p, '-4.6,0! 0,-9! 4.6,0! z', C.hat, w * 0.3, x + lean, y - 25); }
  else { seg(p, [x, y - 16, x, y - 3], w * 1.9, col); seg(p, [x - 2.5, y - 3, x - 3, y + 9], w * 1.4, col); seg(p, [x + 2.5, y - 3, x + 3, y + 9], w * 1.4, col); seg(p, [x - 11, y - 12, x, y - 13, x + 11, y - 12], w * 1.2, col); } // arms out: nobody passes
}
export function draw(ctx: Ctx, s: CrossingState): void {
  const k = start(ctx, s, 113), { p, w, t, c } = k, red = s.light === 'red', ch = clamp(s.change ?? 0), flash = ch > 0 && (k.calm ? false : Math.sin(t * 20) < 0), car = clamp(s.car ?? 0), off = '#565a6b';
  // the drive: two stones, a dropped kerb, and what comes down it
  const gx = 45; for (const x of [gx, gx + 158]) F(p, '0,0! 1,-17 6,-21 12,-17 13,0! z', '#e9e6ef', w * 0.9, x, 0); if (k.ink) for (const f of [0.2, 0.4, 0.6, 0.8]) seg(p, [gx + 170 * f - 5, 4, gx + 170 * f + 5, 12], w * 0.8, '#fff');
  if (car > 0.02) {
    const out = smooth((car - 0.25) / 0.75), K = lerp(0.42, 1, out) * smooth(car / 0.08), cx = gx + 85, by = lerp(-4, 9, out), sh = k.calm ? 0 : Math.sin(t * 30) * 0.5;
    c.save(); c.beginPath(); c.rect(gx - 40, -400, 250, out > 0.05 ? 430 : 399); c.clip(); c.translate(cx, by + sh); c.scale(K, K);
    {
      for (const d of [-1, 1]) F(p, '-13,-22! 13,-22! 13,0! -13,0! z', C.dark, w, d * 56, 0); // wheels
      F(p, '-58,-52 -40,-80! 40,-80! 58,-52 z', '#bfe6ff', w * 0.9); if (k.ink) { eye(p, -8, -66, 4.4, w * 0.7, -0.6, 0.5); eye(p, 6, -66, 4.4, w * 0.7, -0.6, 0.5); seg(p, [-46, -57, -36, -74], w * 0.8, '#fff'); } // the driver has seen him too
      F(p, '-74,-12! -72,-44 -60,-54 60,-54 72,-44 74,-12! z', C.orange, w * 1.05);
      for (const d of [-1, 1]) { p.shape(circle(d * 52, -36, 10.5), '#ffe14d', w * 0.9); if (k.ink) p.fill(circle(d * 52 - 2, -35, 3.4), p.ink); if (out < 0.3) ticks(k, d * 52, -36, 16, 12, 5, d > 0 ? -1.3 : -3.4, d > 0 ? 0.3 : -1.8, '#ffb400', 1.6); }
      F(p, '-26,-34! 26,-34! 22,-20! -22,-20! z', C.dark, w * 0.8); if (k.ink) for (const x of [-12, 0, 12]) seg(p, [x, -33, x, -21], w * 0.5, '#fff');
      F(p, '-78,-13! 78,-13! 78,-3! -78,-3! z', C.grey, w * 0.9);
      if (out > 0.2 && out < 1 && k.ink) for (const d of [-1, 1]) seg(p, [d * 84, -40, d * 92, -38, d * 84, -30], w * 0.7);
    }
    c.restore();
  }
  // the post and the two lamps
  seg(p, [10, 0, 10, -100, 11, -178], w * 2.3, C.steel); if (k.ink) seg(p, [10, -4, 10, -172], w * 0.55, '#fff'); F(p, '2,0! 3,-12! 18,-12! 19,0! z', C.dark, w * 0.9);
  F(p, '-9,-175! 30,-176! 31,-256! -10,-255! z', C.dark, w * 1.05); F(p, '-14,-255! 35,-256! 33,-262! -12,-261! z', C.dark, w * 0.8);
  const rOn = red && !flash, gOn = !red && !flash;
  p.shape(poly([-4, -250, 25, -250, 25, -218, -4, -218]), '#221d33', w * 0.5); p.shape(poly([-4, -213, 25, -213, 25, -181, -4, -181]), '#221d33', w * 0.5); // in ballpoint the two panes are paper, and only the man who is lit is drawn
  if (k.ink) { if (rOn || !p.mono) man(k, 10.5, -226, rOn ? C.red : off, false, rOn); if (gOn || !p.mono) man(k, 10.5, -189, gOn ? '#36e07a' : off, true, gOn); if (rOn) ticks(k, 10, -234, 26, 7, 5, -2.7, -0.45, C.red, 0.9); }
  k.end();
}
