// 80 film. A film is being shot in the street. "Quiet on set!" A loud hiccup spoils the take, and he is put back 20 m for take 2. Small hiccups for the scene.
// Size: 4.3 m of crew along the houses' side, and nobody in the way: the director in her chair with a megaphone (0.1 to 0.9 m), the camera on its legs with the cameraman behind it (1.4 to 2.5 m), the boy with the clapperboard (3.2 to 4 m). The microphone hangs from a long pole over the pavement at 2.35 m, well above his hat; it is furry and has a face.
// Idle: the camera's lens is an eye and follows him, its two reels turn, the director chews her pencil. Tell: the clapperboard. It shows the take as a number (take, with the word of the game over it in `says`) and it shuts with a clap as the scene begins (clap 0..1); then her finger is on her lips for as long as it runs (quiet 0..1).
// loud 0..1: a hiccup that was too big: the microphone leaps on its pole with its eyes shut, the megaphone lies on the ground, and she has both hands on her head. The board comes back with the next number.
import { type Base, type Ctx, C, circle, eye, F, poly, seg, shut, smooth, start, ticks } from './kit';
import { person } from './folk';
import { drawText, measureText } from '../lettering';

export interface FilmState extends Base {
  take?: number;  // the number on the board, 1
  says?: string;  // the word over it, in the language of the game ("take")
  clap?: number;  // 0..1 the board shuts
  quiet?: number; // 0..1 the scene runs
  loud?: number;  // 0..1 he spoiled it
}
export function draw(ctx: Ctx, s: FilmState): void {
  const k = start(ctx, s, 487), { p, w, t, c } = k, clap = smooth(s.clap ?? 0), quiet = smooth(s.quiet ?? 0), loud = smooth(s.loud ?? 0), T = k.calm ? 0.4 : t;
  // the director, in her chair
  { const X = 52; seg(p, [X - 26, 0, X + 20, -50], w * 1.3, C.wood); seg(p, [X + 22, 0, X - 24, -50], w * 1.3, C.wood); seg(p, [X - 26, -50, X - 28, -108], w * 1.3, C.wood); F(p, '-30,-108! -22,-108! -22,-78! -30,-78! z', C.blue, w * 0.7, X, 0);
    for (const d of [0, 1]) { seg(p, [X - 12 + d * 4, -52, X + 14 + d * 6, -50 - d * 2, X + 18 + d * 8, -4], w * 2.2, C.dark); F(p, '-8,-6! 4,-7 11,-1 12,3! -8,3! z', C.orange, w * 0.7, X + 20 + d * 8, -3); }
    c.save(); c.translate(0, 30); const up = loud > 0.3, g = person(k, X - 6, { body: C.violet, bust: true, skin: C.tan, top: 'beret', topCol: C.dark, eyes: up ? 'wide' : 'open', look: [0.4, up ? -0.6 : 0.2], mouth: up ? 'o' : quiet > 0.3 ? 'none' : 'flat', face: 1, armF: up ? [12, 166] : quiet > 0.3 ? [9, 136] : [26, 128], armB: up ? [-10, 166] : [-12, 100] });
    if (!up && quiet > 0.3) seg(p, [g.fx, g.fy - 2, g.fx + 1, g.fy - 12], w * 1.5, C.tan); // the finger
    c.restore();
    if (up) { c.save(); c.translate(X + 62, -8); c.rotate(0.5); F(p, '-16,-5! 16,-13! 16,13! -16,5! z', C.sun, w * 0.9); c.restore(); } else if (quiet <= 0.3) { F(p, '-12,-4! 18,-12! 18,12! -12,4! z', C.sun, w * 0.9, g.fx + 14, g.fy + 30 - 2, -0.2); if (!k.calm && Math.sin(t * 4) > 0.5) ticks(k, g.fx + 36, g.fy + 24, 3, 7, 3, -0.7, 0.4, undefined, 0.8); } }
  // the camera, and the man behind it
  { const X = 178, y = -138; const g = person(k, X + 46, { body: C.teal, skin: C.pale, top: 'cap', topCol: C.dark, face: -1, eyes: 'shut', mouth: 'flat', armF: [26, 122], armB: [18, 104] }); void g;
    for (const x of [-30, 0, 30]) seg(p, [X, y + 18, X + x * 0.5, y + 70, X + x, 0], w * 1.3, C.dark);
    for (const [dx, dy] of [[-12, -30], [20, -34]]) { p.shape(circle(X + dx, y + dy, 15), C.grey, w * 0.8); if (k.ink) { const a = T * 5 + dx; seg(p, [X + dx - Math.cos(a) * 11, y + dy - Math.sin(a) * 11, X + dx + Math.cos(a) * 11, y + dy + Math.sin(a) * 11], w * 0.6); } }
    p.shape(poly([X - 30, y - 20, X + 34, y - 20, X + 34, y + 20, X - 30, y + 20]), C.dark, w); F(p, '-30,-11! -48,-16! -48,16! -30,11! z', C.grey, w * 0.8, X, y);
    eye(p, X - 50, y, 12, w * 0.8, -0.5 - k.look * 0.3, 0.5); if (quiet > 0.3) p.shape(circle(X + 24, y - 10, 3.6), C.red, w * 0.4);
    // the microphone on its pole
    const hop = loud > 0 ? Math.sin(Math.min(1, loud * 2) * Math.PI) * 26 : 0, mx = X - 150, my = -246 - hop + (k.calm ? 0 : Math.sin(t * 2.2) * 3); seg(p, [X + 60, -150, X - 40, -214 - hop * 0.5, mx + 14, my - 6], w * 1.1, C.steel);
    { const q: number[] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = i % 2 ? 1.16 : 0.92; q.push(mx + Math.cos(a) * 17 * r, my + Math.sin(a) * 26 * r); } p.shape({ closed: true, p: q }, '#b8b3d6', w * 0.8); }
    if (loud > 0.2) { shut(p, mx - 6, my - 2, 3.6, w); shut(p, mx + 6, my - 2, 3.6, w); ticks(k, mx, my, 30, 9, 5, 0.3, 2.85); } else { eye(p, mx - 6, my - 2, 4, w * 0.6, 0, 0.8); eye(p, mx + 6, my - 2, 4, w * 0.6, 0, 0.8); } }
  // the boy with the board
  { const X = 372, g = person(k, X, { h: 138, body: C.orange, skin: C.brown, top: 'cap', topCol: C.green, face: -1, eyes: loud > 0.3 ? 'wide' : 'open', look: [0.7, 0], mouth: loud > 0.3 ? 'o' : 'smile', armF: [34, 108], armB: [30, 150] });
    const bx = g.fx - 20, by = g.fy - 40, n = String(s.take ?? 1), word = s.says ?? 'take', open = (1 - clap) * 0.62;
    p.shape(poly([bx - 30, by, bx + 30, by, bx + 30, by + 46, bx - 30, by + 46]), C.dark, w); 
    c.save(); c.translate(bx + 30, by); c.rotate(open); p.shape(poly([-60, -11, 0, -11, 0, 0, -60, 0]), '#fff', w * 0.9); if (k.ink) for (let i = 0; i < 4; i++) p.fill(poly([-56 + i * 15, -10, -48 + i * 15, -10, -53 + i * 15, -1, -61 + i * 15, -1]), p.ink); c.restore();
    if (k.ink) { const col = p.mono ? p.paper : '#fff', m = measureText(word, 15, { weight: 0.16 }), m2 = measureText(n, 30, { weight: 0.17 }); drawText(c, word, bx - m.width / 2, by + 15, 15, { weight: 0.16, color: col, seed: 2, drunk: 0 }); drawText(c, n, bx - m2.width / 2, by + 43, 30, { weight: 0.17, color: col, seed: 3, drunk: 0 }); }
    if (clap > 0.5 && clap < 1) ticks(k, bx - 34, by - 6, 4, 9, 3, -3.5, -2.2); }
  k.end();
}
