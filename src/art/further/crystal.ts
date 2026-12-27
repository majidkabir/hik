// 67 crystal. A crystal shop. A hiccup held longer than half a second breaks a piece in the window, and then the shopkeeper comes out. Tiptoe past, or jump the shopkeeper.
// Size: the shop front is 3.2 m wide and 2.6 m tall and stands on the houses' side, not in the way: the window from 0.3 to 2.2 m, the door from 2.4 to 3.1 m. The shopkeeper, when he is out, stands on the pavement at 2.5 m: 0.6 m wide and 1.25 m to the top of his head (a small round man in a white coat, as tall as the jogger: a full hiccup clears him).
// In the window: vases, a swan, a bell, a ball and a chandelier. No drinking glasses: nothing here is for drinking.
// Idle: a glint goes from piece to piece, the chandelier turns, and behind the glass of the door two eyes go along the shelves, counting. Tell: ring 0..1: his hold is heard in the shop. Every piece trembles and rings, more the longer he holds; from 0.7 the pane has its first hairline.
// broken 0..6: so many pieces are gone: splinters on the shelf, a crack in the pane for each. out 0..1: the shopkeeper comes through the door with broom and pan, glasses on his forehead; at 1 he is on the pavement and sweeps, in the way.
import { type Base, type Ctx, C, circle, clamp, eye, F, poly, seg, smooth, start, ticks } from './kit';
import { person } from './folk';

export interface CrystalState extends Base {
  ring?: number;   // 0..1 the pieces hear him holding
  broken?: number; // 0..6 pieces gone
  out?: number;    // 0..1 the shopkeeper comes out
}
const ICE = '#d9f3ff', PIECE = ['-7,0! -11,-14 -5,-28 -8,-37! 8,-37! 5,-28 11,-14 7,0! z', '-13,0 -15,-9 -4,-14 9,-10 13,0 z', '-11,0! -9,-15 -3,-23 3,-23 9,-15 11,0! z', '-5,0! -7,-28 -3,-41! 3,-41! 7,-28 5,0! z', '-15,-18! 15,-18! 8,-3 8,0! -8,0! -8,-3 z', '-6,0! 6,0! 3,-8! -3,-8! z'];
const AT = [[62, -64], [118, -64], [176, -64], [56, -112], [150, -112], [196, -112]];
export function draw(ctx: Ctx, s: CrystalState): void {
  const k = start(ctx, s, 409), { p, w, t, c } = k, ring = clamp(s.ring ?? 0), gone = Math.round(clamp(s.broken ?? 0, 0, 6)), out = smooth(s.out ?? 0);
  p.shape(poly([0, 0, 320, 0, 320, -262, 0, -262]), C.plum, w * 1.1); p.shape(poly([-6, -218, 326, -218, 326, -262, -6, -262]), C.sun, w); // the front and its board
  F(p, '-17,-2! -9,-12! 9,-12! 17,-2! 0,15! z', ICE, w * 0.8, 160, -241); if (k.ink) { seg(p, [143, -243, 160, -241, 177, -243], w * 0.5); seg(p, [152, -253, 160, -241, 168, -253], w * 0.5); for (const d of [-1, 1]) { const x = 160 + d * 46, g = k.calm ? 1 : 0.7 + Math.abs(Math.sin(t * 3 + d)) * 0.5; seg(p, [x - 9 * g, -240, x + 9 * g, -240], w * 0.7); seg(p, [x, -240 - 9 * g, x, -240 + 9 * g], w * 0.7); } }
  p.shape(poly([30, -58, 222, -58, 222, -204, 30, -204]), '#f4fbff', w); if (k.ink) for (const y of [-108]) seg(p, [32, y, 126, y + 1, 220, y], w * 0.8, C.steel);
  // the chandelier
  { const a = k.calm ? 0.4 : t * 1.1, x = 108, y = -203; if (gone < 6) { seg(p, [x, y, x, y + 18], w * 0.7); for (let i = 0; i < 4; i++) { const dx = Math.cos(a + i * 1.57) * 21 + (ring ? Math.sin(t * 47 + i) * ring * 2 : 0); F(p, '0,0! 4,7! 0,15! -4,7! z', ICE, w * 0.5, x + dx, y + 20 + Math.sin(a + i * 1.57) * 2); } p.shape(circle(x, y + 18, 23, 4), ICE, w * 0.6); } else if (k.ink) { seg(p, [x, y, x, y + 10], w * 0.7); ticks(k, x, y + 14, 3, 7, 4, 0.3, 2.8, undefined, 0.6); } }
  AT.forEach(([x, y], i) => {
    if (i < gone) { if (k.ink) { for (let j = 0; j < 4; j++) F(p, '0,0! 6,-2! 2,-8! z', ICE, w * 0.45, x - 13 + j * 8, y, j * 1.3); ticks(k, x, y - 6, 7, 6, 4, -2.8, -0.3, undefined, 0.6); seg(p, [x, y - 20, x + 13, y - 44, x + 6, y - 60, x + 22, y - 84], w * 0.55); } return; }
    const sh = ring && !k.calm ? Math.sin(t * 53 + i * 2) * ring * 2.2 : 0, cx = x + sh;
    F(p, PIECE[i], ICE, w * 0.8, cx, y); if (i === 1) p.tube({ closed: false, p: [cx + 8, y - 9, cx + 13, y - 21, cx + 8, y - 30, cx + 3, y - 26] }, 3.4, ICE, w * 0.6); if (i === 2) p.shape(circle(cx, y - 26, 3), ICE, w * 0.5); if (i === 5) p.shape(circle(cx, y - 19, 11.5), ICE, w * 0.8);
    if (k.ink) { seg(p, [cx - 3, y - 10, cx - 2, y - 16], w * 0.7, '#fff'); if (ring > 0.25) for (const d of [-1, 1]) ticks(k, cx + d * 13, y - 20, 2, 3 + ring * 6, 2, d > 0 ? -0.5 : 2.6, d > 0 ? 0.5 : 3.7, undefined, 0.6); if (!ring && Math.floor((k.calm ? 2.2 : t) * 1.3) % 6 === i) { seg(p, [cx - 7, y - 28, cx + 7, y - 28], w * 0.7); seg(p, [cx, y - 35, cx, y - 21], w * 0.7); } }
  });
  if (k.ink && ring > 0.7 && !gone) seg(p, [222, -204, 204, -186, 210, -170, 196, -160], w * 0.55); // the first hairline
  if (k.ink) { seg(p, [40, -196, 62, -196], w * 0.9, '#fff'); seg(p, [40, -196, 40, -176], w * 0.9, '#fff'); }
  // the door, and who is behind it
  const op = smooth(out * 2.5); p.shape(poly([240, 0, 310, 0, 310, -204, 240, -204]), op > 0.5 ? '#31466e' : C.violet, w);
  if (op <= 0.5) { p.shape(poly([252, -96, 298, -96, 298, -192, 252, -192]), '#f4fbff', w * 0.7); p.shape(circle(275, -116, 12, 11), C.pale, w * 0.7); const lk = gone ? -0.9 : k.calm ? -0.5 : Math.sin(t * 1.4); eye(p, 270, -118, 3.6, w * 0.6, lk, 0); eye(p, 280, -118, 3.6, w * 0.6, lk, 0); p.shape(circle(246, -100, 3.4), C.sun, w * 0.5); }
  else p.shape(poly([310, 0, 310, -204, 322, -196, 322, 6]), C.violet, w * 0.9);
  if (out > 0.08) { // the shopkeeper: small, round, and it was his best piece
    const z = 0.74 + 0.26 * out, sw = out > 0.95 && !k.calm ? Math.sin(t * 9) * 9 : 0; c.save(); c.translate(275 - out * 24, -8 * (1 - out)); c.scale(z, z);
    const g = person(k, 0, { h: 125, fat: 1.35, body: '#fff', legs: C.brown, skin: C.pale, top: 'bald', face: -1, eyes: 'wide', look: [0.8, 0.3], mouth: 'frown', armF: [22, 92], armB: [14, 76] });
    seg(p, [g.fx - 2, g.fy - 30, g.fx, g.fy, g.fx + 6 - sw, -9], w * 1.2, C.wood); F(p, '-13,0! 13,0! 9,-10! -9,-10! z', C.straw, w * 0.7, g.fx + 6 - sw, 0); // the broom
    F(p, '-10,0! 10,0! 10,-4! -10,-7! z', C.grey, w * 0.6, g.bx + 16, 0); if (k.ink) { p.line(circle(g.hx - 6, g.hy - 9, 3.4), w * 0.6); p.line(circle(g.hx + 2, g.hy - 9.5, 3.4), w * 0.6); }
    c.restore(); if (out > 0.3 && out < 0.9) ticks(k, 262, -118, 6, 8, 3, -2.9, -1.9);
  }
  k.end();
}
