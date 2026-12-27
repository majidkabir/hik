// 96 desk. The paper ends. He walks on, across the artist's desk: a ruler, a coffee cup and a pencil sharpener are the street now. Everything he knows, at desk size.
// He is 4 cm tall on the page, so the things on the desk are their true size beside him. Four pictures (what):
// 'edge': where the paper stops. Origin at the edge: to its left the page as it was; to its right `len` metres of desk (wood, with the grain), and the paper's own edge standing up a finger high with the holes of the spiral in it. room: metres of the room's wall to lay over the backdrop to the right of the edge (not said: none, the game does that).
// 'ruler': it lies along the way, `len` metres long (10: a ruler of 30), 0.1 m thick, and he walks on it: its marks count his steps, a long one every third of a metre with its number. Low enough to step on to.
// 'sharpener': 1.4 m long with the stub of pencil that sticks out of it towards him, 0.9 m high: a bin to hop. The hole is its mouth and the pencil is in it; two eyes over it watch him come. Idle: a curl of shaving grows out from under the blade on top, and drops. Tell: the yellow stub, pointing at him. chew 0..1: he hopped it: it looks up after him and turns its screw once.
// 'cup': the coffee cup, 2.4 m wide and 2.9 m tall, on the far side of the way like a house, steaming, with a face. It is not in the way; its ring is: a brown ring on the desk from 0.3 to 1.9 m, and over it, where the coffee has run over the rim at 1.3 m, a drop grows and falls (drop 0..1: 0 to 0.6 it swells, then it falls 2.9 m; the tell is the swelling). splash 0..1 when it lands.
// Cheap: the ruler with its numbers is the dear one (about 70 strokes at 10 m): keep it as ONE PICTURE.
import { type Base, type Ctx, C, circle, clamp, eye, F, hash, poly, seg, smooth, spline, start, ticks } from './kit';
import { drawText } from '../lettering';

export interface DeskState extends Base {
  what?: 'edge' | 'ruler' | 'sharpener' | 'cup';
  len?: number;    // 'edge', 'ruler': metres
  room?: number;   // 'edge': metres of wall above the desk
  chew?: number;   // 'sharpener': 0..1
  drop?: number;   // 'cup': 0..1
  splash?: number; // 'cup': 0..1
}
const WOOD = '#d99a4e', GRAIN = '#a8673a', COFFEE = '#9a6a3c';
export function draw(ctx: Ctx, s: DeskState): void {
  const k = start(ctx, s, 599), { p, w, t, c } = k, what = s.what ?? 'edge', T = k.calm ? 0.4 : t;
  if (what === 'edge') { const L = (s.len ?? 8) * 100;
    if (k.ink) { if (s.room) { c.fillStyle = '#efe6d6'; c.fillRect(0, -s.room * 100, L, s.room * 100); seg(p, [20, -s.room * 62, L / 2, -s.room * 62 - 6, L - 20, -s.room * 62], w * 0.8, '#d8cbb4'); }
      c.fillStyle = WOOD; c.fillRect(0, 0, L, 70); for (let i = 0; i < L / 90; i++) { const x = 20 + i * 90 + hash(i, 1) * 40, y = 10 + hash(i, 2) * 46, l = 50 + hash(i, 3) * 90; p.line({ closed: false, p: [x, y, x + l * 0.5, y + 3, x + l, y - 1] }, w * 0.7, GRAIN, 0.3); } p.line(circle(L * 0.6, 34, 26, 9), w * 0.6, GRAIN); seg(p, [0, 0, L / 2, 1, L, 0], w, GRAIN); }
    p.shape(poly([-10, 2, 0, 2, 2, -16, -8, -16]), '#fff', w * 0.8); if (k.ink) { for (let y = 12; y < 70; y += 18) p.shape(circle(-12, y, 4.5, 3.4), '#3a3550', w * 0.4); for (let y = 12; y < 70; y += 18) p.line({ closed: false, p: [-12, y, -3, y - 6, 6, y - 2, 4, y + 5] }, w * 0.8, C.steel); }
    k.end(); return; }
  if (what === 'ruler') { const L = (s.len ?? 10) * 100;
    p.shape(poly([0, 0, L, 0, L, -10, 0, -10]), C.sun, w * 1.05);
    if (k.ink) { for (let i = 1, n = Math.floor(L / 33.3); i <= n; i++) { const x = i * 33.33; seg(p, [x, -10, x, -3], w * 0.8); for (const d of [0.25, 0.5, 0.75]) seg(p, [x - d * 33.3, -10, x - d * 33.3, d === 0.5 ? -5 : -7], w * 0.5); if (i < 31) drawText(c, String(i), x - 4, 16, 15, { weight: 0.15, color: p.mono || p.ink, seed: i, drunk: 0, align: 'center' }); } }
    p.shape(circle(14, -5, 3), '#fff', w * 0.5); k.end(); return; }
  if (what === 'sharpener') { const chew = clamp(s.chew ?? 0), g = k.calm ? 0.7 : (T * 0.3) % 1, ln = 0.25 + g * 0.75, X = 30;
    c.save(); c.translate(X + 16, -44); c.rotate(-2.6 + (k.calm ? 0 : Math.sin(t * 3) * 0.02)); F(p, '0,-8! 46,-9! 46,9! 0,8! z', C.sun, w * 0.9); F(p, '46,-9! 54,-9! 54,9! 46,9! z', C.grey, w * 0.7); F(p, '54,-8! 62,-8 65,0 62,8 54,8! z', C.pink, w * 0.7); if (k.ink) seg(p, [2, 0, 24, -0.5, 46, 0], w * 0.5, '#e0a800'); c.restore(); // the stub of a pencil it has not finished
    p.shape(spline([[X + 4, 0, 1], [X + 2, -40], [X + 12, -84, 1], [X + 104, -70, 1], [X + 110, -34], [X + 108, 0, 1]], true), C.sky, w * 1.1); if (k.ink) seg(p, [X + 10, -20, X + 56, -18, X + 102, -20], w * 1.6, '#fff');
    F(p, `${X + 30},-82! ${X + 96},-72! ${X + 94},-84! ${X + 34},-94! z`, C.grey, w * 0.9); { const a = chew * 6.28; p.shape(circle(X + 64, -84, 5), C.sun, w * 0.6); if (k.ink) seg(p, [X + 64 - Math.cos(a) * 4, -84 - Math.sin(a) * 4, X + 64 + Math.cos(a) * 4, -84 + Math.sin(a) * 4], w * 0.7); } // the blade and its screw
    p.shape(circle(X + 17, -44, 13, 15), '#3a3550', w * 0.9); eye(p, X + 50, -52, 6, w * 0.7, -0.8, 0.2 - chew); eye(p, X + 68, -50, 6, w * 0.7, -0.8, 0.2 - chew); // the hole is its mouth, and it is full
    { const q: number[][] = [[X + 40, -92]]; for (let i = 1; i <= 7; i++) { const u = (i / 7) * ln; q.push([X + 40 + u * 44 + Math.sin(u * 8) * 8, -94 - Math.sin(u * 3.1) * 30 + u * 10]); } p.tube(spline(q, false), 7, C.straw, w * 0.6); if (k.ink) p.line(spline(q, false), w * 0.7, C.sun, 0.9); } // the shaving: wood, with the paint still on its edge
    if (chew > 0.2 && chew < 0.9) ticks(k, X + 64, -104, 6, 7, 3, -2.3, -0.85, undefined, 0.8);
    k.end(); return; }
  // the cup
  const drop = clamp(s.drop ?? 0), sp = clamp(s.splash ?? 0), X = 150;
  if (k.ink && !p.mono) { c.globalAlpha = 0.55; p.line(circle(110, 9, 80, 9), w * 2.2, COFFEE); c.globalAlpha = 1; } else if (k.ink) p.line(circle(110, 9, 80, 9), w * 0.8); // the ring it left
  for (let i = 0; i < 3; i++) { const f = (T * 0.25 + i / 3) % 1, x = X + 40 + i * 50; p.line(spline([[x, -296 - f * 20], [x + 12, -316 - f * 30], [x - 6, -336 - f * 40], [x + 8, -356 - f * 50]], false), w * 0.9, C.steel, 0.3); } // steam
  p.tube(spline([[X + 226, -230], [X + 290, -220], [X + 300, -150], [X + 276, -96], [X + 222, -80]], false), 22, '#fff', w); // the handle, on the far side
  p.shape(spline([[X - 14, -290, 1], [X + 244, -290, 1], [X + 236, -120], [X + 206, -14], [X + 180, 0, 1], [X + 50, 0, 1], [X + 24, -14], [X - 6, -120]], true), '#fff', w * 1.2); p.shape(circle(X + 115, -290, 129, 12), COFFEE, w);
  if (k.ink) { seg(p, [X - 8, -200, X + 115, -192, X + 238, -200], w * 2.4, C.sky); seg(p, [X - 4, -176, X + 115, -168, X + 234, -176], w * 1.1, C.sky); }
  if (k.ink) p.line({ closed: false, p: [X - 8, -288, X - 14, -276, X - 16, -262] }, w * 1.6, COFFEE); // where it runs over
  eye(p, X + 78, -110, 13, w * 0.9, -0.8, 0.5); eye(p, X + 132, -110, 13, w * 0.9, -0.8, 0.5); if (k.ink) seg(p, [X + 86, -76, X + 104, -68, X + 124, -76], w);
  { const dx = 132, sw = smooth(drop / 0.6), fall = drop > 0.6 ? ((drop - 0.6) / 0.4) ** 2 : 0, y = -284 + sw * 12 + fall * 280; if (drop > 0 && fall < 1) p.shape(spline([[dx, y - 10 - sw * 6, 1], [dx + 5 + sw * 3, y], [dx, y + 6 + sw * 3], [dx - 5 - sw * 3, y]], true), COFFEE, w * 0.7); if (sw > 0.5 && !fall) ticks(k, dx, -262, 8, 6, 2, 0.9, 2.2, undefined, 0.7);
    if (sp > 0 && sp < 1) { for (let i = 0; i < 5; i++) { const a = -2.8 + i * 0.6; p.fill(circle(dx + Math.cos(a) * (10 + sp * 40), 4 + Math.sin(a) * (6 + sp * 34) + sp * sp * 30, 3.4 * (1 - sp * 0.5)), COFFEE); } } }
  k.end();
}
