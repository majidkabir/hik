// 78 icecream. The ice-cream van. It plays four notes; a hiccup on each puts sprinkles on his hat. Four taps on the beat.
// Two pictures. 'van': 3.4 m long, 2.2 m to the roof, 2.95 m with the cone on top; it stands on the houses' side with its hatch open and is not in the way.
// Idle: the cone on the roof turns slowly and a drip runs down it; the man in the hatch leans on his elbows and looks along the street. Tell: the four notes stand in a row over the van before the tune begins, pale; the horn on the roof swells with each one (note 0..3 is the one sounding, beat 0..1 through it) and that note is big and black. The ones he hit (a bit for each in `hit`: 1, 2, 4, 8) turn into a burst of sprinkles; the ones he missed drop.
// 'hat': origin at the middle of his hat's brim, as drawHat has it: so many sprinkles on the hat as `count` (0..4), and with all four a cherry on the tip.
// Cheap: about 50 shapes. The van without horn, cone and notes can be one picture.
import { type Base, type Ctx, C, circle, clamp, F, hash, poly, seg, spline, start, ticks, wheel } from './kit';
import { person } from './folk';

export interface IcecreamState extends Base {
  mode?: 'van' | 'hat';
  note?: 0 | 1 | 2 | 3; // which note sounds; not said: none yet
  beat?: number;        // 0..1 through that note
  roll?: number;        // how far its wheels have turned, radians
  hit?: number;         // bits 1, 2, 4, 8: the notes he was on
  count?: number;       // 'hat': 0..4 sprinkles
}
const SPR = [C.pink, C.sky, C.sun, C.green, '#fff', C.violet];
const sprinkles = (k: ReturnType<typeof start>, x: number, y: number, r: number, n: number, seed: number): void => { for (let i = 0; i < n; i++) { const a = hash(seed, i) * 6.28, d = Math.sqrt(hash(seed, i, 2)) * r, sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d, b = hash(seed, i, 3) * 3.14; seg(k.p, [sx - Math.cos(b) * 3.4, sy - Math.sin(b) * 3.4, sx + Math.cos(b) * 3.4, sy + Math.sin(b) * 3.4], k.w * 0.95, SPR[i % 6]); } };
export function draw(ctx: Ctx, s: IcecreamState): void {
  const k = start(ctx, s, 467), { p, w, t, c } = k, T = k.calm ? 0.4 : t, hit = s.hit ?? 0;
  if (s.mode === 'hat') { const n = Math.round(clamp(s.count ?? 0, 0, 4)); if (k.ink) for (let i = 0; i < n * 5; i++) { const v = 0.15 + hash(i, 1) * 0.8, u = (hash(i, 2) - 0.5) * 2, x = u * 13 * v, y = -36 + v * 30, b = hash(i, 3) * 3.14; seg(p, [x - Math.cos(b) * 2.6, y - Math.sin(b) * 2.6, x + Math.cos(b) * 2.6, y + Math.sin(b) * 2.6], w * 0.9, SPR[i % 6]); } if (n >= 4) { p.shape(circle(1, -42, 5), C.red, w * 0.6); if (k.ink) seg(p, [1, -46, 4, -52, 9, -54], w * 0.6); } k.end(); return; }
  const note = s.note, beat = clamp(s.beat ?? 0), sing = note !== undefined ? Math.sin(Math.min(1, beat * 2) * Math.PI) : 0;
  wheel(k, 70, -22, 22, 0.3 + (s.roll ?? 0), C.dark, C.grey, 2); wheel(k, 270, -22, 22, 1.2 + (s.roll ?? 0), C.dark, C.grey, 2);
  p.shape(spline([[6, -24, 1], [6, -220, 1], [250, -222, 1], [286, -150], [334, -138], [340, -24, 1]], true), '#fff', w * 1.1); p.shape(poly([6, -24, 340, -24, 338, -62, 6, -62]), C.pink, w); // the van: white over pink
  p.shape(poly([262, -150, 256, -204, 282, -204, 318, -150]), '#bfe6ff', w * 0.8); p.shape(circle(338, -76, 6), '#fff3cf', w * 0.6);
  // the hatch, its awning, and the man in it
  p.shape(poly([40, -92, 208, -92, 208, -190, 40, -190]), '#31466e', w * 0.9);
  c.save(); c.beginPath(); c.rect(40, -190, 168, 98); c.clip(); c.translate(0, 34); person(k, 124, { body: '#fff', skin: C.tan, bust: true, top: 'chef', eyes: sing ? 'glad' : 'open', look: [-0.8, 0.1], mouth: 'smile', face: -1, armF: [20, 138], armB: [-22, 136] }); c.restore();
  p.shape(poly([34, -92, 214, -92, 214, -84, 34, -84]), C.grey, w * 0.8); for (const [x, col] of [[60, C.pink], [84, C.straw], [108, '#fff']] as const) { F(p, '-7,0! 7,0! 0,-16! z', C.straw, w * 0.6, x, -96, Math.PI); p.shape(circle(x, -116, 7.5), col === C.straw ? C.brown : col, w * 0.6); }
  { const q: number[][] = [[30, -196, 1], [218, -196, 1], [226, -168, 1]]; for (let i = 0; i < 8; i++) q.push([214 - i * 26, i % 2 ? -168 : -160]); p.shape(spline(q, true), '#fff', w * 0.9); if (k.ink) for (let i = 0; i < 4; i++) p.fill(poly([36 + i * 48, -195, 60 + i * 48, -195, 58 + i * 48, -167, 34 + i * 48, -167]), C.pink); p.line(spline(q, true), w * 0.9); }
  // the horn that plays it
  { const x = 284, y = -196, g = 1 + sing * 0.5; seg(p, [x - 14, y + 4, x - 14, y - 12], w * 1.2, C.steel); F(p, `-22,-6! -4,${-9 * g}! 22,${-20 * g}! 22,${20 * g - 12}! -4,${-3 + g}! -22,-2! z`, C.sun, w * 0.9, x, y - 8); if (sing > 0.3) ticks(k, x + 26, y - 14, 4, 9, 3, -0.6, 0.6); }
  // the big cone on the roof
  { const x = 66, y = -222, sw = Math.sin(T * 0.8) * 0.06; c.save(); c.translate(x, y); c.rotate(sw); c.scale(0.86, 0.86); F(p, '-26,-52! 26,-52! 4,0! -4,0! z', C.straw, w); if (k.ink) { seg(p, [-18, -40, -4, -22, 6, -6], w * 0.5, C.brown); seg(p, [18, -40, 6, -24, -4, -8], w * 0.5, C.brown); }
    p.shape(circle(-9, -62, 21, 18), C.pink, w); p.shape(circle(12, -72, 19, 17), '#fff', w); p.shape(circle(2, -86, 4.6), C.red, w * 0.6);
    { const f = (T * 0.35) % 1; p.shape(circle(-20 + f * 6, -48 + f * 40, 3.2, 4.4), C.pink, w * 0.45); } c.restore(); }
  // four notes over it
  for (let i = 0; i < 4; i++) { const x = 128 + i * 36, y = -250 + (i % 2) * 12 - (i === 3 ? 8 : 0), was = note !== undefined && i < note, got = (hit >> i) & 1, now = note === i;
    if (was && got) { if (k.ink) sprinkles(k, x, y, 16, 9, i + 1); continue; } if (was && !got) continue;
    const z = now ? 1.6 + sing * 0.3 : 1.2; c.save(); c.translate(x, y); c.scale(z, z); if (!now) c.globalAlpha = k.ink ? 0.45 : 1;
    p.shape(circle(0, 0, 8, 6.4), now ? p.ink : '#fff', w * 0.7); seg(p, [7, 0, 7.5, -16, 7, -30], w); seg(p, [7, -30, 16, -24, 18, -18], w * 1.1); c.restore(); c.globalAlpha = 1;
    if (now && got) { if (k.ink) sprinkles(k, x, y, 22 + beat * 14, 8, i + 9); ticks(k, x, y, 16, 8, 5, -3.6, 0.5, undefined, 0.8); } }
  k.end();
}
