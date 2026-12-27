// 100 house. His house. It comes the other way, with a suitcase. They pass. Neither says a word.
// She is the house of ../house.ts and nothing else: houseBody() with a pose of our own, so every brick, the 7 by the door, the shoe and (at this hour) the nightcap are the ones he has been walking towards for ten kilometres. Size: 3.5 m wide and 3.9 m tall to the chimney, on her one blue shoe; the suitcase (1.4 m long, 1.1 m high, 2 m with the flower) rolls behind her on the end of her shoelace: 6.2 m in all. Origin: her left wall on the pavement, as houseBody has it. She goes to the left; the caller moves her.
// How she walks: as she always hopped, but long, even hops with her chin up and leaning into it: a house that has made up its mind. The shoelace is undone and that is what she pulls the suitcase by: it has two small wheels and takes every hop a moment after she does.
// What she has packed, for those who look: a corner of her pink curtain is shut in the lid; the sunflower she bought when he did not come home stands on top, facing backwards, and nods; the doormat is rolled up beside it; and from the back of the case, on a string, swings the key. The porch light is still on: she left in a hurry.
// She does not look at him. Her two upstairs windows look up and ahead, lids half down. pass 0..1 as they go by each other: in the middle of it her eyes come down to him, for as long as it takes, and go back up; the chimney lets out one small puff. That is all. After it (gone 0..1) the sunflower, which faces backwards, is the one that watches him get smaller.
// Tell: there is none. There is nothing to do. hop: her own hop, 0..1 through one (by t if not said). night: 2 (late: the cap) if not said.
// Cost: the house is the game's own houseBody, as dear as she always is, plus 35 shapes of luggage. Nothing here can be kept as a picture except the suitcase.
import { type Base, type Ctx, C, circle, clamp, F, poly, seg, smooth, spline, start, wheel } from './kit';
import { houseBody, restPose } from '../house';

export interface HouseState extends Base {
  hop?: number;   // 0..1 through one hop
  pass?: number;  // 0..1 they go past each other
  gone?: number;  // 0..1 she is past
  night?: number; // the game's Env.night: 2 and she wears her cap
}
export function draw(ctx: Ctx, s: HouseState): void {
  const k = start(ctx, s, 617), { p, w, t, c } = k, ph = s.hop ?? (k.calm ? 0.3 : (t * 1.5) % 1), up = Math.sin(ph * Math.PI), land = ph > 0.9 || ph < 0.08 ? 1 : 0, pass = clamp(s.pass ?? 0), glance = Math.sin(clamp((pass - 0.3) / 0.4) * Math.PI), gone = smooth(s.gone ?? 0);
  const o = restPose(); o.hop = up * 0.2; o.tilt = -0.045 - up * 0.03; o.squash = land * 0.035; o.lookX = -0.5 - glance * 0.4; o.lookY = -0.75 + glance * 1.6; o.lid = 0.42 - glance * 0.1; o.lights = [0, 1, 1, 0]; o.lace = 2; o.chimney = 0; o.door = 0;
  houseBody(p, o, { lw: k.w, t: k.t, step: 0, calm: k.calm, night: s.night ?? 2, hikDx: 1, tr: (x) => x, ink: p.ink, biro: !!p.mono });
  if (glance > 0.05 && k.ink) { const f = glance, x = 250 - f * 10, y = -400 - o.hop * 100 - f * 26; p.shape(circle(x, y, 7 + f * 5), '#fff', w * 0.6); } // one puff, and no more
  // the lace she pulls it by, from the shoe to the handle
  const lag = Math.sin(clamp(ph - 0.16) * Math.PI), sy = -lag * 18, sx = 440 + (1 - up) * 8, tilt = -0.12 - lag * 0.1, Z = 1.5, W = w / Z;
  p.tube(spline([[226, -50 - o.hop * 100], [300, -6 - o.hop * 40], [380, -12 - lag * 8], [sx - 6, -118 + sy]], false), 4.4, '#fff', w * 0.55);
  c.save(); c.translate(sx + 70, sy); c.rotate(tilt); c.scale(Z, Z);
  wheel({ ...k, w: W }, -30, -7, 7, ph * 9, C.dark, '#fff', 1); wheel({ ...k, w: W }, 30, -7, 7, ph * 9 + 1, C.dark, '#fff', 1);
  p.shape(spline([[-46, -14, 1], [-48, -44], [-44, -74, 1], [44, -74, 1], [48, -44], [46, -14, 1]], true), C.wood, W * 1.1); // the case
  if (k.ink) { seg(p, [-46, -60, 0, -58, 46, -60], W * 0.8); for (const x of [-26, 26]) seg(p, [x, -74, x, -14], W * 2, '#5f3a22'); }
  F(p, '0,0! 16,-2! 20,14 12,30! 2,24 z', C.pink, W * 0.8, 40, -60); // a corner of her curtain, shut in the lid
  p.shape(poly([-10, -52, 10, -52, 10, -40, -10, -40]), C.sun, W * 0.6); F(p, '0,-5 5,-9 9,-4 0,6 -9,-4 -5,-9 z', '#ff4b8b', W * 0.5, 4, -26, 0, 0.9); p.shape(circle(-34, -30, 7), C.sky, W * 0.5); // the lock, and where she has been
  p.line({ closed: false, p: [-52, -72, -57, -84, -51, -90] }, W * 1.3); // the handle the lace is tied to
  { const a = k.calm ? 0.3 : 0.25 + Math.sin(clamp(ph - 0.25) * Math.PI * 2) * 0.5; c.save(); c.translate(50, -40); c.rotate(a); seg(p, [0, 0, 0, 10, 0, 18], W * 0.5); p.shape(circle(0, 25, 7), '#ffd400', W * 0.7); p.shape(circle(0, 25, 2.6), C.wood, W * 0.4); p.shape(poly([-2.4, 31, 2.4, 31, 2.4, 52, -2.4, 52]), '#ffd400', W * 0.6); F(p, '2,44! 9,44! 9,48! 5,48! 5,52! 2,52! z', '#ffd400', W * 0.5); c.restore(); } // the key. She has taken the key
  // on top: the doormat, rolled, and the sunflower
  p.shape(poly([-36, -92, 4, -92, 4, -74, -36, -74]), '#b9773c', W * 0.9); p.shape(circle(-36, -83, 9), '#b9773c', W * 0.9); if (k.ink) { p.line({ closed: false, p: [-36, -83, -33, -86, -38, -88, -41, -83, -36, -79] }, W * 0.5, '#7a4526'); seg(p, [-14, -94, -14, -72], W * 1.4, '#fff'); }
  { const nod = k.calm ? 0.1 : Math.sin(clamp(ph - 0.3) * Math.PI * 2) * 0.16, turn = 1 - gone * 0.3; c.save(); c.translate(26, -74); F(p, '-12,0! -14,-20! 14,-20! 12,0! z', '#c4683a', W * 0.9); c.translate(0, -20); c.rotate(0.14 + nod);
    p.line({ closed: false, p: [0, 0, -2, -30, 2, -58] }, W * 1.4, '#2f8f4e'); F(p, '-2,-28 -18,-36 -20,-24 -6,-20 z', '#3fae68', W * 0.7);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; p.shape(circle(3 + Math.cos(a) * 14 * turn, -68 + Math.sin(a) * 14, 7.4), '#ffd400', W * 0.6); } p.shape(circle(3, -68, 9.4), '#7a4526', W * 0.7);
    if (k.ink) { p.fill(circle(6 + gone * 1.5, -70, 1.7), '#fff'); p.fill(circle(1 + gone * 1.5, -70, 1.7), '#fff'); } c.restore(); }
  c.restore();
  if (land && !k.calm && k.ink) for (const d of [-1, 1]) seg(p, [190 + d * 170, -3, 190 + d * 186, -7, 190 + d * 198, -3], w * 0.8);
  k.end();
}
