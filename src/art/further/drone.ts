// 55 drone. A drone with a parcel finds him and hovers over his head for 5 s. Any jump bonks it: stay low.
// Size: 0.8 m across, its parcel hangs to 1.75 m above the pavement (`y`, the underside of the parcel): a hand over his hat. The origin is the pavement under its middle; the game keeps it over him.
// Idle: four blurred rotors, it bobs, and its one eye looks straight down at him; it is reading the label and comparing. Tell: its shadow on the pavement round his feet, and a lamp that counts the 5 s down in five lights (left 5..0).
// bonk 1..0: he jumped into it. It tips, its eye goes round, the parcel swings, and it flies off offended (away 0..1), still with the parcel: it was not for him.
import { type Base, type Ctx, C, circle, clamp, F, poly, seg, start, ticks } from './kit';

export interface DroneState extends Base {
  y?: number;    // metres from the pavement to the underside of the parcel, 1.75
  left?: number; // seconds it still means to stay, 5..0: five small lamps
  bonk?: number; // 1..0
  away?: number; // 0..1 it leaves, up and to the right
}
export function draw(ctx: Ctx, s: DroneState): void {
  const k = start(ctx, s, 313), { p, w, t, c } = k, bonk = clamp(s.bonk ?? 0), aw = clamp(s.away ?? 0), bob = k.calm ? 0 : Math.sin(t * 5) * 3, Y = -(s.y ?? 1.75) * 100 - 62 + bob - bonk * 18 * Math.abs(Math.sin(bonk * 9)), tip = bonk * (k.calm ? 0.3 : Math.sin(t * 16) * 0.4) + aw * 0.3;
  if (k.ink && aw < 0.3) p.scrib(circle(0, 6, 44, 6), '#7f6bd6', 2.4, 4, 0.1, 2);
  c.save(); c.translate(aw * aw * 260, Y - aw * 200); c.rotate(tip);
  { const sw = k.calm ? 0.1 : Math.sin(t * 4) * 0.12 + bonk * Math.sin(t * 13) * 0.5; c.save(); c.translate(0, 12); c.rotate(sw - tip); seg(p, [0, 0, 0, 14, 0, 26], w * 0.7); F(p, '-17,26! 17,26! 17,50! -17,50! z', C.straw, w); if (k.ink) { seg(p, [-17, 38, 17, 38], w * 0.8, C.red); seg(p, [0, 26, 0, 50], w * 0.8, C.red); p.fill(poly([4, 29, 14, 29, 14, 35, 4, 35]), '#fff'); } c.restore(); }
  for (const d of [-1, 1]) { seg(p, [d * 12, 0, d * 30, -8, d * 36, -10], w * 1.4); seg(p, [d * 36, -10, d * 36, -16], w); if (k.ink) { c.globalAlpha = 0.55; p.fill(circle(d * 36, -17, 19 + (k.calm ? 0 : Math.sin(t * 60 + d) * 2), 3.2), '#8d93a6'); c.globalAlpha = 1; } p.line(circle(d * 36, -17, 19, 3.2), w * 0.5); }
  F(p, '-16,-12 0,-16 16,-12 18,4 0,10 -18,4 z', '#fff', w * 1.05);
  p.shape(circle(0, -1, 8.5), C.dark, w * 0.7); p.shape(circle(bonk ? Math.cos(t * 20) * 3 : 0, bonk ? -1 + Math.sin(t * 20) * 3 : 2, 3.6), '#fff', w * 0.3);
  if (k.ink) for (let i = 0; i < 5; i++) p.fill(circle(-10 + i * 5, -11, 1.7), i < Math.ceil(s.left ?? 5) ? C.green : '#c9ccd6');
  c.restore();
  if (bonk > 0.5) ticks(k, 0, Y - 30, 26, 10, 5, -2.7, -0.45);
  k.end();
}
