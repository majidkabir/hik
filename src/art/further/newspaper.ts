// 14 newspaper. The wind brings it, it lands on his face, and he is blind for a second. A hiccup blows it off.
// Size: 0.6 m wide open. In the air it flies at about 1.2 m. On his face it hangs from the brim of his hat to his belly.
// Three pictures: 'fly' (it flaps like a heavy bird, the wind draws lines behind it: the tell), 'face' (wrapped round his head: the man in the photograph is now where his face was, and looks as surprised), 'off' (blown off, a ball of paper going up and back).
// Origin as always on the pavement; `y` says how high its middle is. For 'face' the origin is between his feet and y is the middle of his face.
import { type Base, type Ctx, circle, clamp, eye, F, poly, seg, smooth, spline, start } from './kit';

export interface NewspaperState extends Base {
  mode?: 'fly' | 'face' | 'off';
  y?: number;    // metres up to its middle: 1.2 flying, 0.74 on his face, if not said
  off?: number;  // 'off': 0..1 on its way out
  blow?: number; // 'face': 0..1 the hiccup under it, it bulges before it goes
}
function page(k: ReturnType<typeof start>, sx: number, lift: number, photo: boolean): void { // one page, hinged at x = 0, 30 wide, 42 tall, its outer edge lifted
  const { p, w } = k, x1 = sx * 30, y1 = -lift;
  p.shape(poly([0, -21, x1, -21 + y1, x1, 21 + y1, 0, 21]), '#fff', w * 0.85);
  if (!k.ink) return; const at = (f: number, g: number): [number, number] => [x1 * f, -21 + 42 * g + y1 * f];
  seg(p, [...at(0.14, 0.12), ...at(0.88, 0.12)], w * 1.6);
  if (photo) { p.shape(poly([...at(0.16, 0.26), ...at(0.86, 0.26), ...at(0.86, 0.62), ...at(0.16, 0.62)]), '#c9ccd6', w * 0.5); p.fill(circle(...at(0.5, 0.42), 3.4), p.ink); seg(p, [...at(0.3, 0.6), ...at(0.5, 0.5), ...at(0.7, 0.6)], w * 0.9); for (const g of [0.74, 0.86]) seg(p, [...at(0.16, g), ...at(0.84, g)], w * 0.45, '#8d93a6'); }
  else for (const g of [0.28, 0.4, 0.52, 0.64, 0.76, 0.88]) seg(p, [...at(0.14, g), ...at(g === 0.88 ? 0.55 : 0.86, g)], w * 0.45, '#8d93a6');
}
export function draw(ctx: Ctx, s: NewspaperState): void {
  const k = start(ctx, s, 101), { p, w, t, c } = k, mode = s.mode ?? 'fly';
  if (mode === 'fly') {
    const a = k.calm ? 0.5 : Math.sin(t * 11), Y = -(s.y ?? 1.2) * 100 + (k.calm ? 0 : Math.sin(t * 5.5) * 5);
    for (const [dy, l, x] of [[-20, 44, 44], [-2, 62, 50], [18, 38, 42]]) seg(p, [x, Y + dy, x + l * 0.5, Y + dy - 2, x + l, Y + dy], w * 0.8); // the wind that carries it
    c.save(); c.translate(0, Y); c.rotate(-0.25 + a * 0.08); page(k, -1, 12 + a * 16, true); page(k, 1, 12 + a * 16, false); c.restore();
  } else if (mode === 'face') {
    const Y = -(s.y ?? 0.74) * 100, b = smooth(s.blow ?? 0), fl = k.calm ? 0 : Math.sin(t * 13) * 3;
    p.shape(spline([[-30, Y - 30, 1], [-10, Y - 36 - b * 4], [16, Y - 35 - b * 4], [33, Y - 27, 1], [35 + b * 8, Y], [38 + fl, Y + 34, 1], [14, Y + 30 + b * 6], [-12, Y + 34 + b * 6], [-36 - fl, Y + 30, 1], [-33 - b * 8, Y]], true), '#fff', w);
    if (k.ink) {
      seg(p, [-24, Y - 26, 0, Y - 29, 26, Y - 24], w * 1.7);
      p.shape(spline([[-19, Y - 17, 1], [19, Y - 16, 1], [21, Y + 12, 1], [-20, Y + 13, 1]], true), '#c9ccd6', w * 0.6); // the photograph, just where his face is
      eye(p, -7, Y - 5, 5 + b * 1.5, w * 0.8, 0, -0.3); eye(p, 8, Y - 5, 5 + b * 1.5, w * 0.8, 0, -0.3); p.shape(circle(0, Y + 6, 3 + b * 2, 2.6 + b * 2), '#5c0a2c', w * 0.6);
      for (const g of [20, 26]) seg(p, [-22, Y + g, 0, Y + g + 1, 20, Y + g], w * 0.5, '#8d93a6');
      seg(p, [-33, Y - 8, -30, Y + 4, -34, Y + 16], w * 0.5, '#8d93a6'); seg(p, [33, Y - 6, 31, Y + 6, 35, Y + 18], w * 0.5, '#8d93a6'); // folds
    }
  } else {
    const o = clamp(s.off ?? 0), g = 1 - (1 - o) ** 2, x = -g * 130, Y = -(s.y ?? 0.74) * 100 - g * 120 + o * o * 40, r = 17 - o * 4;
    c.save(); c.translate(x, Y); c.rotate(-o * 5);
    F(p, '-16,-6! -7,-17! 6,-14! 16,-16! 14,-2! 18,8! 6,16! -6,12! -15,15! z', '#fff', w * 0.9, 0, 0, 0, r / 17); if (k.ink) { seg(p, [-8, -8, 0, -2, -4, 8], w * 0.6, '#8d93a6'); seg(p, [4, -10, 9, 0, 3, 9], w * 0.6, '#8d93a6'); seg(p, [-12, 2, -3, 3], w * 1.2); }
    c.restore();
    if (o < 0.8) for (const d of [-9, 2, 12]) seg(p, [x + 22, Y + 22 + d, x + 38, Y + 36 + d, x + 52, Y + 48 + d], w * 0.75);
  }
  k.end();
}
