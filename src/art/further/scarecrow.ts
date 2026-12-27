// 89 scarecrow. A scarecrow in a front garden. It looks exactly like him. The neighbours greet the scarecrow. Nothing to do.
// He is the Hik of ../hik.ts in a pose of our own: on a pole, arms out along a stick, straw at the cuffs, the ankles and under the hat, no mug, a crow on his arm. Size: Hik's own, lifted 0.9 m on the pole so that he stands above the garden wall: 2.25 m to the tip of the hat and 1.3 m from hand to hand. The origin is the foot of the pole; he hangs to both sides of it. Not in the way: draw him behind the wall.
// Idle: the straw moves, the crow walks along the arm and back. His eyes do what a scarecrow's should not: they follow ours along the street (hikDx).
// greet 0..1: over the wall beside him a neighbour's arm comes up and lifts a hat to him (what she says is the game's, in `says`, in a bubble). The scarecrow does not answer. The crow nods.
import { type Base, type Ctx, bubble, C, circle, F, limb, seg, smooth, start } from './kit';
import { drawHik, stand } from '../hik';
import { drawText, measureText } from '../lettering';

export interface ScarecrowState extends Base {
  greet?: number; // 0..1 a neighbour lifts a hat to it
  says?: string;  // her words
}
export function draw(ctx: Ctx, s: ScarecrowState): void {
  const k = start(ctx, s, 557), { p, w, t, c } = k, greet = smooth(s.greet ?? 0), T = k.calm ? 0.4 : t, sway = k.calm ? 0 : Math.sin(t * 1.3) * 0.02, o = stand();
  seg(p, [0, 0, 1, -100, 0, -214], w * 1.7, C.wood); // the pole
  c.save(); c.translate(0, -90); c.rotate(sway);
  seg(p, [-66, -93, 0, -95, 66, -93], w * 1.5, C.wood); // the stick his arms lie on
  o.noMug = true; o.handL = [-44, 2]; o.handR = [44, 2]; o.elbowL = -1; o.elbowR = 1; o.footL = [-9, -2, 0.5]; o.footR = [9, -4, 0.4]; o.eyes = 'level'; o.mouth = 'flat'; o.lookX = -k.look * 0.9; o.lookY = 0.2; o.hat = [0, 0, 0.12];
  const was = p.mono; drawHik(p, o, w); p.mono = was;
  if (k.ink) { const straw = (x: number, y: number, a0: number, n = 4): void => { for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.32 + Math.sin(T * 3 + i + x) * 0.08; seg(p, [x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + Math.cos(a) * 15, y + Math.sin(a) * 15], w * 0.75, C.straw); } };
    straw(-62, -93, Math.PI); straw(62, -93, 0); straw(-11, -4, 1.9, 3); straw(11, -4, 1.3, 3); straw(-15, -108, 2.8, 3); straw(16, -108, 0.3, 3);
    F(p, '-7,-6! 7,-6! 7,6! -7,6! z', C.sun, w * 0.5, -6, -56, 0.2); for (const d of [-3, 3]) seg(p, [-6 + d, -61, -6 + d, -51], w * 0.4); } // a patch
  { const wk = k.calm ? 0.3 : (Math.sin(t * 0.9) + 1) / 2, x = 26 + wk * 26, nod = greet > 0.6 && !k.calm ? Math.abs(Math.sin(t * 7)) * 3 : 0, y = -97; // the crow
    p.shape({ closed: true, p: [x - 12, y - 6, x - 3, y - 14, x + 7, y - 13, x + 11, y - 5, x + 2, y - 1, x - 14, y - 2] }, '#3a3550', w * 0.7); p.shape(circle(x + 10, y - 14 + nod, 5.4), '#3a3550', w * 0.6); F(p, '0,-2! 8,0! 0,2.4! z', C.sun, w * 0.4, x + 14, y - 13 + nod); if (k.ink) p.fill(circle(x + 11, y - 15 + nod, 1.4), '#fff'); }
  c.restore();
  if (greet > 0.02) { const x = -112, up = greet * 62, hy = -96 - up; limb(p, x + 6, -70, x, hy + 16, -8, 8, C.violet, w); p.shape(circle(x, hy + 12, 6), C.pale, w * 0.7); F(p, '-20,0! 20,0! 13,-3 11,-18 -11,-18 -13,-3 z', C.green, w * 0.9, x - 2, hy + 6, -0.25 - greet * 0.2);
    if (s.says && greet > 0.5 && k.ink) { const m = measureText(s.says, 22, { weight: 0.15 }), bw = m.width + 26, bx = x - bw + 26, by = hy - 66; bubble(k, bx, by, bw, 40, x - 8, hy - 14); drawText(c, s.says, bx + 13, by + 28, 22, { weight: 0.15, color: p.mono || p.ink, seed: 4 }); } }
  k.end();
}
