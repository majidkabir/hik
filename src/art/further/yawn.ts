// 10 yawn. A neighbour in pyjamas stands at his gate with the bear. He yawns, and yawns are catching: for 1.5 s Hik cannot hiccup at all.
// Size: 0.65 m wide, 1.75 m tall with the cap, 2.05 m with the arm up. He stands beside the way and is not in it.
// Idle: he sways, his eyes fall shut and come half open again, the bear swings from his hand. Tell: the breath in (yawn 0..0.35: head goes back, shoulders up, mouth begins), then the yawn itself, which nobody could miss.
import { type Base, type Ctx, C, circle, clamp, eye, F, limb, poly, seg, shut, smooth, spline, start, zzz } from './kit';

export interface YawnState extends Base {
  yawn?: number;   // 0..1 through one yawn: to 0.35 the breath in, 0.35..0.85 wide open with an arm in the air, then it shuts and he smacks his lips
  caught?: number; // 0..1: the yawn on its way to Hik, rings that travel to the left as far as `reach`
  reach?: number;  // metres from his mouth to Hik's, 2 if not said
}
export function draw(ctx: Ctx, s: YawnState): void {
  const k = start(ctx, s, 79), { p, w, t, c } = k, y = clamp(s.yawn ?? 0), inn = smooth(y / 0.35), open = smooth(y / 0.35) * (1 - smooth((y - 0.85) / 0.15)), big = smooth((y - 0.3) / 0.15) * (1 - smooth((y - 0.85) / 0.12));
  const sway = k.calm ? 0 : Math.sin(t * 1.1) * 2, tip = big * 5, nod = y > 0 ? 0 : k.calm ? 0.3 : (Math.sin(t * 0.9) * 0.5 + 0.5) ** 3, X = 32 + sway * 0.4;
  // slippers with bobbles, pyjama legs
  for (const [x, d] of [[22, 0], [44, 1]]) { limb(p, X + (d ? 6 : -6), -76 - tip, x, -8 - tip * (d ? 0 : 1), d ? -2 : 2, 9, '#fff', w); if (k.ink) for (const f of [0.3, 0.6]) seg(p, [x - 5 + (X - 32) * (1 - f), -8 - 62 * (1 - f), x + 5 + (X - 32) * (1 - f), -8 - 62 * (1 - f)], w * 1, C.pink); F(p, '-11,-7 -2,-10 10,-5 13,0! -11,0! z', C.pink, w * 0.8, x, -tip * (d ? 0 : 1)); p.shape(circle(x + 5, -9 - tip * (d ? 0 : 1), 3.4), '#fff', w * 0.5); }
  // the bear, by one arm
  const sw = k.calm ? 0.1 : Math.sin(t * 2.2) * 0.22 - big * 0.4, bxy = [X - 23 - big * 6, -84 - big * 10];
  limb(p, X - 15, -128 - inn * 5, bxy[0], bxy[1], 5, 7, '#5b86f5', w);
  c.save(); c.translate(bxy[0], bxy[1]); c.rotate(sw); limb(p, 0, 0, -1, 12, 0, 4.5, C.straw, w * 0.8); p.shape(circle(-1, 26, 9, 11), C.straw, w * 0.8); p.shape(circle(-1, 13, 7.5), C.straw, w * 0.8); for (const d of [-1, 1]) { p.shape(circle(-1 + d * 6.5, 7, 3), C.straw, w * 0.5); p.shape(circle(-1 + d * 7, 36, 3.6, 4.4), C.straw, w * 0.6); } if (k.ink) { p.fill(circle(-4, 12, 1.2), p.ink); p.fill(circle(2, 12, 1.2), p.ink); p.fill(circle(-1, 15.5, 1.5), p.ink); } c.restore();
  // dressing gown over striped pyjamas, the cord hangs
  p.shape(spline([[X - 17, -134 - inn * 5, 1], [X + 17, -134 - inn * 5, 1], [X + 20, -100], [X + 22, -52, 1], [X - 21, -52, 1], [X - 20, -100]], true), '#5b86f5', w);
  p.shape(poly([X - 6, -134 - inn * 5, X + 7, -134 - inn * 5, X + 4, -56, X - 3, -56]), '#fff', w * 0.6); if (k.ink) { for (const yy of [-122, -108, -94, -80, -66]) seg(p, [X - 5, yy, X + 5.5, yy], w, C.pink); seg(p, [X - 20, -92, X, -89, X + 21, -92], w * 1.1, C.sun); seg(p, [X + 6, -90, X + 9, -78, X + 6, -66], w * 0.9, C.sun); }
  // the head goes back
  const hx = X + 1 - big * 3, hy = -151 - inn * 4 - tip;
  c.save(); c.translate(hx, hy + 10); c.rotate(-0.32 * big + nod * 0.16); c.translate(-hx, -hy - 10);
  p.shape(circle(hx, hy, 15, 15.4), C.pale, w);
  { const d = k.calm ? 0 : Math.sin(t * 1.3) * 3; p.shape(spline([[hx - 14, hy - 9, 1], [hx - 6, hy - 19], [hx + 8, hy - 19], [hx + 14, hy - 10, 1], [hx + 23, hy - 18], [hx + 29 + d, hy - 6 + big * 10], [hx + 25 + d, hy + 2 + big * 12], [hx + 18, hy - 9]], true), '#fff', w * 0.9); if (k.ink) { seg(p, [hx - 7, hy - 17, hx - 5, hy - 11], w * 1.2, '#7d95ff'); seg(p, [hx + 4, hy - 19, hx + 5, hy - 12], w * 1.2, '#7d95ff'); seg(p, [hx + 19, hy - 15, hx + 16, hy - 9], w * 1.2, '#7d95ff'); } p.shape(circle(hx + 26 + d, hy + 4 + big * 12, 4.4), C.sun, w * 0.6); }
  const mo = open * 8.5;
  if (open > 0.5) { shut(p, hx - 9, hy - 3 - big, 3.8, w); shut(p, hx + 1, hy - 3.5 - big, 3.8, w); } // squeezed shut
  else if (nod > 0.7) { shut(p, hx - 9, hy - 2, 3.6, w); shut(p, hx + 1, hy - 2, 3.6, w); }
  else { eye(p, hx - 9, hy - 1, 4.4, w * 0.7, -0.5, 0.6); eye(p, hx + 2, hy - 1, 4.4, w * 0.7, -0.5, 0.6); if (k.ink) { seg(p, [hx - 14, hy - 4 + nod * 2, hx - 4, hy - 4 + nod * 2], w * 0.9); seg(p, [hx - 3, hy - 4 + nod * 2, hx + 7, hy - 4 + nod * 2], w * 0.9); } } // heavy lids
  if (mo > 1) { p.shape(circle(hx - 4, hy + 9 + mo * 0.3, 2.5 + mo * 0.75, 1.5 + mo), '#5c0a2c', w * 0.7); if (k.ink && mo > 5) p.fill(circle(hx - 4, hy + 12 + mo * 0.7, mo * 0.5, mo * 0.3), '#ff4b6e'); }
  else if (k.ink) seg(p, [hx - 8, hy + 10, hx - 4, hy + 11, hx, hy + 10], w * 0.7);
  if (k.ink) seg(p, [hx - 12, hy + 5 - big, hx - 3, hy + 6.5 - big * 2, hx + 6, hy + 4.5 - big], w * 1.1, '#a8673a'); // a moustache
  if (big > 0.6 && k.ink) p.shape(circle(hx - 15, hy + 1, 1.8, 2.6), C.sky, w * 0.4); // a tear of pure tiredness
  c.restore();
  // the other arm: scratches, then stretches up as far as it goes
  if (big > 0.05) { const ax = X + 21 + big * 11, ay = -134 - inn * 5 - big * 58; limb(p, X + 15, -129 - inn * 5, ax, ay, -9 * (1 - big), 7, '#5b86f5', w); p.shape(circle(ax + 1, ay - 5, 5.4), C.pale, w * 0.7); }
  else { const sc = k.calm ? 0 : Math.sin(t * 7) * 2; limb(p, X + 15, -129 - inn * 5, X + 12, -98 + sc, -12, 7, '#5b86f5', w); p.shape(circle(X + 11, -96 + sc, 4.6), C.pale, w * 0.7); }
  if (y === 0 && nod > 0.7) zzz(k, hx + 16, hy - 26, 0.7, 1);
  // it travels: rings from his mouth to Hik's
  const ca = clamp(s.caught ?? 0); if (ca > 0 && ca < 0.97) { const R = (s.reach ?? 2) * 100; for (let i = 0; i < 3; i++) { const f = ca - i * 0.16; if (f <= 0.02) continue; const x = hx - 14 - f * R, r = 7 + f * 9, yy = hy + 10 + f * 26; p.line(circle(x, yy, r * 0.7, r), w * (1.2 - i * 0.2)); } }
  k.end();
}
