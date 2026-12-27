// 99 joggerwalks. The jogger gives up. She walks along; still says "Morning!". One start every 20 s.
// She is the jogger of ../things.ts in every colour: lime vest, purple shorts, red headband, white shoes, the knot of hair. She comes the other way as she always did (to the left; the caller moves her), but she walks: 0.5 m wide and 1.15 m tall, because her head hangs; her arms hang too, and her tongue. Drops of sweat.
// Idle: the walk of somebody who has run 9 km: heels drag, the head nods at every step. speak 0..1: "Morning!" all the same (the word is the game's, in `says`; without it only the wave): one hand comes up as far as her hip.
// start 0..1, once every 20 s. Tell: 0..0.3 she stops, straightens, breathes in, fists up: here it comes. 0.3..0.8: three steps of the old run, at the old height (1.25 m). 0.8..1: no. Hands on her knees.
import { type Base, type Ctx, bubble, C, circle, clamp, poly, seg, smooth, start, ticks } from './kit';
import { person } from './folk';
import { drawText, measureText } from '../lettering';

export interface JoggerwalksState extends Base {
  speak?: number; // 0..1 she says it
  says?: string;  // her word
  start?: number; // 0..1 through one start
}
export function draw(ctx: Ctx, s: JoggerwalksState): void {
  const k = start(ctx, s, 613), { p, w, t, c } = k, sp = clamp(s.speak ?? 0), st = clamp(s.start ?? 0), ready = st > 0 && st < 0.3 ? smooth(st / 0.3) : 0, run = st >= 0.3 && st < 0.8, done = st >= 0.8 ? smooth((st - 0.8) / 0.1) : 0, X = 26, skin = '#8a5a3a';
  const a = ready || done ? 0.5 : run ? (st - 0.3) * 38 : k.calm ? 1 : t * 4.2, sag = run || ready ? 0 : 1, sw = Math.sin(a), wave = Math.sin(clamp(sp * 1.4) * Math.PI);
  const g = person(k, X, { h: run || ready ? 125 : 118 - done * 12, body: '#c8f000', legs: skin, skin, shoe: '#fff', face: -1, walk: a, run, top: 'bun', hair: '#2b1b14', lean: run ? 0.2 : ready ? -0.04 : 0.2 + done * 0.5, nod: sag * (5 + Math.abs(sw) * 2) + done * 6,
    eyes: run ? 'wide' : ready ? 'open' : sp > 0.2 && sp < 0.9 ? 'open' : 'shut', look: [0.8, run ? 0 : 0.4], mouth: run || ready ? 'o' : 'none',
    armF: run ? [14 + sw * 18, 104 + sw * 10] : ready ? [14, 112] : done ? [14, 52] : [8 + sw * 3, 70 + wave * 26], armB: run ? [-8 - sw * 18, 100 - sw * 10] : ready ? [8, 110] : done ? [4, 50] : [2 - sw * 3, 68] });
  c.save(); c.translate(X, 0); c.scale(-g.z, g.z); const W = w / Math.max(g.z, 0.62), up = Math.abs(Math.cos(a)) * (run ? 4 : 2.5);
  p.shape(poly([-15, -86 - up, 15, -86 - up, 16, -68 - up, -16, -68 - up]), '#7a2fe0', W * 0.8); c.restore(); // her shorts
  if (k.ink) { const z = g.z; seg(p, [g.hx - 12 * z, g.hy - 7 * z, g.hx, g.hy - 9.5 * z, g.hx + 12 * z, g.hy - 6 * z], w * 1.7, C.red); // the headband
    if (!run && !ready) { p.shape(circle(g.hx - 8 * z, g.hy + 11 * z, 2.6 * z, 4 * z), '#ff4b6e', w * 0.4); seg(p, [g.hx - 11 * z, g.hy + 7 * z, g.hx - 5 * z, g.hy + 7.5 * z], w * 0.6); } }
  if (!ready) for (const d of [-1, 1]) p.shape(circle(g.hx + d * 13, g.hy - 2 + (k.calm ? 5 : (t * 34 + d * 9) % 18), 1.8, 2.8), C.sky, w * 0.4); // sweat
  if (ready > 0.4) ticks(k, g.hx, g.hy - 22, 6, 8, 3, -2.3, -0.85);
  if (done > 0.5 && k.ink) for (let i = 0; i < 2; i++) seg(p, [g.hx - 26 - i * 7, g.hy + 4 + i * 5, g.hx - 34 - i * 8, g.hy + 2 + i * 6], w * 0.7); // she is out of breath
  if (sp > 0.15 && sp < 0.92 && s.says) { const m = measureText(s.says, 20, { weight: 0.14 }), bw = m.width + 24, bx = g.hx - 22 - bw, by = g.hy - 62; bubble(k, bx, by, bw, 36, g.hx - 14, g.hy + 6); if (k.ink) drawText(c, s.says, bx + 12, by + 25, 20, { weight: 0.14, color: p.mono || p.ink, seed: 6, drunk: 1.6 }); } // small letters, and they stagger
  k.end();
}
